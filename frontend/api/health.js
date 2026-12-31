import { getAiConfig, handleOptions } from "./_gemini.js";

export default function handler(req, res) {
  if (handleOptions(req, res)) return;

  const { groqKey, geminiKey, groqModel, geminiModel, provider } = getAiConfig();
  const configured = Boolean(groqKey || geminiKey);

  return res.status(200).json({
    status: "healthy",
    runtime: "vercel-serverless",
    configured,
    provider,
    groqConfigured: Boolean(groqKey),
    geminiConfigured: Boolean(geminiKey),
    ai: groqKey
      ? geminiKey
        ? "Groq (primary) + Gemini (backup) configured"
        : "Groq configured"
      : geminiKey
      ? "Gemini configured"
      : "No AI key configured (GROQ_API_KEY / GEMINI_API_KEY missing)",
    model: groqKey ? groqModel : geminiModel,
  });
}
