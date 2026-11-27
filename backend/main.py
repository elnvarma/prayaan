
import os
import re
import time

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from google import genai

# Load local environment variables.
# On Render, environment variables are configured in the dashboard.
load_dotenv()

# Gemini configuration
API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

if not API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY is missing. Configure it in the environment."
    )

client = genai.Client(api_key=API_KEY)

# Create FastAPI application
app = FastAPI(title="PRAYAAN AI Backend")

# Allow local frontend and deployed Vercel frontend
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


@app.get("/")
def home():
    return {
        "message": "Welcome to PRAYAAN AI Backend",
        "status": "Running"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "ai": "Gemini configured",
        "model": MODEL
    }


@app.post("/api/generate-trip")
def generate_trip(trip: TripRequest):

    prompt = f"""
    You are PRAYAAN, an intelligent travel planning assistant.

    Create a practical trip itinerary using these details:

    Starting location: {trip.from_location}
    Destination: {trip.destination}
    Departure date: {trip.departure_date}
    Return date: {trip.return_date}
    Total trip budget: INR {trip.budget}
    Number of travellers: {trip.travellers}
    Travelling with: {trip.travelling_with}
    Travel style: {trip.travel_style}
    Preferred stay: {trip.stay_type}
    Preferred transport: {trip.transport}

    Selected language: {trip.language}

    IMPORTANT LANGUAGE REQUIREMENT:
    Generate the entire itinerary in {trip.language}.
    All headings, descriptions, schedules, budget details,
    travel tips and explanations must be in {trip.language}.
    Do not switch to English unless English is the selected language.
    Keep place names and proper nouns recognizable.

    Requirements:
    1. Create a day-by-day travel itinerary.
    2. Suggest attractions and activities.
    3. Suggest a practical daily schedule.
    4. Provide an estimated budget breakdown in INR.
    5. Consider the total budget for all travellers.
    6. Give useful travel tips.
    7. Do not claim live prices or availability.
    8. Clearly mention when information is estimated.
    9. Include appropriate safety precautions for activities.

    Format the response with clear headings and readable sections.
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
                contents=prompt
            )

            if not response.text:
                raise HTTPException(
                    status_code=502,
                    detail="Gemini returned an empty response."
                )

            print("Gemini trip generated successfully.")

            return {
                "success": True,
                "destination": trip.destination,
                "language": trip.language,
                "itinerary": response.text
            }

        except HTTPException:
            raise

        except Exception as error:

            error_code = get_error_code(error)

            print(
                f"Gemini API error on attempt {attempt}: "
                f"HTTP {error_code} - {str(error)}"
            )

            # Retry temporary server overload errors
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
                    )
                )

            if error_code == 429:
                raise HTTPException(
                    status_code=429,
                    detail=(
                        "Gemini API request limit reached. "
                        "Please check your API quota and try again later."
                    )
                )

            raise HTTPException(
                status_code=502,
                detail=(
                    "Unable to generate the trip due to a Gemini API error."
                )
            )
