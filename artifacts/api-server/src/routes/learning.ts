import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  usersTable,
  learningSessionsTable,
  userTopicMasteryTable,
  continueLearningTable,
  flashcardsTable,
  activityFeedTable,
  streakCalendarTable,
} from "@workspace/db/schema";
import {
  GetLearningProgressResponse,
  CreateLearningSessionBody,
  CreateLearningSessionResponse,
  GetMasteryResponse,
  GetContinueLearningResponse,
  GetDueFlashcardsResponse,
} from "@workspace/api-zod";
import { getUserIdFromRequest } from "./auth";
import { generateId } from "../lib/auth";
import { updateUserXp, addActivityFeed } from "./content";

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
  const idx = Math.min(level - 1, LEVEL_TITLES.length - 1);
  return LEVEL_TITLES[idx] || LEVEL_TITLES[0];
}

router.get("/learning/progress", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const sessions = await db.select().from(learningSessionsTable).where(eq(learningSessionsTable.userId, userId));

  const storiesRead = sessions.filter(s => s.contentType === "story").length;
  const quizzesCompleted = sessions.filter(s => s.contentType === "quiz").length;
  const flashcardsReviewed = sessions.filter(s => s.contentType === "flashcard").length;
  const minutesLearned = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const mastery = await db.select().from(userTopicMasteryTable).where(eq(userTopicMasteryTable.userId, userId));

  const xpToNextLevel = (user.level * 500) - user.xp;
  const lt = getLevelTitle(user.level);

  // Build weekly activity (last 7 days)
  const now = new Date();
  const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split("T")[0];
    const dayMins = sessions.filter(s => s.createdAt.toISOString().split("T")[0] === dateStr)
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    return { date: dateStr, minutes: dayMins };
  });

  res.json(GetLearningProgressResponse.parse({
    totalXp: user.xp,
    level: user.level,
    levelTitle: lt.en,
    levelTitleAr: lt.ar,
    xpToNextLevel: Math.max(0, xpToNextLevel),
    streakDays: user.streak,
    topicsStarted: mastery.length,
    topicsCompleted: mastery.filter(m => m.masteryPercent >= 80).length,
    storiesRead,
    quizzesCompleted,
    flashcardsReviewed,
    minutesLearned,
    weeklyActivity,
  }));
});

router.post("/learning/sessions", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const body = CreateLearningSessionBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const { contentType, contentId, durationMinutes, xpEarned } = body.data;
  const id = generateId();
  const xp = xpEarned ?? 30;

  const [session] = await db.insert(learningSessionsTable).values({
    id, userId, contentType, contentId, durationMinutes, xpEarned: xp,
  }).returning();

  await updateUserXp(userId, xp);
  await updateStreak(userId);
  await addActivityFeed(userId, `${contentType}_completed`, `Completed ${contentType}`, `أكمل ${contentType}`, xp);

  res.status(201).json(CreateLearningSessionResponse.parse({
    id: session.id,
    contentType: session.contentType,
    contentId: session.contentId,
    durationMinutes: session.durationMinutes,
    xpEarned: session.xpEarned,
    createdAt: session.createdAt.toISOString(),
  }));
});

router.get("/learning/mastery", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const mastery = await db.select().from(userTopicMasteryTable).where(eq(userTopicMasteryTable.userId, userId));
  res.json(GetMasteryResponse.parse(mastery.map(m => ({
    topicId: m.topicId,
    topicTitle: m.topicTitle,
    topicTitleAr: m.topicTitleAr,
    masteryLevel: m.masteryLevel,
    masteryPercent: m.masteryPercent,
    factsLearned: m.factsLearned,
    factsMastered: m.factsMastered,
    color: m.color,
    icon: m.icon,
  }))));
});

router.get("/learning/continue", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const items = await db.select().from(continueLearningTable)
    .where(eq(continueLearningTable.userId, userId))
    .orderBy(desc(continueLearningTable.lastAccessedAt))
    .limit(10);

  res.json(GetContinueLearningResponse.parse(items.map(i => ({
    id: i.contentId,
    type: i.contentType,
    title: i.title,
    titleAr: i.titleAr,
    topicTitle: i.topicTitle,
    topicColor: i.topicColor,
    progress: i.progress,
    imageUrl: i.imageUrl ?? null,
    lastAccessedAt: i.lastAccessedAt.toISOString(),
  }))));
});

router.get("/learning/due-flashcards", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const cards = await db.select().from(flashcardsTable).limit(20);
  res.json(GetDueFlashcardsResponse.parse(cards.map(c => ({
    id: c.id,
    deckId: c.deckId,
    front: c.front,
    frontAr: c.frontAr,
    back: c.back,
    backAr: c.backAr,
    type: c.type,
    masteryLevel: 1,
    dueDate: null,
  }))));
});

async function updateStreak(userId: string) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return;
  const today = new Date().toISOString().split("T")[0];
  if (user.lastActiveDate === today) return;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = yesterday.toISOString().split("T")[0];
  const newStreak = user.lastActiveDate === yStr ? user.streak + 1 : 1;
  const longest = Math.max(user.longestStreak, newStreak);
  await db.update(usersTable).set({ streak: newStreak, longestStreak: longest, lastActiveDate: today }).where(eq(usersTable.id, userId));

  // Add to streak calendar
  await db.insert(streakCalendarTable).values({ id: generateId(), userId, date: today, active: true }).onConflictDoNothing();
}

export default router;
