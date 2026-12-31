export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

const ALLOWED_ORIGINS = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://prayaan-chi.vercel.app",
  "https://lokhvihar-chi.vercel.app",
  "https://lokhvihar.com",
  "https://www.lokhvihar.com",
]);

export function getGeminiConfig() {
  return {
    apiKey: (process.env.GEMINI_API_KEY || "").trim(),
    model: (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim(),
  };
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
    detail: "GEMINI_API_KEY is not configured in Vercel environment variables yet.",
  });
}

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class GeminiApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
  }
}

export async function callGemini(prompt, { apiKey, model, maxAttempts = 3 }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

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
        if ([502, 503, 504].includes(status) && attempt < maxAttempts) {
          await waitMs(1500 * attempt);
          continue;
        }
        if (status === 429) {
          throw new GeminiApiError(
            429,
            "Gemini API request limit reached. Please check your API quota and try again later."
          );
        }
        if (status === 503) {
          throw new GeminiApiError(
            503,
            "Gemini service is temporarily experiencing high demand. Please try again in a moment."
          );
        }
        throw new GeminiApiError(
          502,
          `Gemini API error (HTTP ${status}). Please try again.`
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

      return text;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof GeminiApiError) throw error;

      const isTimeoutOrNet = error?.name === "AbortError" || error instanceof TypeError;
      if (isTimeoutOrNet && attempt < maxAttempts) {
        await waitMs(1500 * attempt);
        continue;
      }

      if (error?.name === "AbortError") {
        throw new GeminiApiError(
          504,
          "AI request timed out. Please try a shorter trip duration or try again."
        );
      }
      throw new GeminiApiError(502, "Unable to reach Gemini API right now.");
    }
  }

  throw new GeminiApiError(502, "Unable to get a response from Gemini API.");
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
