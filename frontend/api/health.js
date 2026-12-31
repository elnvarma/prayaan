import { getGeminiConfig, handleOptions } from "./_gemini.js";

export default function handler(req, res) {
  if (handleOptions(req, res)) return;

  const { apiKey, model } = getGeminiConfig();
  return res.status(200).json({
    status: "healthy",
    runtime: "vercel-serverless",
    configured: Boolean(apiKey),
    ai: apiKey ? "Gemini configured" : "GEMINI_API_KEY missing",
    model,
  });
}
