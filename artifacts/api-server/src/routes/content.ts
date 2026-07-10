import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  topicsTable,
  storiesTable,
  quizzesTable,
  quizQuestionsTable,
  flashcardDecksTable,
  flashcardsTable,
  podcastsTable,
  userTopicMasteryTable,
  learningSessionsTable,
  activityFeedTable,
  continueLearningTable,
} from "@workspace/db/schema";
import {
  GetTopicParams,
  GetTopicResponse,
  GetTopicsResponse,
  GetStoriesQueryParams,
  GetStoriesResponse,
  GetStoryParams,
  GetStoryResponse,
  GetQuizzesQueryParams,
  GetQuizzesResponse,
  GetQuizParams,
  GetQuizResponse,
  SubmitQuizParams,
  SubmitQuizBody,
  SubmitQuizResponse,
  GetFlashcardDecksQueryParams,
  GetFlashcardDecksResponse,
  GetFlashcardDeckParams,
  GetFlashcardDeckResponse,
  ReviewFlashcardParams,
  ReviewFlashcardBody,
  ReviewFlashcardResponse,
  GetPodcastsQueryParams,
  GetPodcastsResponse,
  GetPodcastParams,
  GetPodcastResponse,
} from "@workspace/api-zod";
import { getUserIdFromRequest } from "./auth";
import { generateId } from "../lib/auth";

const router: IRouter = Router();

// TOPICS
router.get("/topics", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  const topics = await db.select().from(topicsTable);

  let masteryMap: Record<string, number> = {};
  if (userId) {
    const mastery = await db.select().from(userTopicMasteryTable).where(eq(userTopicMasteryTable.userId, userId));
    mastery.forEach(m => { masteryMap[m.topicId] = m.masteryPercent; });
  }

  const result = topics.map(t => ({
    ...t,
    masteryPercent: masteryMap[t.id] ?? null,
  }));

  res.json(GetTopicsResponse.parse(result));
});

router.get("/topics/:id", async (req, res): Promise<void> => {
  const params = GetTopicParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [topic] = await db.select().from(topicsTable).where(eq(topicsTable.id, params.data.id));
  if (!topic) { res.status(404).json({ error: "Topic not found" }); return; }

  res.json(GetTopicResponse.parse({ ...topic, masteryPercent: null }));
});

// STORIES
router.get("/stories", async (req, res): Promise<void> => {
  const query = GetStoriesQueryParams.safeParse(req.query);
  const userId = getUserIdFromRequest(req);

  let conditions: any[] = [];
  if (query.success && query.data.topicId) conditions.push(eq(storiesTable.topicId, query.data.topicId));
  if (query.success && query.data.difficulty) conditions.push(eq(storiesTable.difficulty, query.data.difficulty));

  const stories = conditions.length > 0
    ? await db.select().from(storiesTable).where(and(...conditions))
    : await db.select().from(storiesTable);

  // Check completed
  let completedSet = new Set<string>();
  if (userId) {
    const sessions = await db.select().from(learningSessionsTable)
      .where(and(eq(learningSessionsTable.userId, userId), eq(learningSessionsTable.contentType, "story")));
    sessions.forEach(s => completedSet.add(s.contentId));
  }

  const result = stories.map(s => ({ ...s, isCompleted: userId ? completedSet.has(s.id) : null }));
  res.json(GetStoriesResponse.parse(result));
});

router.get("/stories/:id", async (req, res): Promise<void> => {
  const params = GetStoryParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [story] = await db.select().from(storiesTable).where(eq(storiesTable.id, params.data.id));
  if (!story) { res.status(404).json({ error: "Story not found" }); return; }

  res.json(GetStoryResponse.parse({ ...story, isCompleted: null }));
});

// QUIZZES
router.get("/quizzes", async (req, res): Promise<void> => {
  const query = GetQuizzesQueryParams.safeParse(req.query);
  let conditions: any[] = [];
  if (query.success && query.data.topicId) conditions.push(eq(quizzesTable.topicId, query.data.topicId));

  const quizzes = conditions.length > 0
    ? await db.select().from(quizzesTable).where(and(...conditions))
    : await db.select().from(quizzesTable);

  const result = quizzes.map(q => ({ ...q, bestScore: null }));
  res.json(GetQuizzesResponse.parse(result));
});

router.get("/quizzes/:id", async (req, res): Promise<void> => {
  const params = GetQuizParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, params.data.id));
  if (!quiz) { res.status(404).json({ error: "Quiz not found" }); return; }

  const questions = await db.select().from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.quizId, quiz.id))
    .orderBy(quizQuestionsTable.orderIndex);

  const parsedQuestions = questions.map(q => ({
    ...q,
    options: JSON.parse(q.options),
    explanation: q.explanation ?? null,
  }));

  res.json(GetQuizResponse.parse({ ...quiz, questions: parsedQuestions, bestScore: null }));
});

