import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db } from "@workspace/db";
import { aiMessagesTable } from "@workspace/db/schema";
import {
  SendAiMessageBody,
  SendAiMessageResponse,
  GetAiConversationsResponse,
} from "@workspace/api-zod";
import { getUserIdFromRequest } from "./auth";
import { generateId } from "../lib/auth";

const router: IRouter = Router();

const AI_RESPONSES = [
  "بسم الله الرحمن الرحيم. That is an excellent question! In Islam, this concept is deeply rooted in the Quran and Sunnah. Let me explain...",
  "MashaAllah, your curiosity is a blessing! The scholars have discussed this matter extensively. The primary evidence comes from Surah Al-Baqarah where Allah says...",
  "JazakAllah khair for this thoughtful question. The Prophet Muhammad (peace be upon him) addressed this matter clearly. According to the hadith narrated by Bukhari...",
  "SubhanAllah, this is a profound topic. Islamic jurisprudence (fiqh) has a rich tradition of scholarly debate on this matter. The four major schools of thought differ slightly...",
  "Alhamdulillah for your dedication to seeking knowledge! The Arabic word you mentioned comes from the root word meaning... This concept appears 43 times in the Quran.",
];

router.post("/ai/chat", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const body = SendAiMessageBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const { message, conversationId, topicContext } = body.data;
  const convId = conversationId || generateId();

  // Store user message
  await db.insert(aiMessagesTable).values({
    id: generateId(),
    userId,
    conversationId: convId,
    role: "user",
    content: message,
    sources: null,
  });

  // Generate AI response (mock for now)
  const aiContent = AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
  const sources = [
    { title: "Quran 2:177", reference: "Al-Baqarah, verse 177" },
    { title: "Sahih Bukhari", reference: "Hadith collection, Book of Faith" },
  ];

  const aiId = generateId();
  await db.insert(aiMessagesTable).values({
    id: aiId,
    userId,
    conversationId: convId,
    role: "assistant",
    content: aiContent,
    sources: JSON.stringify(sources),
  });

  const aiMsg = await db.select().from(aiMessagesTable).where(eq(aiMessagesTable.id, aiId));

  res.json(SendAiMessageResponse.parse({
    id: aiMsg[0].id,
    conversationId: convId,
    role: "assistant",
    content: aiContent,
    sources,
    createdAt: aiMsg[0].createdAt.toISOString(),
  }));
});

router.get("/ai/conversations", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const messages = await db.select().from(aiMessagesTable)
    .where(eq(aiMessagesTable.userId, userId))
    .orderBy(desc(aiMessagesTable.createdAt))
    .limit(50);

  const result = messages.reverse().map(m => ({
    id: m.id,
    conversationId: m.conversationId,
    role: m.role,
    content: m.content,
    sources: m.sources ? JSON.parse(m.sources) : [],
    createdAt: m.createdAt.toISOString(),
  }));

  res.json(GetAiConversationsResponse.parse(result));
});

export default router;
