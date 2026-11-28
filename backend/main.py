
import json
import os
import re
import time

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from google import genai

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

if not API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY is missing. Configure it in the environment."
    )

client = genai.Client(api_key=API_KEY)

app = FastAPI(title="PRAYAAN AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://prayaan-chi.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TripRequest(BaseModel):
    from_location: str = Field(min_length=2)
    destination: str = Field(min_length=2)
    departure_date: str
    return_date: str
    budget: float = Field(gt=0)
    travellers: int = Field(ge=1)
    travelling_with: str
    travel_style: str
    stay_type: str
    transport: str
    language: str = "English"


def get_error_code(error):
    """Extract HTTP error code from Gemini SDK errors."""
    code = getattr(error, "code", None)

    if code is None:
        code = getattr(error, "status_code", None)

    if code is not None:
        try:
            return int(code)
        except (TypeError, ValueError):
            pass

    match = re.search(r"\b(429|500|502|503|504)\b", str(error))

    if match:
        return int(match.group(1))

    return None


def parse_json_response(text):
    """
    Parse Gemini JSON output.
    Also handles responses wrapped in Markdown code fences.
    """
    if not text:
        return None

    cleaned = text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)

    try:
        parsed = json.loads(cleaned)
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        pass

    # Try extracting the first complete JSON object.
    start = cleaned.find("{")
    end = cleaned.rfind("}")

    if start != -1 and end > start:
        try:
            parsed = json.loads(cleaned[start:end + 1])
            return parsed if isinstance(parsed, dict) else None
        except json.JSONDecodeError:
            return None

    return None


def normalize_itinerary(data):
    """Keep the structured response safe and predictable for the frontend."""
    if not isinstance(data, dict):
        return None

    days = data.get("days", [])
    if not isinstance(days, list):
        days = []

    normalized_days = []

    for index, day in enumerate(days):
        if not isinstance(day, dict):
            continue

        stops = day.get("stops", [])
        if not isinstance(stops, list):
            stops = []

        normalized_stops = []

        for stop_index, stop in enumerate(stops):
            if not isinstance(stop, dict):
                continue

            activities = stop.get("activities", [])
            if not isinstance(activities, list):
                activities = []

            normalized_stops.append({
                "name": str(stop.get("name", f"Stop {stop_index + 1}")),
                "time": str(stop.get("time", "")),
                "category": str(stop.get("category", "sightseeing")),
                "description": str(stop.get("description", "")),
                "duration": str(stop.get("duration", "")),
                "activities": [
                    str(activity) for activity in activities
                ],
                "travel_to_next": str(stop.get("travel_to_next", "")),
            })

        normalized_days.append({
            "day_number": day.get("day_number", index + 1),
            "title": str(day.get("title", f"Day {index + 1}")),
            "date": str(day.get("date", "")),
            "summary": str(day.get("summary", "")),
            "stops": normalized_stops,
        })

    budget = data.get("budget_breakdown", [])
    if not isinstance(budget, list):
        budget = []

    normalized_budget = []

    for item in budget:
        if not isinstance(item, dict):
            continue

        normalized_budget.append({
            "category": str(item.get("category", "")),
            "amount": item.get("amount", 0),
            "notes": str(item.get("notes", "")),
        })

    tips = data.get("travel_tips", [])
    if not isinstance(tips, list):
        tips = []

    return {
        "overview": str(data.get("overview", "")),
        "days": normalized_days,
        "budget_breakdown": normalized_budget,
        "estimated_total": data.get("estimated_total", 0),
        "travel_tips": [str(tip) for tip in tips],
    }


@app.get("/")
def home():
    return {
        "message": "Welcome to PRAYAAN AI Backend",
        "status": "Running",
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "ai": "Gemini configured",
        "model": MODEL,
    }


