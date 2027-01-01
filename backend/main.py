
import json
import os
import re
import secrets
import sqlite3
import threading
import time
import urllib.error
import urllib.request
from contextlib import closing
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from google import genai

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b").strip()
GROQ_FALLBACK_MODELS = [GROQ_MODEL, "openai/gpt-oss-20b", "qwen/qwen3.8-27b"]

API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
GEMINI_FALLBACK_MODELS = [MODEL, "gemini-2.5-flash", "gemini-2.5-flash-lite"]

if not GROQ_API_KEY and not API_KEY:
    raise RuntimeError(
        "No AI API key found. Configure GROQ_API_KEY or GEMINI_API_KEY."
    )

client = genai.Client(api_key=API_KEY) if API_KEY else None

app = FastAPI(title="LOKHVIHAR AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "https://prayaan-chi.vercel.app",
        "https://lokhvihar-chi.vercel.app",
        "https://lokhvihar.com",
        "https://www.lokhvihar.com",
    ],
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------------------
# REQUEST MODELS
# -----------------------------------------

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


class ChatHistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[ChatHistoryMessage] = Field(default_factory=list)


class OwnerSessionClaimRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    session_token: str | None = Field(default=None, max_length=256)


class OwnerSessionVerifyRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    session_token: str = Field(min_length=1, max_length=256)


# -----------------------------------------
# OWNER SINGLE-ACTIVE-SESSION STORE
# -----------------------------------------

DEFAULT_OWNER_EMAILS = (
    "elnvarma2003@gmail.com,"
    "eskepallilnvarma@gmail.com,"
    "support.lokhvihar@gmail.com"
)
OWNER_EMAILS = {
    item.strip().lower()
    for item in os.getenv("OWNER_EMAILS", DEFAULT_OWNER_EMAILS).split(",")
    if item.strip()
}

_OWNER_SESSION_LOCK = threading.Lock()
_OWNER_SESSION_DB_PATH = Path(__file__).resolve().parent / "owner_sessions.db"
_OWNER_SESSION_MEMORY: dict[str, tuple[str, float]] = {}


def _normalize_email(email: str) -> str:
    return (email or "").strip().lower()


def _init_owner_session_db() -> bool:
    try:
        with closing(sqlite3.connect(_OWNER_SESSION_DB_PATH, timeout=5)) as conn:
            with conn:
                conn.execute(
                    """
                    CREATE TABLE IF NOT EXISTS owner_sessions (
                        email TEXT PRIMARY KEY,
                        session_token TEXT NOT NULL,
                        updated_at REAL NOT NULL
                    )
                    """
                )
        return True
    except Exception as error:
        print(f"Owner session SQLite unavailable, using memory store: {error}")
        return False


_USE_SQLITE_SESSIONS = _init_owner_session_db()


def _get_owner_session(email: str) -> tuple[str, float] | None:
    if _USE_SQLITE_SESSIONS:
        try:
            with closing(sqlite3.connect(_OWNER_SESSION_DB_PATH, timeout=5)) as conn:
                row = conn.execute(
                    "SELECT session_token, updated_at FROM owner_sessions WHERE email = ?",
                    (email,),
                ).fetchone()
                if row:
                    return (str(row[0]), float(row[1]))
                return None
        except Exception:
            pass
    return _OWNER_SESSION_MEMORY.get(email)


def _set_owner_session(email: str, token: str, updated_at: float) -> None:
    _OWNER_SESSION_MEMORY[email] = (token, updated_at)
    if _USE_SQLITE_SESSIONS:
        try:
            with closing(sqlite3.connect(_OWNER_SESSION_DB_PATH, timeout=5)) as conn:
                with conn:
                    conn.execute(
                        """
                        INSERT INTO owner_sessions (email, session_token, updated_at)
                        VALUES (?, ?, ?)
                        ON CONFLICT(email) DO UPDATE SET
                            session_token = excluded.session_token,
                            updated_at = excluded.updated_at
                        """,
                        (email, token, updated_at),
                    )
        except Exception:
            pass


