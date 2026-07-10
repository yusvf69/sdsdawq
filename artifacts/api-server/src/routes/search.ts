import { Router, type IRouter } from "express";
import { like, or } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  storiesTable,
  quizzesTable,
  flashcardDecksTable,
  podcastsTable,
  topicsTable,
} from "@workspace/db/schema";
import {
  SearchQueryParams,
  SearchResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/search", async (req, res): Promise<void> => {
  const qp = SearchQueryParams.safeParse(req.query);
  if (!qp.success || !qp.data.q) {
    res.json(SearchResponse.parse({ query: "", total: 0, items: [] }));
    return;
  }

  const q = qp.data.q;
  const type = qp.data.type || "all";
  const pattern = `%${q}%`;
  const items: any[] = [];

  if (type === "all" || type === "stories") {
    const stories = await db.select().from(storiesTable)
      .where(or(like(storiesTable.title, pattern), like(storiesTable.titleAr, pattern)))
      .limit(5);
    items.push(...stories.map(s => ({
      id: s.id, type: "story", title: s.title, titleAr: s.titleAr,
      topicTitle: s.topicTitle, excerpt: s.excerpt, imageUrl: s.imageUrl ?? null,
    })));
  }

  if (type === "all" || type === "topics") {
    const topics = await db.select().from(topicsTable)
      .where(or(like(topicsTable.title, pattern), like(topicsTable.titleAr, pattern)))
      .limit(3);
    items.push(...topics.map(t => ({
      id: t.id, type: "topic", title: t.title, titleAr: t.titleAr,
      topicTitle: t.title, excerpt: t.description, imageUrl: null,
    })));
  }

  if (type === "all" || type === "quizzes") {
    const quizzes = await db.select().from(quizzesTable)
      .where(or(like(quizzesTable.title, pattern), like(quizzesTable.titleAr, pattern)))
      .limit(5);
    items.push(...quizzes.map(q => ({
      id: q.id, type: "quiz", title: q.title, titleAr: q.titleAr,
      topicTitle: q.topicTitle, excerpt: `${q.questionCount} questions`, imageUrl: null,
    })));
  }

  if (type === "all" || type === "flashcards") {
    const decks = await db.select().from(flashcardDecksTable)
      .where(or(like(flashcardDecksTable.title, pattern), like(flashcardDecksTable.titleAr, pattern)))
      .limit(5);
    items.push(...decks.map(d => ({
      id: d.id, type: "flashcard_deck", title: d.title, titleAr: d.titleAr,
      topicTitle: d.topicTitle, excerpt: `${d.cardCount} cards`, imageUrl: null,
    })));
  }

  if (type === "all" || type === "podcasts") {
    const pods = await db.select().from(podcastsTable)
      .where(or(like(podcastsTable.title, pattern), like(podcastsTable.titleAr, pattern)))
      .limit(5);
    items.push(...pods.map(p => ({
      id: p.id, type: "podcast", title: p.title, titleAr: p.titleAr,
      topicTitle: p.topicTitle, excerpt: p.description, imageUrl: null,
    })));
  }

  res.json(SearchResponse.parse({ query: q, total: items.length, items }));
});

export default router;