@app.post("/api/generate-trip")
def generate_trip(trip: TripRequest):

    prompt = f"""
You are PRAYAAN, an intelligent travel planning assistant.

Create a practical, realistic, day-by-day travel itinerary.

TRIP DETAILS:
Starting location: {trip.from_location}
Destination: {trip.destination}
Departure date: {trip.departure_date}
Return date: {trip.return_date}
Total budget for ALL travellers: INR {trip.budget}
Number of travellers: {trip.travellers}
Travelling with: {trip.travelling_with}
Travel style: {trip.travel_style}
Preferred stay: {trip.stay_type}
Preferred transport: {trip.transport}

SELECTED LANGUAGE: {trip.language}

LANGUAGE RULE:
All human-readable text must be written in {trip.language}.
This includes titles, descriptions, activities, budget notes and travel tips.
Keep place names recognizable.
JSON property names must remain in English exactly as shown below.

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

{{
  "overview": "Short trip overview",
  "days": [
    {{
      "day_number": 1,
      "title": "Day title",
      "date": "Date if known",
      "summary": "Short description of the day's plan",
      "stops": [
        {{
          "name": "Place or attraction name",
          "time": "9:00 AM",
          "category": "sightseeing",
          "description": "What the traveller can expect at this stop",
          "duration": "1.5 hours",
          "activities": [
            "Activity one",
            "Activity two"
          ],
          "travel_to_next": "Approximate travel guidance to the next stop"
        }}
      ]
    }}
  ],
  "budget_breakdown": [
    {{
      "category": "Transport",
      "amount": 1000,
      "notes": "Estimated cost for all travellers"
    }}
  ],
  "estimated_total": 5000,
  "travel_tips": [
    "Useful travel tip"
  ]
}}

All amounts must be numeric INR estimates for the entire group.
Return a complete itinerary for the requested trip duration.
"""

    max_attempts = 3

    for attempt in range(1, max_attempts + 1):
        try:
            print(
                f"Gemini request: attempt {attempt}/{max_attempts}, "
                f"model: {MODEL}, language: {trip.language}"
            )

            response = client.models.generate_content(
                model=MODEL,
                contents=prompt,
            )

            raw_text = response.text

            if not raw_text:
                raise HTTPException(
                    status_code=502,
                    detail="Gemini returned an empty response.",
                )

            structured = normalize_itinerary(
                parse_json_response(raw_text)
            )

            if structured and structured["days"]:
                print("Structured Gemini itinerary generated successfully.")

                return {
                    "success": True,
                    "destination": trip.destination,
                    "language": trip.language,
                    "itinerary": raw_text,
                    **structured,
                }

            # Compatibility fallback if Gemini does not return valid JSON.
            print(
                "Gemini response was not valid structured JSON. "
                "Returning text fallback."
            )

            return {
                "success": True,
                "destination": trip.destination,
                "language": trip.language,
                "itinerary": raw_text,
                "overview": "",
                "days": [],
                "budget_breakdown": [],
                "estimated_total": 0,
                "travel_tips": [],
            }

        except HTTPException:
            raise

        except Exception as error:
            error_code = get_error_code(error)

            print(
                f"Gemini API error on attempt {attempt}: "
                f"HTTP {error_code} - {str(error)}"
            )

            if error_code == 503 and attempt < max_attempts:
                wait_time = 2 * attempt

                print(
                    f"Gemini is temporarily unavailable. "
                    f"Retrying in {wait_time} seconds..."
                )

                time.sleep(wait_time)
                continue

            if error_code == 503:
                raise HTTPException(
                    status_code=503,
                    detail=(
                        "Gemini service is temporarily experiencing "
                        "high demand. Please try again later."
                    ),
                )

            if error_code == 429:
                raise HTTPException(
                    status_code=429,
                    detail=(
                        "Gemini API request limit reached. "
                        "Please check your API quota and try again later."
                    ),
                )

            raise HTTPException(
                status_code=502,
                detail=(
                    "Unable to generate the trip due to a Gemini API error."
                ),
            )