def _delete_owner_session_if_match(email: str, token: str) -> bool:
    existing = _get_owner_session(email)
    if not existing or existing[0] != token:
        return False
    _OWNER_SESSION_MEMORY.pop(email, None)
    if _USE_SQLITE_SESSIONS:
        try:
            with closing(sqlite3.connect(_OWNER_SESSION_DB_PATH, timeout=5)) as conn:
                with conn:
                    conn.execute(
                        "DELETE FROM owner_sessions WHERE email = ? AND session_token = ?",
                        (email, token),
                    )
        except Exception:
            pass
    return True


# -----------------------------------------
# COMMON GEMINI HELPERS
# -----------------------------------------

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
    cleaned = re.sub(
        r"^```(?:json)?\s*",
        "",
        cleaned,
        flags=re.IGNORECASE,
    )
    cleaned = re.sub(r"\s*```$", "", cleaned)

    try:
        parsed = json.loads(cleaned)
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        pass

    start = cleaned.find("{")
    end = cleaned.rfind("}")

    if start != -1 and end > start:
        try:
            parsed = json.loads(cleaned[start:end + 1])
            return parsed if isinstance(parsed, dict) else None
        except json.JSONDecodeError:
            return None

    return None


# -----------------------------------------
# ITINERARY NORMALIZATION
# -----------------------------------------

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
                "search_query": str(stop.get("search_query", "")).strip(),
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


# -----------------------------------------
# HOME AND HEALTH
# -----------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to LOKHVIHAR AI Backend",
        "status": "Running",
    }


def _unique_models(models):
    seen = set()
    ordered = []
    for item in models:
        if item and item not in seen:
            seen.add(item)
            ordered.append(item)
    return ordered


def _call_groq(prompt: str, model: str, json_mode: bool = False) -> str:
    payload = {
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.5 if json_mode else 0.7,
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=35) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        code = err.code
        raise RuntimeError(f"Groq HTTP {code}") from err

    choices = data.get("choices") or []
    content = ""
    if choices and isinstance(choices[0], dict):
        content = str((choices[0].get("message") or {}).get("content") or "").strip()

    if not content:
        raise RuntimeError("Groq returned empty response")
    return content


def generate_ai_text(prompt: str, json_mode: bool = False):
    """
    Dual-engine AI call:
    1. Groq (Llama 3.3 70B) first when GROQ_API_KEY is configured.
    2. Automatic fallback across Gemini models when GEMINI_API_KEY is configured.
    """
    last_error = None
    last_code = None

    if GROQ_API_KEY:
        for groq_model in _unique_models(GROQ_FALLBACK_MODELS):
            try:
                print(f"Groq request: model={groq_model}")
                return _call_groq(prompt, groq_model, json_mode=json_mode), "groq", groq_model
            except Exception as err:
                last_error = err
                last_code = get_error_code(err)
                print(f"Groq error ({groq_model}): {err}")
                if last_code == 401:
                    break
                time.sleep(0.4)

    if client:
        for gemini_model in _unique_models(GEMINI_FALLBACK_MODELS):
            try:
                print(f"Gemini request: model={gemini_model}")
                response = client.models.generate_content(
                    model=gemini_model,
                    contents=prompt,
                )
                text = (response.text or "").strip()
                if not text:
                    raise RuntimeError("Gemini returned empty response")
                return text, "gemini", gemini_model
            except Exception as err:
                last_error = err
                last_code = get_error_code(err)
                print(f"Gemini error ({gemini_model}): HTTP {last_code} - {err}")
                time.sleep(0.5)

    if last_code == 503:
        raise HTTPException(
            status_code=503,
            detail="AI service is temporarily experiencing high demand. Please try again shortly.",
        )
    if last_code == 429:
        raise HTTPException(
            status_code=429,
            detail="AI API request limit reached. Please try again later.",
        )
    if last_code == 401:
        raise HTTPException(
            status_code=502,
            detail="Configured AI API key is invalid or unauthorized.",
        )
    raise HTTPException(
        status_code=502,
        detail="Unable to generate a response right now. Please try again shortly.",
    )


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "provider": "groq" if GROQ_API_KEY else "gemini",
        "groqConfigured": bool(GROQ_API_KEY),
        "geminiConfigured": bool(API_KEY),
        "ai": (
            "Groq (primary) + Gemini (backup) configured"
            if GROQ_API_KEY and API_KEY
            else "Groq configured"
            if GROQ_API_KEY
            else "Gemini configured"
        ),
        "model": GROQ_MODEL if GROQ_API_KEY else MODEL,
    }


