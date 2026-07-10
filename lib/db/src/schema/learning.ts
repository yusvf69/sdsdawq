import { pgTable, text, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const learningSessionsTable = pgTable("learning_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  contentType: text("content_type").notNull(),
  contentId: text("content_id").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(0),
  xpEarned: integer("xp_earned").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const flashcardReviewsTable = pgTable("flashcard_reviews", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  flashcardId: text("flashcard_id").notNull(),
  deckId: text("deck_id").notNull(),
  rating: integer("rating").notNull(),
  masteryLevel: integer("mastery_level").notNull().default(1),
  nextReviewDate: text("next_review_date"),
  reviewedAt: timestamp("reviewed_at").notNull().defaultNow(),
});

export const userTopicMasteryTable = pgTable("user_topic_mastery", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  topicId: text("topic_id").notNull(),
  topicTitle: text("topic_title").notNull(),
  topicTitleAr: text("topic_title_ar").notNull(),
  masteryLevel: integer("mastery_level").notNull().default(0),
  masteryPercent: integer("mastery_percent").notNull().default(0),
  factsLearned: integer("facts_learned").notNull().default(0),
  factsMastered: integer("facts_mastered").notNull().default(0),
  color: text("color").notNull().default("#2D6B5E"),
  icon: text("icon").notNull().default("book"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const continueLearningTable = pgTable("continue_learning", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  contentType: text("content_type").notNull(),
  contentId: text("content_id").notNull(),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull(),
  topicTitle: text("topic_title").notNull(),
  topicColor: text("topic_color").notNull().default("#2D6B5E"),
  progress: integer("progress").notNull().default(0),
  imageUrl: text("image_url"),
  lastAccessedAt: timestamp("last_accessed_at").notNull().defaultNow(),
});

export const activityFeedTable = pgTable("activity_feed", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull(),
  xpEarned: integer("xp_earned").notNull().default(0),
  topicTitle: text("topic_title"),
  topicColor: text("topic_color"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const aiMessagesTable = pgTable("ai_messages", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  conversationId: text("conversation_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  sources: text("sources"), // JSON array
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertLearningSessionSchema = createInsertSchema(learningSessionsTable).omit({ createdAt: true });
export type InsertLearningSession = z.infer<typeof insertLearningSessionSchema>;
export type LearningSession = typeof learningSessionsTable.$inferSelect;
