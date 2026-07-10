import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  usersTable,
  learningSessionsTable,
  userTopicMasteryTable,
  activityFeedTable,
  storiesTable,
  quizzesTable,
  flashcardDecksTable,
  podcastsTable,
  topicsTable,
} from "@workspace/db/schema";
import {
  GetDashboardSummaryResponse,
  GetRecentActivityResponse,
  GetRecommendationsResponse,
  GetDailyGoalResponse,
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

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const sessions = await db.select().from(learningSessionsTable).where(eq(learningSessionsTable.userId, userId));
  const mastery = await db.select().from(userTopicMasteryTable).where(eq(userTopicMasteryTable.userId, userId));
  const topics = await db.select().from(topicsTable);
  const lt = getLevelTitle(user.level);

  const today = new Date().toISOString().split("T")[0];
  const todayMins = sessions.filter(s => s.createdAt.toISOString().split("T")[0] === today)
    .reduce((acc, s) => acc + s.durationMinutes, 0);

  const now = new Date();
  const weeklyXpData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split("T")[0];
    const dayXp = sessions.filter(s => s.createdAt.toISOString().split("T")[0] === dateStr)
      .reduce((acc, s) => acc + s.xpEarned, 0);
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return { day: days[d.getDay()], xp: dayXp };
  });

  const topTopics = mastery.slice(0, 5).map(m => ({
    topicId: m.topicId,
    topicTitle: m.topicTitle,
    topicTitleAr: m.topicTitleAr,
    masteryLevel: m.masteryLevel,
    masteryPercent: m.masteryPercent,
    factsLearned: m.factsLearned,
    factsMastered: m.factsMastered,
    color: m.color,
    icon: m.icon,
  }));

  res.json(GetDashboardSummaryResponse.parse({
    userName: user.name,
    xp: user.xp,
    level: user.level,
    levelTitle: lt.en,
    levelTitleAr: lt.ar,
    xpToNextLevel: Math.max(0, (user.level * 500) - user.xp),
    streakDays: user.streak,
    todayMinutes: todayMins,
    dailyGoalMinutes: user.dailyGoalMinutes,
    totalTopics: topics.length,
    completedTopics: mastery.filter(m => m.masteryPercent >= 80).length,
    storiesReadTotal: sessions.filter(s => s.contentType === "story").length,
    quizzesCompletedTotal: sessions.filter(s => s.contentType === "quiz").length,
    weeklyXpData,
    topTopics,
  }));
});

router.get("/dashboard/activity", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const activities = await db.select().from(activityFeedTable)
    .where(eq(activityFeedTable.userId, userId))
    .orderBy(desc(activityFeedTable.createdAt))
    .limit(20);

  res.json(GetRecentActivityResponse.parse(activities.map(a => ({
    id: a.id,
    type: a.type,
    title: a.title,
    titleAr: a.titleAr,
    xpEarned: a.xpEarned,
    topicTitle: a.topicTitle ?? null,
    topicColor: a.topicColor ?? null,
    createdAt: a.createdAt.toISOString(),
  }))));
});

router.get("/dashboard/recommendations", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const stories = await db.select().from(storiesTable).limit(3);
  const quizzes = await db.select().from(quizzesTable).limit(2);

  const items = [
    ...stories.map(s => ({
      id: s.id, type: "story" as const, title: s.title, titleAr: s.titleAr,
      topicTitle: s.topicTitle, topicColor: "#2D6B5E",
      reason: "Recommended for your level", difficulty: s.difficulty,
      xpReward: s.xpReward, imageUrl: s.imageUrl ?? null,
    })),
    ...quizzes.map(q => ({
      id: q.id, type: "quiz" as const, title: q.title, titleAr: q.titleAr,
      topicTitle: q.topicTitle, topicColor: "#1F7A6E",
      reason: "Test your knowledge", difficulty: q.difficulty,
      xpReward: q.xpReward, imageUrl: null,
    })),
  ];

  res.json(GetRecommendationsResponse.parse(items));
});

router.get("/dashboard/daily-goal", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const today = new Date().toISOString().split("T")[0];
  const sessions = await db.select().from(learningSessionsTable).where(eq(learningSessionsTable.userId, userId));
  const todaySessions = sessions.filter(s => s.createdAt.toISOString().split("T")[0] === today);
  const completedMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const xpEarnedToday = todaySessions.reduce((acc, s) => acc + s.xpEarned, 0);
  const goalMinutes = user.dailyGoalMinutes;
  const progressPercent = Math.min(100, Math.round((completedMinutes / goalMinutes) * 100));

  res.json(GetDailyGoalResponse.parse({
    goalMinutes,
    completedMinutes,
    progressPercent,
    activitiesCompleted: todaySessions.length,
    isGoalMet: completedMinutes >= goalMinutes,
    xpEarnedToday,
  }));
});

export default router;