# -----------------------------------------
# AI TRIP GENERATOR
# EXISTING ENDPOINT - PRESERVED
# -----------------------------------------

@app.post("/api/generate-trip")
def generate_trip(trip: TripRequest):

    prompt = f"""
You are LOKHVIHAR, an intelligent travel planning assistant.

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

    raw_text, provider, used_model = generate_ai_text(prompt, json_mode=True)
    structured = normalize_itinerary(parse_json_response(raw_text))

    if structured and structured["days"]:
        print(f"Structured itinerary generated via {provider} ({used_model}).")
        return {
            "success": True,
            "provider": provider,
            "model": used_model,
            "destination": trip.destination,
            "language": trip.language,
            "itinerary": raw_text,
            **structured,
        }

    print(
        f"{provider} response was not valid structured JSON. "
        "Returning text fallback."
    )
    return {
        "success": True,
        "provider": provider,
        "model": used_model,
        "destination": trip.destination,
        "language": trip.language,
        "itinerary": raw_text,
        "overview": "",
        "days": [],
        "budget_breakdown": [],
        "estimated_total": 0,
        "travel_tips": [],
    }


# -----------------------------------------
# LOKHVIHAR AI CHATBOT
# NEW ENDPOINT
# -----------------------------------------

@app.post("/api/chat")
def chat_with_ai(chat: ChatRequest):

    # Keep only the most recent conversation messages.
    recent_history = chat.history[-12:]

    conversation = []

    for item in recent_history:
        speaker = "User" if item.role == "user" else "Assistant"
        conversation.append(
            f"{speaker}: {item.content}"
        )

    conversation_text = "\n".join(conversation)

    prompt = f"""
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
{conversation_text}

CURRENT USER MESSAGE:
{chat.message}

Reply directly to the user's current message.
"""

    answer, provider, used_model = generate_ai_text(prompt, json_mode=False)
    return {
        "success": True,
        "provider": provider,
        "model": used_model,
        "reply": answer.strip(),
    }


# -----------------------------------------
# OWNER SINGLE-ACTIVE-SESSION ENDPOINTS
# -----------------------------------------

@app.post("/api/owner-session/claim")
def claim_owner_session(req: OwnerSessionClaimRequest):
    email = _normalize_email(req.email)
    if email not in OWNER_EMAILS:
        return {"enforced": False, "active": True}

    token = (req.session_token or "").strip() or secrets.token_urlsafe(32)
    now = time.time()
    with _OWNER_SESSION_LOCK:
        _set_owner_session(email, token, now)

    return {
        "enforced": True,
        "active": True,
        "email": email,
        "session_token": token,
        "updated_at": now,
    }


@app.post("/api/owner-session/verify")
def verify_owner_session(req: OwnerSessionVerifyRequest):
    email = _normalize_email(req.email)
    if email not in OWNER_EMAILS:
        return {"enforced": False, "active": True}

    token = req.session_token.strip()
    now = time.time()
    with _OWNER_SESSION_LOCK:
        existing = _get_owner_session(email)
        if existing is None:
            # Server restarted without a record; adopt this active session
            # so a Render cold restart doesn't kick out a legitimate owner.
            _set_owner_session(email, token, now)
            return {
                "enforced": True,
                "active": True,
                "email": email,
            }

        if existing[0] == token:
            return {
                "enforced": True,
                "active": True,
                "email": email,
            }

    return {
        "enforced": True,
        "active": False,
        "reason": "logged_in_elsewhere",
        "email": email,
    }


@app.post("/api/owner-session/release")
def release_owner_session(req: OwnerSessionVerifyRequest):
    email = _normalize_email(req.email)
    if email not in OWNER_EMAILS:
        return {"enforced": False, "released": False}

    with _OWNER_SESSION_LOCK:
        released = _delete_owner_session_if_match(email, req.session_token.strip())

    return {"enforced": True, "released": released}
