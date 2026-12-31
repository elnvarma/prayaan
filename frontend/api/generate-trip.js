import {
  GeminiApiError,
  callAi,
  getAiConfig,
  handleOptions,
  normalizeItinerary,
  parseJsonResponse,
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

  const fromLocation = String(body.from_location || "").trim();
  const destination = String(body.destination || "").trim();
  const departureDate = String(body.departure_date || "").trim();
  const returnDate = String(body.return_date || "").trim();
  const budget = Number(body.budget);
  const travellers = Number(body.travellers);
  const travellingWith = String(body.travelling_with || "").trim();
  const travelStyle = String(body.travel_style || "").trim();
  const stayType = String(body.stay_type || "").trim();
  const transport = String(body.transport || "").trim();
  const language = String(body.language || "English").trim() || "English";

  if (fromLocation.length < 2 || destination.length < 2) {
    return res
      .status(400)
      .json({ detail: "Please provide valid starting location and destination." });
  }
  if (!departureDate || !returnDate) {
    return res
      .status(400)
      .json({ detail: "Please provide departure and return dates." });
  }
  if (!Number.isFinite(budget) || budget <= 0) {
    return res.status(400).json({ detail: "Please provide a valid budget." });
  }
  if (!Number.isInteger(travellers) || travellers < 1) {
    return res
      .status(400)
      .json({ detail: "Please provide a valid number of travellers." });
  }

  const prompt = `
You are LOKHVIHAR, an intelligent travel planning assistant.

Create a practical, realistic, day-by-day travel itinerary.

TRIP DETAILS:
Starting location: ${fromLocation}
Destination: ${destination}
Departure date: ${departureDate}
Return date: ${returnDate}
Total budget for ALL travellers: INR ${budget}
Number of travellers: ${travellers}
Travelling with: ${travellingWith}
Travel style: ${travelStyle}
Preferred stay: ${stayType}
Preferred transport: ${transport}

SELECTED LANGUAGE: ${language}

LANGUAGE RULE:
All human-readable text must be written in ${language}.
This includes titles, descriptions, activities, budget notes and travel tips.
Keep place names recognizable.
JSON property names must remain in English exactly as shown below.
IMPORTANT: Always keep "search_query" in concise English (even when "name" is in another language) so photo and map lookups find the exact real place, e.g. "Vijayawada Junction railway station" or "Tirumala Venkateswara Temple".

ITINERARY RULES:
1. Create one day object for each trip day.
2. Arrange stops in the correct visiting order.
3. Each day should have around 2 to 5 practical stops, depending on travel time.
4. Each stop must have a realistic time, name, category, description,
   estimated duration, activities and travel information to the next stop.
5. Do not invent exact live prices, opening hours or availability.
6. Do not claim that bookings are confirmed.
7. Respect the total budget for all travellers.
8. Mention estimates clearly.
9. Include practical safety advice where relevant.
10. Do not overload a day with geographically distant places.
11. Include the journey from the starting location where appropriate.
12. Keep activities suitable for the selected trip type and travel style.

Return ONLY valid JSON. Do not use Markdown fences or additional text.

Use exactly this JSON structure:

{
  "overview": "Short trip overview",
  "days": [
    {
      "day_number": 1,
      "title": "Day title",
      "date": "Date if known",
      "summary": "Short description of the day's plan",
      "stops": [
        {
          "name": "Place or attraction name",
          "search_query": "Exact English name of the place and city for photos/maps",
          "time": "9:00 AM",
          "category": "sightseeing",
          "description": "What the traveller can expect at this stop",
          "duration": "1.5 hours",
          "activities": [
            "Activity one",
            "Activity two"
          ],
          "travel_to_next": "Approximate travel guidance to the next stop"
        }
      ]
    }
  ],
  "budget_breakdown": [
    {
      "category": "Transport",
      "amount": 1000,
      "notes": "Estimated cost for all travellers"
    }
  ],
  "estimated_total": 5000,
  "travel_tips": [
    "Useful travel tip"
  ]
}

All amounts must be numeric INR estimates for the entire group.
Return a complete itinerary for the requested trip duration.
`;

  try {
    const { text: rawText, provider, model } = await callAi(prompt, aiConfig, {
      jsonMode: true,
    });
    const structured = normalizeItinerary(parseJsonResponse(rawText));

    if (structured && structured.days.length > 0) {
      return res.status(200).json({
        success: true,
        provider,
        model,
        destination,
        language,
        itinerary: rawText,
        ...structured,
      });
    }

    return res.status(200).json({
      success: true,
      provider,
      model,
      destination,
      language,
      itinerary: rawText,
      overview: "",
      days: [],
      budget_breakdown: [],
      estimated_total: 0,
      travel_tips: [],
    });
  } catch (error) {
    if (error instanceof GeminiApiError) {
      return res.status(error.status).json({ detail: error.message });
    }
    return res.status(502).json({
      detail: "Unable to generate the trip right now. Please try again shortly.",
    });
  }
}
