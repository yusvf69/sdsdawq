import { pgTable, text, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const storiesTable = pgTable("stories", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull(),
  topicId: text("topic_id").notNull(),
  topicTitle: text("topic_title").notNull(),
  difficulty: text("difficulty").notNull().default("beginner"),
  readTimeMin: integer("read_time_min").notNull().default(5),
  content: text("content").notNull(),
  contentAr: text("content_ar").notNull(),
  excerpt: text("excerpt").notNull(),
  imageUrl: text("image_url"),
  xpReward: integer("xp_reward").notNull().default(50),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const quizzesTable = pgTable("quizzes", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull(),
  topicId: text("topic_id").notNull(),
  topicTitle: text("topic_title").notNull(),
  difficulty: text("difficulty").notNull().default("beginner"),
  questionCount: integer("question_count").notNull().default(5),
  timeMinutes: integer("time_minutes").notNull().default(10),
  xpReward: integer("xp_reward").notNull().default(100),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const quizQuestionsTable = pgTable("quiz_questions", {
  id: text("id").primaryKey(),
  quizId: text("quiz_id").notNull(),
  question: text("question").notNull(),
  questionAr: text("question_ar").notNull(),
  type: text("type").notNull().default("mcq"),
  options: text("options").notNull(), // JSON array
  correctIndex: integer("correct_index").notNull(),
  explanation: text("explanation"),
  orderIndex: integer("order_index").notNull().default(0),
});

export const flashcardDecksTable = pgTable("flashcard_decks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull(),
  topicId: text("topic_id").notNull(),
  topicTitle: text("topic_title").notNull(),
  cardCount: integer("card_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const flashcardsTable = pgTable("flashcards", {
  id: text("id").primaryKey(),
  deckId: text("deck_id").notNull(),
  front: text("front").notNull(),
  frontAr: text("front_ar").notNull(),
  back: text("back").notNull(),
  backAr: text("back_ar").notNull(),
  type: text("type").notNull().default("basic"),
  orderIndex: integer("order_index").notNull().default(0),
});

export const podcastsTable = pgTable("podcasts", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull(),
  topicId: text("topic_id").notNull(),
  topicTitle: text("topic_title").notNull(),
  durationMin: integer("duration_min").notNull().default(20),
  description: text("description").notNull(),
  descriptionAr: text("description_ar").notNull(),
  episodeNumber: integer("episode_number").notNull().default(1),
  audioUrl: text("audio_url"),
  transcript: text("transcript"),
  xpReward: integer("xp_reward").notNull().default(40),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertStorySchema = createInsertSchema(storiesTable).omit({ createdAt: true });
export type InsertStory = z.infer<typeof insertStorySchema>;
export type Story = typeof storiesTable.$inferSelect;

export const insertQuizSchema = createInsertSchema(quizzesTable).omit({ createdAt: true });
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type Quiz = typeof quizzesTable.$inferSelect;

export const insertPodcastSchema = createInsertSchema(podcastsTable).omit({ createdAt: true });
export type InsertPodcast = z.infer<typeof insertPodcastSchema>;
export type Podcast = typeof podcastsTable.$inferSelect;
