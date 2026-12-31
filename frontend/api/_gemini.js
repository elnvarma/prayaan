export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
export const FALLBACK_GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
];

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const FALLBACK_GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

const ALLOWED_ORIGINS = new Set([
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "https://prayaan-chi.vercel.app",
  "https://lokhvihar-chi.vercel.app",
  "https://lokhvihar.com",
  "https://www.lokhvihar.com",
]);

export function getAiConfig() {
  const groqKey = (process.env.GROQ_API_KEY || "").trim();
  const groqModel = (process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL).trim();
  const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
  const geminiModel = (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();

  return {
    groqKey,
    groqModel,
    geminiKey,
    geminiModel,
    // Keep legacy fields for backwards compatibility
    apiKey: groqKey || geminiKey,
    model: groqKey ? groqModel : geminiModel,
    provider: groqKey ? "groq" : geminiKey ? "gemini" : "none",
  };
}

export function getGeminiConfig() {
  return getAiConfig();
}

export function setCorsHeaders(req, res) {
  const origin = req.headers?.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Accept");
}

export function handleOptions(req, res) {
  setCorsHeaders(req, res);
  if (req.method === "OPTIONS") {
    res.status(200).end();
    return true;
  }
  return false;
}

export function parseRequestBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  if (typeof req.body === "object") return req.body;
  return null;
}

export function sendMissingKey(res) {
  return res.status(503).json({
    code: "MISSING_API_KEY",
    detail: "No AI API key (GROQ_API_KEY or GEMINI_API_KEY) is configured in Vercel yet.",
  });
}

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function uniqueModels(list) {
  return [...new Set(list.filter(Boolean))];
}

export class GeminiApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
  }
}

async function callGroqSingle(prompt, { apiKey, model, jsonMode = false }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 35000);

  try {
    const body = {
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: jsonMode ? 0.5 : 0.7,
    };
    if (jsonMode) {
      body.response_format = { type: "json_object" };
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const status = response.status;
      if (status === 400 && jsonMode) {
        // Retry once without strict json_object if a specific model rejects it
        return await callGroqSingle(prompt, { apiKey, model, jsonMode: false });
      }
      if (status === 429) {
        throw new GeminiApiError(
          429,
          "Groq API request limit reached temporarily. Please try again in a moment."
        );
      }
      if (status === 401 || status === 403) {
        throw new GeminiApiError(401, "Groq API key is invalid or unauthorized.");
      }
      throw new GeminiApiError(
        status === 404 ? 404 : [502, 503, 504].includes(status) ? status : 502,
        `Groq API error (HTTP ${status}).`
      );
    }

    const data = await response.json();
    const text = String(data?.choices?.[0]?.message?.content || "").trim();
    if (!text) {
      throw new GeminiApiError(502, "Groq returned an empty response.");
    }
    return { text, provider: "groq", model };
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof GeminiApiError) throw error;
    if (error?.name === "AbortError") {
      throw new GeminiApiError(504, "Groq request timed out.");
    }
    throw new GeminiApiError(502, "Unable to reach Groq API right now.");
  }
}

async function callGeminiSingle(prompt, { apiKey, model }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 35000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const status = response.status;
      if (status === 429) {
        throw new GeminiApiError(
          429,
          "Gemini API request limit reached. Please try again later."
        );
      }
      if (status === 503) {
        throw new GeminiApiError(
          503,
          "Gemini service is temporarily experiencing high demand. Please try again in a moment."
        );
      }
      throw new GeminiApiError(
        status === 404 ? 404 : 502,
        `Gemini API error (HTTP ${status}).`
      );
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const text = parts
      .map((part) => (typeof part?.text === "string" ? part.text : ""))
      .join("")
      .trim();

    if (!text) {
      throw new GeminiApiError(502, "Gemini returned an empty response.");
    }
    return { text, provider: "gemini", model };
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof GeminiApiError) throw error;
    if (error?.name === "AbortError") {
      throw new GeminiApiError(504, "Gemini request timed out.");
    }
    throw new GeminiApiError(502, "Unable to reach Gemini API right now.");
  }
}

async function discoverGroqChatModel(apiKey) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!response.ok) return null;
    const data = await response.json();
    const list = Array.isArray(data?.data) ? data.data : [];
    const usable = list
      .map((item) => String(item?.id || ""))
      .filter(
        (id) =>
          id &&
          !/whisper|orpheus|guard|safeguard|embed|tts|audio|vision-guard/i.test(id)
      );
    return usable[0] || null;
  } catch {
    clearTimeout(timeoutId);
    return null;
  }
}

