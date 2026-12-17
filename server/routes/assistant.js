import { Router } from "express";
import rateLimit from "express-rate-limit";
import { asyncHandler, HttpError } from "../lib/http.js";

const supportedLanguages = new Set(["te", "en", "hi"]);
const router = Router();

router.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many Mitra requests. Please wait a minute and try again." },
}));

router.post("/chat", asyncHandler(async (req, res) => {
  const { language, messages } = req.body ?? {};
  if (!supportedLanguages.has(language)) {
    throw new HttpError(400, "Choose Telugu, English, or Hindi for the assistant.");
  }
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 10) {
    throw new HttpError(400, "Send between 1 and 10 recent chat messages.");
  }

  const validMessages = messages.map((message) => {
    if (
      !message ||
      !["user", "assistant"].includes(message.role) ||
      typeof message.content !== "string" ||
      !message.content.trim() ||
      message.content.length > 2000
    ) {
      throw new HttpError(400, "Each chat message must have a valid role and contain at most 2,000 characters.");
    }
    return { role: message.role, content: message.content.trim() };
  });
  if (validMessages[validMessages.length - 1].role !== "user") {
    throw new HttpError(400, "The latest chat message must be from the user.");
  }

  const reply = await req.app.locals.assistantProvider.reply({
    language,
    messages: validMessages,
  });
  res.json({ reply });
}));

export default router;
