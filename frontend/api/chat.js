import {
  GeminiApiError,
  callAi,
  getAiConfig,
  handleOptions,
  parseRequestBody,
  sendMissingKey,
} from "./_gemini.js";

export const config = {
  maxDuration: 60,
};

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  if (req.method !== "POST") {
    return res.status(405).json({ detail: "Method not allowed. Use POST." });
  }

  const aiConfig = getAiConfig();
  if (!aiConfig.groqKey && !aiConfig.geminiKey) {
    return sendMissingKey(res);
  }

  const body = parseRequestBody(req);
  if (!body) {
    return res.status(400).json({ detail: "Invalid JSON request body." });
  }

  const message = String(body.message || "").trim();
  if (!message || message.length > 4000) {
    return res
      .status(400)
      .json({ detail: "Message must be between 1 and 4000 characters." });
  }

  const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
  const conversationText = history
    .filter(
      (item) =>
        item &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.trim().length > 0
    )
    .map((item) => {
      const speaker = item.role === "user" ? "User" : "Assistant";
      return `${speaker}: ${item.content.slice(0, 4000)}`;
    })
    .join("\n");

  const prompt = `
You are LOKHVIHAR AI Assistant, a friendly and intelligent
travel assistant inside the LOKHVIHAR travel planning application.

YOUR ROLE:
- Help users plan domestic and international trips.
- Suggest destinations based on budget and preferences.
- Explain travel routes and transport options.
- Help users understand hotels, stays and activities.
- Give packing suggestions and practical travel tips.
- Help users understand itinerary planning.
- Answer general travel-related questions.
- Help users use the LOKHVIHAR application.

LANGUAGE:
- Reply in the same language used by the user.
- Support Telugu, English, Hindi and other languages.
- If the user writes in Telugu using English letters,
  reply in friendly Telugu written using English letters.
- Keep answers clear, natural and easy to understand.

IMPORTANT RULES:
1. Be polite, helpful and conversational.
2. Ask a short follow-up question when important trip details are missing.
3. Respect the user's stated budget.
4. Do not invent live flight prices, hotel prices or availability.
5. Do not claim that any booking has been made or confirmed.
6. Clearly identify estimates as estimates.
7. Never ask users for passwords, OTPs or payment card details.
8. If a question is unrelated to travel, answer briefly and politely
   guide the conversation back to travel when appropriate.
9. Do not pretend to access live booking systems.
10. Keep responses readable and avoid unnecessary long answers.

RECENT CONVERSATION:
${conversationText}

CURRENT USER MESSAGE:
${message}

Reply directly to the user's current message.
`;

  try {
    const { text: answer, provider, model } = await callAi(prompt, aiConfig, {
      jsonMode: false,
    });
    return res.status(200).json({
      success: true,
      provider,
      model,
      reply: answer.trim(),
    });
  } catch (error) {
    if (error instanceof GeminiApiError) {
      return res.status(error.status).json({ detail: error.message });
    }
    return res.status(502).json({
      detail: "Unable to get a response from LOKHVIHAR AI.",
    });
  }
}
