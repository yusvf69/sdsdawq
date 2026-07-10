import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  usersTable,
  achievementsTable,
  userAchievementsTable,
  streakCalendarTable,
} from "@workspace/db/schema";
import {
  GetGamificationProfileResponse,
  GetAchievementsResponse,
  GetLeaderboardQueryParams,
  GetLeaderboardResponse,
  GetStreakResponse,
} from "@workspace/api-zod";
import { getUserIdFromRequest } from "./auth";

const router: IRouter = Router();

const LEVEL_TITLES = [
  { en: "Student", ar: "طالب" },
  { en: "Seeker", ar: "طالب علم" },
  { en: "Learner", ar: "متعلم" },
  { en: "Scholar", ar: "عالم" },
  { en: "Devotee", ar: "عابد" },
  { en: "Jurist", ar: "فقيه" },
  { en: "Sage", ar: "حكيم" },
  { en: "Master", ar: "أستاذ" },
  { en: "Guardian", ar: "حافظ" },
  { en: "Sage of Sages", ar: "حكيم الحكماء" },
];

function getLevelTitle(level: number) {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)] || LEVEL_TITLES[0];
}

router.get("/gamification/profile", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const userAch = await db.select().from(userAchievementsTable)
    .where(eq(userAchievementsTable.userId, userId));
  const earned = userAch.filter(a => a.isEarned).length;
  const lt = getLevelTitle(user.level);

  res.json(GetGamificationProfileResponse.parse({
    userId: user.id,
    xp: user.xp,
    level: user.level,
    levelTitle: lt.en,
    levelTitleAr: lt.ar,
    xpToNextLevel: Math.max(0, (user.level * 500) - user.xp),
    xpCurrentLevel: user.xp - ((user.level - 1) * 500),
    streakDays: user.streak,
    longestStreak: user.longestStreak,
    totalAchievements: earned,
    rank: user.rank || 1,
    weeklyXp: user.weeklyXp,
    monthlyXp: user.monthlyXp,
  }));
});

router.get("/gamification/achievements", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const achievements = await db.select().from(achievementsTable);
  const userAch = await db.select().from(userAchievementsTable).where(eq(userAchievementsTable.userId, userId));
  const achMap = new Map(userAch.map(a => [a.achievementId, a]));

  const result = achievements.map(a => {
    const ua = achMap.get(a.id);
    return {
      id: a.id,
      title: a.title,
      titleAr: a.titleAr,
      description: a.description,
      descriptionAr: a.descriptionAr,
      icon: a.icon,
      category: a.category,
      xpReward: a.xpReward,
      isEarned: ua?.isEarned ?? false,
      earnedAt: ua?.earnedAt ? ua.earnedAt.toISOString() : null,
      progress: ua?.progress ?? 0,
      progressTarget: a.progressTarget ?? null,
    };
  });

  res.json(GetAchievementsResponse.parse(result));
});

router.get("/gamification/leaderboard", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  const qp = GetLeaderboardQueryParams.safeParse(req.query);

  const users = await db.select().from(usersTable).orderBy(desc(usersTable.xp)).limit(20);
  const result = users.map((u, idx) => ({
    rank: idx + 1,
    userId: u.id,
    name: u.name,
    xp: u.xp,
    level: u.level,
    avatarUrl: u.avatarUrl ?? null,
    isCurrentUser: userId ? u.id === userId : null,
  }));

  res.json(GetLeaderboardResponse.parse(result));
});

router.get("/gamification/streak", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const calendarEntries = await db.select().from(streakCalendarTable)
    .where(eq(streakCalendarTable.userId, userId));
  const activeSet = new Set(calendarEntries.map(e => e.date));

  const now = new Date();
  const calendar = Array.from({ length: 28 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (27 - i));
    const dateStr = d.toISOString().split("T")[0];
    return { date: dateStr, active: activeSet.has(dateStr) };
  });

  res.json(GetStreakResponse.parse({
    currentStreak: user.streak,
    longestStreak: user.longestStreak,
    lastActiveDate: user.lastActiveDate || new Date().toISOString().split("T")[0],
    streakCalendar: calendar,
  }));
});

export default router;