/**
 * Dual-engine AI call:
 * 1. Uses Groq (openai/gpt-oss-120b — ultra-fast, free tier active) first when GROQ_API_KEY is set.
 * 2. Auto-discovers a live Groq model if hardcoded models return 404.
 * 3. Automatically falls back across Gemini models when GEMINI_API_KEY is set.
 */
export async function callAi(prompt, config, { jsonMode = false } = {}) {
  const { groqKey, groqModel, geminiKey, geminiModel } = config;
  let lastError = null;

  if (groqKey) {
    const groqModels = uniqueModels([groqModel, ...FALLBACK_GROQ_MODELS]);
    let allNotFound = true;

    for (let i = 0; i < groqModels.length; i += 1) {
      try {
        return await callGroqSingle(prompt, {
          apiKey: groqKey,
          model: groqModels[i],
          jsonMode,
        });
      } catch (err) {
        lastError = err;
        if (err?.status !== 404) allNotFound = false;
        if (err?.status === 401) break;
        if (i < groqModels.length - 1) {
          await waitMs(400);
        }
      }
    }

    if (allNotFound && lastError?.status === 404) {
      const discovered = await discoverGroqChatModel(groqKey);
      if (discovered && !groqModels.includes(discovered)) {
        try {
          return await callGroqSingle(prompt, {
            apiKey: groqKey,
            model: discovered,
            jsonMode,
          });
        } catch (err) {
          lastError = err;
        }
      }
    }
  }

  if (geminiKey) {
    const geminiModels = uniqueModels([geminiModel, ...FALLBACK_GEMINI_MODELS]);
    for (let i = 0; i < geminiModels.length; i += 1) {
      try {
        return await callGeminiSingle(prompt, {
          apiKey: geminiKey,
          model: geminiModels[i],
        });
      } catch (err) {
        lastError = err;
        if (i < geminiModels.length - 1) {
          await waitMs(500);
        }
      }
    }
  }

  throw (
    lastError ||
    new GeminiApiError(
      503,
      "AI service is temporarily busy. Please try again in a few seconds."
    )
  );
}

export async function callGemini(prompt, opts) {
  const result = await callAi(
    prompt,
    {
      groqKey: "",
      groqModel: DEFAULT_GROQ_MODEL,
      geminiKey: opts.apiKey,
      geminiModel: opts.model || DEFAULT_GEMINI_MODEL,
    },
    { jsonMode: Boolean(opts.jsonMode) }
  );
  return result.text;
}

export function parseJsonResponse(text) {
  if (!text || typeof text !== "string") return null;

  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "");
  cleaned = cleaned.replace(/\s*```$/, "");

  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : null;
  } catch {
    // fallback below
  }

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(cleaned.slice(start, end + 1));
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? parsed
        : null;
    } catch {
      return null;
    }
  }

  return null;
}

export function normalizeItinerary(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;

  const days = Array.isArray(data.days) ? data.days : [];
  const normalizedDays = days
    .filter((day) => day && typeof day === "object")
    .map((day, index) => {
      const stops = Array.isArray(day.stops) ? day.stops : [];
      const normalizedStops = stops
        .filter((stop) => stop && typeof stop === "object")
        .map((stop, stopIndex) => {
          const activities = Array.isArray(stop.activities) ? stop.activities : [];
          return {
            name: String(stop.name ?? `Stop ${stopIndex + 1}`),
            search_query: String(stop.search_query ?? "").trim(),
            time: String(stop.time ?? ""),
            category: String(stop.category ?? "sightseeing"),
            description: String(stop.description ?? ""),
            duration: String(stop.duration ?? ""),
            activities: activities.map((activity) => String(activity)),
            travel_to_next: String(stop.travel_to_next ?? ""),
          };
        });

      return {
        day_number: day.day_number ?? index + 1,
        title: String(day.title ?? `Day ${index + 1}`),
        date: String(day.date ?? ""),
        summary: String(day.summary ?? ""),
        stops: normalizedStops,
      };
    });

  const budget = Array.isArray(data.budget_breakdown) ? data.budget_breakdown : [];
  const normalizedBudget = budget
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      category: String(item.category ?? ""),
      amount: item.amount ?? 0,
      notes: String(item.notes ?? ""),
    }));

  const tips = Array.isArray(data.travel_tips) ? data.travel_tips : [];

  return {
    overview: String(data.overview ?? ""),
    days: normalizedDays,
    budget_breakdown: normalizedBudget,
    estimated_total: data.estimated_total ?? 0,
    travel_tips: tips.map((tip) => String(tip)),
  };
}