router.post("/quizzes/:id/submit", async (req, res): Promise<void> => {
  const params = SubmitQuizParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const body = SubmitQuizBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, params.data.id));
  if (!quiz) { res.status(404).json({ error: "Quiz not found" }); return; }

  const questions = await db.select().from(quizQuestionsTable).where(eq(quizQuestionsTable.quizId, quiz.id));
  const total = questions.length;
  let correct = 0;

  for (const ans of body.data.answers) {
    const q = questions.find(qq => qq.id === ans.questionId);
    if (q && q.correctIndex === ans.selectedIndex) correct++;
  }

  const score = Math.round((correct / total) * 100);
  const passed = score >= 60;
  const xpEarned = passed ? Math.round(quiz.xpReward * (score / 100)) : Math.round(quiz.xpReward * 0.1);

  const userId = getUserIdFromRequest(req);
  if (userId) {
    await db.insert(learningSessionsTable).values({
      id: generateId(), userId, contentType: "quiz", contentId: quiz.id,
      durationMinutes: quiz.timeMinutes, xpEarned,
    });
    await addActivityFeed(userId, "quiz_completed", `Completed: ${quiz.title}`, `أكمل: ${quiz.titleAr}`, xpEarned, quiz.topicTitle, "#2D6B5E");
    if (userId) await updateUserXp(userId, xpEarned);
  }

  res.json(SubmitQuizResponse.parse({
    score, total, xpEarned, passed, correctAnswers: correct,
    feedback: passed ? "Excellent work! May Allah bless your learning." : "Keep practicing! Every attempt brings you closer to mastery.",
  }));
});

// FLASHCARDS
router.get("/flashcard-decks", async (req, res): Promise<void> => {
  const query = GetFlashcardDecksQueryParams.safeParse(req.query);
  let conditions: any[] = [];
  if (query.success && query.data.topicId) conditions.push(eq(flashcardDecksTable.topicId, query.data.topicId));

  const decks = conditions.length > 0
    ? await db.select().from(flashcardDecksTable).where(and(...conditions))
    : await db.select().from(flashcardDecksTable);

  const result = decks.map(d => ({ ...d, dueCount: Math.floor(d.cardCount * 0.3) }));
  res.json(GetFlashcardDecksResponse.parse(result));
});

router.get("/flashcard-decks/:id", async (req, res): Promise<void> => {
  const params = GetFlashcardDeckParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [deck] = await db.select().from(flashcardDecksTable).where(eq(flashcardDecksTable.id, params.data.id));
  if (!deck) { res.status(404).json({ error: "Deck not found" }); return; }

  const cards = await db.select().from(flashcardsTable)
    .where(eq(flashcardsTable.deckId, deck.id))
    .orderBy(flashcardsTable.orderIndex);

  const parsedCards = cards.map(c => ({ ...c, masteryLevel: 1, dueDate: null }));
  res.json(GetFlashcardDeckResponse.parse({ ...deck, dueCount: Math.floor(deck.cardCount * 0.3), cards: parsedCards }));
});

router.post("/flashcard-decks/:id/review", async (req, res): Promise<void> => {
  const params = ReviewFlashcardParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const body = ReviewFlashcardBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const userId = getUserIdFromRequest(req);
  if (userId) {
    const xpEarned = body.data.rating >= 4 ? 10 : 5;
    await db.insert(learningSessionsTable).values({
      id: generateId(), userId, contentType: "flashcard", contentId: body.data.cardId,
      durationMinutes: 0, xpEarned,
    });
    await updateUserXp(userId, xpEarned);
  }

  res.json(ReviewFlashcardResponse.parse({ message: "Review recorded" }));
});

// PODCASTS
router.get("/podcasts", async (req, res): Promise<void> => {
  const query = GetPodcastsQueryParams.safeParse(req.query);
  let conditions: any[] = [];
  if (query.success && query.data.topicId) conditions.push(eq(podcastsTable.topicId, query.data.topicId));

  const pods = conditions.length > 0
    ? await db.select().from(podcastsTable).where(and(...conditions))
    : await db.select().from(podcastsTable);

  const result = pods.map(p => ({ ...p, isListened: null }));
  res.json(GetPodcastsResponse.parse(result));
});

router.get("/podcasts/:id", async (req, res): Promise<void> => {
  const params = GetPodcastParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [pod] = await db.select().from(podcastsTable).where(eq(podcastsTable.id, params.data.id));
  if (!pod) { res.status(404).json({ error: "Podcast not found" }); return; }

  res.json(GetPodcastResponse.parse({ ...pod, isListened: null }));
});

// Helpers
async function updateUserXp(userId: string, xpEarned: number) {
  const { usersTable } = await import("@workspace/db/schema");
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return;
  const newXp = user.xp + xpEarned;
  const newLevel = Math.floor(newXp / 500) + 1;
  await db.update(usersTable).set({ xp: newXp, level: Math.min(newLevel, 10), weeklyXp: user.weeklyXp + xpEarned, monthlyXp: user.monthlyXp + xpEarned }).where(eq(usersTable.id, userId));
}

async function addActivityFeed(userId: string, type: string, title: string, titleAr: string, xpEarned: number, topicTitle?: string, topicColor?: string) {
  await db.insert(activityFeedTable).values({
    id: generateId(), userId, type, title, titleAr, xpEarned,
    topicTitle: topicTitle ?? null, topicColor: topicColor ?? null,
  });
}

export { updateUserXp, addActivityFeed };
export default router;
