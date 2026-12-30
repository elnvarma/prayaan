import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "https://prayaan-v6yg.onrender.com/api/generate-trip";

const LANGUAGES = [
  "English", "Telugu", "Hindi", "Tamil", "Kannada", "Malayalam",
  "Bengali", "Marathi", "Gujarati", "Punjabi", "Odia", "Assamese",
  "Urdu", "Sanskrit", "Spanish", "French", "German", "Portuguese",
  "Italian", "Dutch", "Russian", "Ukrainian", "Polish", "Arabic",
  "Hebrew", "Persian", "Turkish", "Chinese", "Japanese", "Korean",
  "Thai", "Vietnamese", "Indonesian", "Malay", "Filipino", "Swahili",
  "Greek", "Swedish", "Norwegian", "Danish", "Finnish", "Czech",
  "Romanian", "Hungarian", "Nepali", "Sinhala", "Burmese", "Khmer",
  "Lao",
];

const BOOKING_CATEGORIES = [
  {
    id: "flights",
    name: "Flights",
    icon: "✈️",
    description: "Explore domestic and international flights.",
    image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "hotels",
    name: "Hotels & Stays",
    icon: "🏨",
    description: "Find hotels, resorts, villas and homestays.",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "trains",
    name: "Trains",
    icon: "🚆",
    description: "Explore train journeys around the world.",
    image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "buses",
    name: "Buses",
    icon: "🚌",
    description: "Find intercity and long-distance bus journeys.",
    image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "cruises",
    name: "Cruises",
    icon: "🛳️",
    description: "Discover cruise holidays and ship journeys.",
    image: "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "ferries",
    name: "Ferries & Ships",
    icon: "⛴️",
    description: "Find ferry and passenger ship connections.",
    image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "cabs",
    name: "Cabs & Transfers",
    icon: "🚕",
    description: "Arrange taxis, airport transfers and rides.",
    image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "cars",
    name: "Car Rentals",
    icon: "🚗",
    description: "Explore rental cars for your journey.",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "bikes",
    name: "Bike Rentals",
    icon: "🏍️",
    description: "Rent bikes and scooters at your destination.",
    image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "activities",
    name: "Activities & Tours",
    icon: "🎟️",
    description: "Discover experiences, sightseeing and attractions.",
    image: "https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "restaurants",
    name: "Restaurants",
    icon: "🍽️",
    description: "Discover dining experiences and restaurants.",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "guides",
    name: "Local Guides",
    icon: "🧭",
    description: "Explore destinations with local guides.",
    image: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "packages",
    name: "Tour Packages",
    icon: "🧳",
    description: "Explore organised tours and holiday packages.",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85",
  },
];

const CURRENCIES = [
  "INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD",
  "SGD", "JPY", "CHF", "THB", "MYR",
];

const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getTripDuration = (startDate, endDate) => {
  if (!startDate || !endDate) return 1;

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  return Math.max(1, Math.round((end - start) / 86400000) + 1);
};

const getStopImage = (category = "", index = 0) => {
  const value = category.toLowerCase();

  if (/beach|sea|coast|waterfall|lake|island/.test(value)) {
    return "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1100&q=85";
  }

  if (/mountain|hill|trek|nature|wildlife|forest/.test(value)) {
    return "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1100&q=85";
  }

  if (/temple|spiritual|church|mosque|heritage|fort|palace|museum|architecture/.test(value)) {
    return "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1100&q=85";
  }

  if (/food|market|shopping|cafe|restaurant/.test(value)) {
    return "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1100&q=85";
  }

  const images = [
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1100&q=85",
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1100&q=85",
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1100&q=85",
  ];

  return images[index % images.length];
};

function DateCalendar({
  calendarType,
  activeCalendar,
  visibleMonth,
  changeMonth,
  selectDate,
  openCalendar,
  startDate,
  endDate,
  today,
}) {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startingDay = (firstDay.getDay() + 6) % 7;
  const calendarDays = [];

  for (let i = 0; i < startingDay; i++) calendarDays.push(null);
  for (let day = 1; day <= lastDay.getDate(); day++) {
    calendarDays.push(new Date(year, month, day));
  }

  const selectedValue =
    calendarType === "departure" ? startDate : endDate;

  return (
    <div className="form-group" style={{ position: "relative" }}>
      <label>
        {calendarType === "departure" ? "Departure Date" : "Return Date"}
      </label>

      <input
        type="text"
        placeholder={
          calendarType === "departure"
            ? "Select departure date"
            : "Select return date"
        }
        value={formatDate(selectedValue)}
        readOnly
        onClick={() => openCalendar(calendarType)}
        style={{ cursor: "pointer" }}
      />

      {activeCalendar === calendarType && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            width: "min(320px, 90vw)",
            padding: "18px",
            background: "var(--card-bg)",
            border: "1px solid var(--border-color)",
            borderRadius: "16px",
            boxShadow: "0 12px 35px rgba(0,0,0,0.16)",
            zIndex: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <button type="button" onClick={() => changeMonth(-1)}>‹</button>
            <strong style={{ color: "var(--text-primary)" }}>
              {visibleMonth.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </strong>
            <button type="button" onClick={() => changeMonth(1)}>›</button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              textAlign: "center",
              gap: "3px",
              marginBottom: "8px",
            }}
          >
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
              <span key={day} style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                {day}
              </span>
            ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "3px",
              justifyItems: "center",
            }}
          >
            {calendarDays.map((date, index) => {
              if (!date) return <span key={`empty-${index}`} />;

              const dateString = getLocalDateString(date);
              const isSelected = dateString === selectedValue;
              const isDisabled =
                calendarType === "departure"
                  ? dateString < today
                  : !startDate || dateString < startDate;

              return (
                <button
                  type="button"
                  key={dateString}
                  disabled={isDisabled}
                  onClick={() => selectDate(date)}
                  style={{
                    width: "36px",
                    height: "36px",
                    border: "none",
                    borderRadius: "50%",
                    background: isSelected ? "var(--brand-solid)" : "transparent",
                    color: isSelected
                      ? "var(--on-brand)"
                      : isDisabled
                        ? "var(--disabled-text)"
                        : "var(--text-primary)",
                    cursor: isDisabled ? "not-allowed" : "pointer",
                    fontSize: "13px",
                  }}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("home");

  // THEME: "light" | "dark" (saved in browser)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("prayaan-theme");
      return saved === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("prayaan-theme", theme);
    } catch {
      /* storage unavailable, ignore */
    }
    // body background kuda match avvali (overscroll / page edges)
    document.body.style.background = theme === "dark" ? "#111a16" : "#f8f6f0";
  }, [theme]);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [bookingFrom, setBookingFrom] = useState("");
  const [bookingTo, setBookingTo] = useState("");
  const [bookingStartDate, setBookingStartDate] = useState("");
  const [bookingEndDate, setBookingEndDate] = useState("");
  const [bookingTravellers, setBookingTravellers] = useState("1");
  const [bookingCurrency, setBookingCurrency] = useState("INR");
  const [bookingSearchSubmitted, setBookingSearchSubmitted] = useState(false);

  const [fromLocation, setFromLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("");
  const [language, setLanguage] = useState("English");

  const [activeCalendar, setActiveCalendar] = useState("");
  const [visibleMonth, setVisibleMonth] = useState(new Date());

  const [step, setStep] = useState(1);
  const [showResults, setShowResults] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiItinerary, setAiItinerary] = useState("");
  const [aiDays, setAiDays] = useState([]);
  const [aiOverview, setAiOverview] = useState("");
  const [aiBudgetBreakdown, setAiBudgetBreakdown] = useState([]);
  const [aiEstimatedTotal, setAiEstimatedTotal] = useState(0);
  const [aiTravelTips, setAiTravelTips] = useState([]);
  const [apiError, setApiError] = useState("");

  const [travellers, setTravellers] = useState("1");
  const [exactTravellers, setExactTravellers] = useState("");
  const [tripType, setTripType] = useState("");
  const [travelStyle, setTravelStyle] = useState("");

  const [stayPreference, setStayPreference] = useState("");
  const [transportPreference, setTransportPreference] = useState("");

  const today = getLocalDateString(new Date());
  const totalTravellers =
    travellers === "10+" ? exactTravellers : travellers;

  const tripDuration = getTripDuration(startDate, endDate);

  const progressSteps = [
    { number: 1, label: "Journey" },
    { number: 2, label: "Travellers" },
    { number: 3, label: "Preferences" },
    { number: 4, label: "Review" },
  ];

  const scrollToPlanner = () => {
    document.getElementById("trip-planner")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const navigate = (page) => {
    setActivePage(page);
    setSelectedCategory(null);
    setBookingSearchSubmitted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openPlanner = () => {
    setActivePage("planner");
    setShowResults(false);
    setStep(1);
    setTimeout(scrollToPlanner, 0);
  };

  const openBookingCategory = (category) => {
    setSelectedCategory(category);
    setBookingSearchSubmitted(false);
    setBookingFrom(fromLocation);
    setBookingTo(destination);
    setBookingStartDate(startDate);
    setBookingEndDate(endDate);
    setBookingTravellers(String(totalTravellers || "1"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBookingSearch = (event) => {
    event.preventDefault();

    if (!selectedCategory) return;

    if (!bookingTo.trim()) {
      alert("Please enter your destination.");
      return;
    }

    if (selectedCategory.id !== "restaurants" && !bookingStartDate) {
      alert("Please select your travel date.");
      return;
    }

    if (
      bookingStartDate &&
      bookingEndDate &&
      bookingEndDate < bookingStartDate
    ) {
      alert("Return date cannot be earlier than departure date.");
      return;
    }

    setBookingSearchSubmitted(true);
  };

  const openCalendar = (calendarType) => {
    setActiveCalendar(calendarType);

    const selectedDate =
      calendarType === "departure" ? startDate : endDate;

    const dateToShow = selectedDate
      ? new Date(
          Number(selectedDate.split("-")[0]),
          Number(selectedDate.split("-")[1]) - 1,
          Number(selectedDate.split("-")[2])
        )
      : calendarType === "return" && startDate
        ? new Date(
            Number(startDate.split("-")[0]),
            Number(startDate.split("-")[1]) - 1,
            Number(startDate.split("-")[2])
          )
        : new Date();

    setVisibleMonth(
      new Date(dateToShow.getFullYear(), dateToShow.getMonth(), 1)
    );
  };

  const changeMonth = (amount) => {
    setVisibleMonth(
      new Date(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth() + amount,
        1
      )
    );
  };

  const selectDate = (date) => {
    const selectedDate = getLocalDateString(date);

    if (activeCalendar === "departure") {
      setStartDate(selectedDate);
      if (endDate && endDate < selectedDate) setEndDate("");
      setActiveCalendar("return");
      setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    } else if (activeCalendar === "return") {
      setEndDate(selectedDate);
      setActiveCalendar("");
    }
  };

  const handleStartPlanning = () => {
    if (!fromLocation.trim()) {
      alert("Please enter your starting location (FROM).");
      return;
    }

    if (!destination.trim()) {
      alert("Please enter your destination (TO).");
      return;
    }

    if (fromLocation.trim().toLowerCase() === destination.trim().toLowerCase()) {
      alert("FROM and TO locations cannot be the same.");
      return;
    }

    if (!startDate) {
      alert("Please select your departure date.");
      return;
    }

    if (!endDate) {
      alert("Please select your return date.");
      return;
    }

    if (endDate < startDate) {
      alert("Return date cannot be earlier than departure date.");
      return;
    }

    if (!budget || Number(budget) <= 0) {
      alert("Please enter your total trip budget.");
      return;
    }

    if (!LANGUAGES.includes(language.trim())) {
      alert("Please select a language from the suggestions.");
      return;
    }

    setStep(2);
    setActiveCalendar("");
    scrollToPlanner();
  };

  const handleBackToJourney = () => {
    setStep(1);
    scrollToPlanner();
  };

  const handleContinue = () => {
    if (!tripType || !travelStyle) {
      alert("Please select your trip type and travel style.");
      return;
    }

    if (
      travellers === "10+" &&
      (!exactTravellers ||
        !Number.isInteger(Number(exactTravellers)) ||
        Number(exactTravellers) < 11)
    ) {
      alert("Please enter a valid number of at least 11 travellers.");
      return;
    }

    setStep(3);
    scrollToPlanner();
  };

  const handleBackToTravellerDetails = () => {
    setStep(2);
    scrollToPlanner();
  };

  const handleFinish = () => {
    if (!stayPreference || !transportPreference) {
      alert("Please select your stay and transport preferences.");
      return;
    }

    setStep(4);
    scrollToPlanner();
  };

  const handleBackToPreferences = () => {
    setStep(3);
    scrollToPlanner();
  };

  const handleGenerateTrip = async () => {
    setIsGenerating(true);
    setApiError("");
    setAiItinerary("");
    setAiDays([]);
    setAiOverview("");
    setAiBudgetBreakdown([]);
    setAiEstimatedTotal(0);
    setAiTravelTips([]);

    const tripData = {
      from_location: fromLocation.trim(),
      destination: destination.trim(),
      departure_date: startDate,
      return_date: endDate,
      budget: Number(budget),
      travellers: Number(totalTravellers),
      travelling_with: tripType,
      travel_style: travelStyle,
      stay_type: stayPreference,
      transport: transportPreference,
      language,
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(tripData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to generate your trip. Please try again."
        );
      }

      if (!data.success || (!data.itinerary && !data.days?.length)) {
        throw new Error("AI returned an empty itinerary. Please try again.");
      }

      setAiItinerary(data.itinerary || "");
      setAiDays(Array.isArray(data.days) ? data.days : []);
      setAiOverview(data.overview || "");
      setAiBudgetBreakdown(
        Array.isArray(data.budget_breakdown) ? data.budget_breakdown : []
      );
      setAiEstimatedTotal(Number(data.estimated_total) || 0);
      setAiTravelTips(
        Array.isArray(data.travel_tips) ? data.travel_tips : []
      );

      setShowResults(true);
      scrollToPlanner();
    } catch (error) {
      console.error("LOKHVIHAR API Error:", error);

      if (error instanceof TypeError) {
        setApiError(
          "Backend server tho connect avvalekapothunnam. Backend running lo undho check chesi try again cheyyandi."
        );
      } else {
        setApiError(
          error.message || "Something went wrong. Please try again."
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBackToSummary = () => {
    setShowResults(false);
    setApiError("");
    scrollToPlanner();
  };

  const handleStartNewTrip = () => {
    setShowResults(false);
    setStep(1);
    setFromLocation("");
    setDestination("");
    setStartDate("");
    setEndDate("");
    setBudget("");
    setTravellers("1");
    setExactTravellers("");
    setTripType("");
    setTravelStyle("");
    setStayPreference("");
    setTransportPreference("");
    setActiveCalendar("");
    setAiItinerary("");
    setAiDays([]);
    setAiOverview("");
    setAiBudgetBreakdown([]);
    setAiEstimatedTotal(0);
    setAiTravelTips([]);
    setApiError("");
    setIsGenerating(false);
    setActivePage("planner");
    setTimeout(scrollToPlanner, 0);
  };

  const formatCurrency = (amount) =>
    `₹${Math.round(Number(amount) || 0).toLocaleString("en-IN")}`;

  const resultCardStyle = {
    background: "var(--glass-strong)",
    border: "1px solid var(--glass-border)",
    borderRadius: "18px",
    padding: "24px",
    marginBottom: "20px",
    boxShadow: "0 8px 25px rgba(30,50,35,0.08)",
  };

  const resultHeadingStyle = {
    color: "var(--brand)",
    marginBottom: "8px",
  };

  const resultTextStyle = {
    color: "var(--text-secondary)",
    lineHeight: 1.7,
    fontSize: "14px",
  };

  const timelineStyles = {
    day: {
      background: "var(--card-bg)",
      border: "1px solid var(--border-color)",
      borderRadius: "20px",
      padding: "22px",
      marginBottom: "24px",
      boxShadow: "0 10px 28px rgba(37,53,44,0.06)",
    },
    stopRow: {
      display: "grid",
      gridTemplateColumns: "34px minmax(0, 1fr)",
      gap: "13px",
      position: "relative",
    },
    marker: {
      width: "30px",
      height: "30px",
      borderRadius: "50%",
      background: "var(--brand-solid)",
      color: "var(--on-brand)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "12px",
      fontWeight: 700,
      zIndex: 1,
      boxShadow: "0 0 0 5px var(--ring-color)",
    },
    stopCard: {
      overflow: "hidden",
      border: "1px solid var(--border-color)",
      borderRadius: "16px",
      background: "var(--card-bg)",
      marginBottom: "18px",
    },
  };

  const currentCategory = selectedCategory;

  return (
    <div className="app" data-theme={theme}>
      {/* NAVIGATION */}
      <nav className="navbar">
        <div className="logo-wrap" onClick={() => navigate("home")}>
          <svg
            className="logo-icon"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="2" />
            <g
              transform="translate(24 24) scale(1.12) translate(-12 -12)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21.5 2.5 10.5 13.5" />
              <path d="M21.5 2.5 14.5 21.5l-4-8-8-4z" />
            </g>
            <path d="M13 8 14.5 11.5 18 13 14.5 14.5 13 18 11.5 14.5 8 13 11.5 11.5Z" fill="currentColor" />
          </svg>

          <div className="logo-text">
            <h2 className="logo">LOKHVIHAR</h2>
            <span className="logo-subtitle">The AI Trip Planner</span>
          </div>
        </div>

        <div className="nav-links">
          <button
            className={activePage === "home" ? "active" : ""}
            onClick={() => navigate("home")}
          >
            Home
          </button>

          <button
            className={activePage === "planner" ? "active" : ""}
            onClick={openPlanner}
          >
            Explore
          </button>

          <button
            className={activePage === "mytrips" ? "active" : ""}
            onClick={() => navigate("mytrips")}
          >
            My Trips
          </button>

          <button
            className={activePage === "bookings" ? "active" : ""}
            onClick={() => navigate("bookings")}
          >
            Bookings
          </button>

          <button
            className={activePage === "about" ? "active" : ""}
            onClick={() => navigate("about")}
          >
            About
          </button>
        </div>

        <div className="nav-right">
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            {theme === "dark" ? (
              /* SUN icon (tap for light) */
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              /* MOON icon (tap for dark) */
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
          </button>

          <button className="login-btn" onClick={() => alert("Sign in will be available when account authentication is integrated.")}>
            Sign In
          </button>
        </div>
      </nav>

      {/* HOME PAGE */}
      {activePage === "home" && (
        <main className="hero">
          <div className="hero-slideshow" aria-hidden="true">
            <div className="hero-slide slide-one"></div>
            <div className="hero-slide slide-two"></div>
            <div className="hero-slide slide-three"></div>
          </div>

          <p className="tagline">TRAVEL SMARTER. TRAVEL BETTER.</p>

          <h1>
            Every journey
            <br />
            begins with a <span>dream.</span>
          </h1>

          <p className="description">
            Discover beautiful destinations, plan your perfect trip
            and make every moment unforgettable.
          </p>

          <div className="hero-actions">
            <button className="plan-btn" onClick={openPlanner}>
              Plan Your Trip →
            </button>

            <button
              className="plan-btn"
              style={{ background: "#C49A62", color: "var(--on-gold)" }}
              onClick={() => navigate("bookings")}
            >
              Explore Bookings →
            </button>
          </div>
        </main>
      )}

      {/* TRIP PLANNER PAGE */}
      {activePage === "planner" && (
        <section className="trip-planner" id="trip-planner">
          {!showResults && (
            <div
              style={{
                width: "min(850px, 92%)",
                margin: "0 auto 40px",
                padding: "22px 18px",
                borderRadius: "16px",
                background: "var(--glass-bg)",
                border: "1px solid var(--glass-border)",
                backdropFilter: "blur(10px)",
              }}
            >
              {/* FIXED PROGRESS BAR */}
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  width: "100%",
                }}
              >
                {progressSteps.map((item, index) => {
                  const isCompleted = step > item.number;
                  const isActive = step === item.number;
                  const isReached = step >= item.number;

                  return (
                    <div
                      key={item.number}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        position: "relative",
                      }}
                    >
                      {index !== progressSteps.length - 1 && (
                        <div
                          style={{
                            position: "absolute",
                            top: "16px",
                            left: "calc(50% + 17px)",
                            width: "calc(100% - 34px)",
                            height: "3px",
                            background:
                              step > item.number ? "var(--brand-solid)" : "var(--track-bg)",
                            borderRadius: "5px",
                            zIndex: 0,
                          }}
                        />
                      )}

                      <div
                        style={{
                          width: "34px",
                          height: "34px",
                          minWidth: "34px",
                          boxSizing: "border-box",
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: isReached ? "var(--brand-solid)" : "var(--track-bg)",
                          color: isReached ? "var(--on-brand)" : "var(--text-muted)",
                          border: isActive
                            ? "3px solid #c49a62"
                            : "2px solid transparent",
                          fontSize: "13px",
                          fontWeight: "700",
                          position: "relative",
                          zIndex: 1,
                        }}
                      >
                        {isCompleted ? "✓" : item.number}
                      </div>

                      <span
                        style={{
                          marginTop: "10px",
                          fontSize: "clamp(9px, 1.5vw, 12px)",
                          fontWeight: isActive ? "700" : "500",
                          color: isReached ? "var(--brand)" : "var(--text-muted)",
                          textAlign: "center",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 1 */}
          {!showResults && step === 1 && (
            <>
              <div className="section-heading">
                <p className="tagline">YOUR NEXT ADVENTURE STARTS HERE</p>
                <h2>Where do you want to go?</h2>
                <p>Tell us a little about your trip. We'll help you plan the rest.</p>
              </div>

              <div className="planner-card">
                <div className="planner-card-heading">
                  <span className="planner-icon">✈</span>
                  <div>
                    <h3>Plan your journey</h3>
                    <p>Let's create something unforgettable.</p>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="from-location">FROM</label>
                    <input
                      id="from-location"
                      placeholder="Enter your starting location"
                      value={fromLocation}
                      onChange={(e) => setFromLocation(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="destination">TO</label>
                    <input
                      id="destination"
                      placeholder="Where do you want to travel?"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <DateCalendar
                    calendarType="departure"
                    activeCalendar={activeCalendar}
                    visibleMonth={visibleMonth}
                    changeMonth={changeMonth}
                    selectDate={selectDate}
                    openCalendar={openCalendar}
                    startDate={startDate}
                    endDate={endDate}
                    today={today}
                  />

                  <DateCalendar
                    calendarType="return"
                    activeCalendar={activeCalendar}
                    visibleMonth={visibleMonth}
                    changeMonth={changeMonth}
                    selectDate={selectDate}
                    openCalendar={openCalendar}
                    startDate={startDate}
                    endDate={endDate}
                    today={today}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="budget">Your Total Budget (₹)</label>
                  <input
                    type="number"
                    id="budget"
                    placeholder="Enter your total budget"
                    min="1"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="language">Select Your Preferred Language</label>
                  <input
                    type="text"
                    id="language"
                    list="LOKHVIHAR-languages"
                    placeholder="Search and select your language"
                    value={language}
                    autoComplete="off"
                    onChange={(e) => setLanguage(e.target.value)}
                  />

                  <datalist id="LOKHVIHAR-languages">
                    {LANGUAGES.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>

                  <p style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "7px" }}>
                    LOKHVIHAR AI will generate your trip itinerary in this language.
                  </p>
                </div>

                <button className="planner-submit" onClick={handleStartPlanning}>
                  Start Planning <span>→</span>
                </button>

                <p className="planner-note">Your journey begins with a single step.</p>
              </div>
            </>
          )}

          {/* STEP 2 */}
          {!showResults && step === 2 && (
            <>
              <div className="section-heading">
                <p className="tagline">STEP 02 — PERSONALISE YOUR TRIP</p>
                <h2>Who's going with you?</h2>
                <p>Tell us about your travel group and the experience you're looking for.</p>
              </div>

              <div className="planner-card">
                <div className="planner-card-heading">
                  <span className="planner-icon">✈</span>
                  <div>
                    <h3>Traveller Details</h3>
                    <p>Let's make this trip yours.</p>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="travellers">Number of Travellers</label>
                  <select
                    id="travellers"
                    value={travellers}
                    onChange={(e) => {
                      setTravellers(e.target.value);
                      setExactTravellers("");
                    }}
                  >
                    {Array.from({ length: 10 }, (_, i) => (
                      <option key={i + 1} value={String(i + 1)}>
                        {i + 1} {i === 0 ? "Traveller" : "Travellers"}
                      </option>
                    ))}
                    <option value="10+">10+ Travellers</option>
                  </select>
                </div>

                {travellers === "10+" && (
                  <div className="form-group">
                    <label htmlFor="exact-travellers">Enter Exact Number of Travellers</label>
                    <input
                      type="number"
                      id="exact-travellers"
                      placeholder="Enter number (e.g. 15)"
                      min="11"
                      step="1"
                      value={exactTravellers}
                      onChange={(e) => setExactTravellers(e.target.value)}
                    />
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="trip-type">Who are you travelling with?</label>
                  <select id="trip-type" value={tripType} onChange={(e) => setTripType(e.target.value)}>
                    <option value="">Select your trip type</option>
                    <option value="Solo">Solo</option>
                    <option value="Couple">Couple</option>
                    <option value="Family">Family</option>
                    <option value="Friends">Friends</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="travel-style">What kind of experience do you prefer?</label>
                  <select id="travel-style" value={travelStyle} onChange={(e) => setTravelStyle(e.target.value)}>
                    <option value="">Select your travel style</option>
                    <option value="Relaxing">Relaxing</option>
                    <option value="Adventure">Adventure</option>
                    <option value="Sightseeing">Sightseeing</option>
                    <option value="Spiritual">Spiritual</option>
                    <option value="Nature & Wildlife">Nature & Wildlife</option>
                  </select>
                </div>

                <button className="planner-submit" onClick={handleContinue}>Continue <span>→</span></button>

                <button
                  type="button"
                  className="plan-btn"
                  style={{ width: "100%", marginTop: "15px", textAlign: "center", background: "var(--glass-bg)", color: "var(--text-primary)", border: "1px solid var(--glass-border)" }}
                  onClick={handleBackToJourney}
                >
                  ← Back
                </button>

                <p className="planner-note">Every great journey starts with the right people.</p>
              </div>
            </>
          )}

          {/* STEP 3 */}
          {!showResults && step === 3 && (
            <>
              <div className="section-heading">
                <p className="tagline">STEP 03 — YOUR TRAVEL PREFERENCES</p>
                <h2>Where would you like to stay?</h2>
                <p>Choose your preferred accommodation and transportation for this journey.</p>
              </div>

              <div className="planner-card">
                <div className="planner-card-heading">
                  <span className="planner-icon">🏨</span>
                  <div>
                    <h3>Stay & Transport</h3>
                    <p>Let's find what suits your journey.</p>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="stay-preference">Where would you like to stay?</label>
                  <select id="stay-preference" value={stayPreference} onChange={(e) => setStayPreference(e.target.value)}>
                    <option value="">Select your accommodation</option>
                    <option value="Hotel">Hotel</option>
                    <option value="Resort">Resort</option>
                    <option value="Homestay">Homestay</option>
                    <option value="Hostel">Hostel</option>
                    <option value="Villa">Villa</option>
                    <option value="No Preference">No Preference</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="transport-preference">How would you like to travel?</label>
                  <select id="transport-preference" value={transportPreference} onChange={(e) => setTransportPreference(e.target.value)}>
                    <option value="">Select your transport</option>
                    <option value="Flight">Flight</option>
                    <option value="Train">Train</option>
                    <option value="Bus">Bus</option>
                    <option value="Car">Car</option>
                    <option value="Bike">Bike</option>
                    <option value="No Preference">No Preference</option>
                  </select>
                </div>

                <button className="planner-submit" onClick={handleFinish}>Finish <span>→</span></button>

                <button
                  type="button"
                  className="plan-btn"
                  style={{ width: "100%", marginTop: "15px", textAlign: "center", background: "var(--glass-bg)", color: "var(--text-primary)", border: "1px solid var(--glass-border)" }}
                  onClick={handleBackToTravellerDetails}
                >
                  ← Back
                </button>

                <p className="planner-note">The right choices make every journey special.</p>
              </div>
            </>
          )}

          {/* STEP 4 */}
          {!showResults && step === 4 && (
            <>
              <div className="section-heading">
                <p className="tagline">STEP 04 — REVIEW YOUR JOURNEY</p>
                <h2>Your Trip Summary</h2>
                <p>Take a moment to review your choices before creating your travel plan.</p>
              </div>

              <div className="planner-card">
                <div className="planner-card-heading">
                  <span className="planner-icon">🧳</span>
                  <div>
                    <h3>Your Journey Details</h3>
                    <p>Everything in one place.</p>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>FROM</label>
                    <p>{fromLocation || "Not entered"}</p>
                  </div>
                  <div className="form-group">
                    <label>TO</label>
                    <p>{destination || "Not entered"}</p>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Departure Date</label>
                    <p>{formatDate(startDate) || "Not selected"}</p>
                  </div>
                  <div className="form-group">
                    <label>Return Date</label>
                    <p>{formatDate(endDate) || "Not selected"}</p>
                  </div>
                </div>

                {[
                  ["Total Trip Budget", formatCurrency(Number(budget))],
                  ["Preferred Language", language],
                  ["Number of Travellers", totalTravellers],
                  ["Travelling With", tripType],
                  ["Travel Style", travelStyle],
                  ["Stay Preference", stayPreference],
                  ["Transport Preference", transportPreference],
                ].map(([label, value]) => (
                  <div className="form-group" key={label}>
                    <label>{label}</label>
                    <p>{value || "Not selected"}</p>
                  </div>
                ))}

                {apiError && (
                  <div role="alert" style={{ background: "var(--error-bg)", border: "1px solid var(--error-border)", borderRadius: "12px", padding: "14px", color: "var(--error-text)", marginBottom: "16px", fontSize: "14px" }}>
                    <strong>Trip generation failed</strong>
                    <p>{apiError}</p>
                  </div>
                )}

                <button
                  className="planner-submit"
                  onClick={handleGenerateTrip}
                  disabled={isGenerating}
                  style={{ opacity: isGenerating ? 0.7 : 1, cursor: isGenerating ? "not-allowed" : "pointer" }}
                >
                  {isGenerating ? "Generating Your Trip..." : "Generate My Trip"}
                  {!isGenerating && <span>→</span>}
                </button>

                {isGenerating && <p className="planner-note">LOKHVIHAR AI is preparing your itinerary. Please wait...</p>}

                <button
                  type="button"
                  className="plan-btn"
                  style={{ width: "100%", marginTop: "15px", textAlign: "center", background: "var(--glass-bg)", color: "var(--text-primary)", border: "1px solid var(--glass-border)" }}
                  onClick={handleBackToPreferences}
                  disabled={isGenerating}
                >
                  ← Back
                </button>

                <p className="planner-note">Your next adventure is just a step away.</p>
              </div>
            </>
          )}

          {/* AI RESULTS */}
          {showResults && (
            <div style={{ width: "min(850px, 92%)", margin: "0 auto" }}>
              <div className="section-heading">
                <p className="tagline">YOUR JOURNEY STARTS HERE</p>
                <h2>Your AI Trip Plan</h2>
                <p>LOKHVIHAR AI created this itinerary based on your preferences.</p>
              </div>

              <div style={resultCardStyle}>
                <p className="tagline">TRIP OVERVIEW</p>
                <h2 style={{ color: "var(--brand)", fontSize: "30px", margin: "10px 0" }}>
                  {fromLocation} → {destination}
                </h2>
                <p style={resultTextStyle}>{formatDate(startDate)} – {formatDate(endDate)}</p>

                {aiOverview && <p style={{ ...resultTextStyle, marginTop: "15px" }}>{aiOverview}</p>}

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "14px", marginTop: "22px" }}>
                  {[
                    { label: "Duration", value: `${tripDuration} Days` },
                    { label: "Travellers", value: `${totalTravellers} People` },
                    { label: "Total Budget", value: formatCurrency(Number(budget)) },
                    { label: "Travel Style", value: travelStyle },
                    { label: "Language", value: language },
                  ].map((item) => (
                    <div key={item.label} style={{ background: "var(--tint-bg)", borderRadius: "12px", padding: "14px" }}>
                      <p style={{ color: "var(--text-muted)", fontSize: "12px", marginBottom: "7px" }}>{item.label}</p>
                      <strong style={{ color: "var(--brand)", fontSize: "15px", overflowWrap: "anywhere" }}>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div style={resultCardStyle}>
                <h3 style={resultHeadingStyle}>Your Preferences</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                  <p style={resultTextStyle}><strong>Travelling with:</strong> {tripType}</p>
                  <p style={resultTextStyle}><strong>Stay:</strong> {stayPreference}</p>
                  <p style={resultTextStyle}><strong>Transport:</strong> {transportPreference}</p>
                </div>
              </div>

              <div style={resultCardStyle}>
                <div style={{ marginBottom: "25px" }}>
                  <p className="tagline">EXPLORE YOUR ROUTE</p>
                  <h3 style={{ ...resultHeadingStyle, fontSize: "26px", marginTop: "8px" }}>Your Journey, Stop by Stop</h3>
                  <p style={resultTextStyle}>Follow your route through each day and discover what's next.</p>
                </div>

                {aiDays.length > 0 ? (
                  <div>
                    {aiDays.map((day, dayIndex) => (
                      <section key={`${day.day_number || dayIndex}-${day.title}`} style={timelineStyles.day}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "10px" }}>
                          <div>
                            <p style={{ color: "var(--accent)", fontSize: "11px", fontWeight: 700, letterSpacing: "2px", marginBottom: "6px" }}>
                              DAY {day.day_number || dayIndex + 1}
                            </p>
                            <h3 style={{ color: "var(--brand)", fontSize: "21px", margin: 0 }}>
                              {day.title || `Day ${dayIndex + 1}`}
                            </h3>
                          </div>

                          {day.date && (
                            <span style={{ color: "var(--text-secondary)", fontSize: "12px", background: "var(--soft-bg)", padding: "8px 12px", borderRadius: "20px" }}>
                              {day.date}
                            </span>
                          )}
                        </div>

                        {day.summary && <p style={{ ...resultTextStyle, marginBottom: "22px" }}>{day.summary}</p>}

                        {Array.isArray(day.stops) && day.stops.length > 0 ? (
                          <div style={{ position: "relative" }}>
                            {day.stops.map((stop, stopIndex) => (
                              <div key={`${stop.name}-${stopIndex}`} style={timelineStyles.stopRow}>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", position: "relative" }}>
                                  <div style={timelineStyles.marker}>{stopIndex + 1}</div>
                                  {stopIndex !== day.stops.length - 1 && (
                                    <div style={{ width: "2px", flex: 1, minHeight: "25px", background: "linear-gradient(#c49a62, #d9e2d8)", marginTop: "5px", marginBottom: "5px" }} />
                                  )}
                                </div>

                                <article style={timelineStyles.stopCard}>
                                  <div style={{ width: "100%", height: "190px", overflow: "hidden", background: "var(--soft-bg)" }}>
                                    <img
                                      src={getStopImage(stop.category, dayIndex + stopIndex)}
                                      alt={`Illustrative travel image for ${stop.name}`}
                                      loading="lazy"
                                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                                    />
                                  </div>

                                  <div style={{ padding: "18px" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
                                      <span style={{ color: "var(--accent)", fontSize: "12px", fontWeight: 700 }}>
                                        {stop.time || "Suggested stop"}
                                      </span>
                                      {stop.duration && (
                                        <span style={{ color: "var(--text-secondary)", fontSize: "11px", background: "var(--soft-bg)", padding: "6px 10px", borderRadius: "20px" }}>
                                          {stop.duration}
                                        </span>
                                      )}
                                    </div>

                                    <h4 style={{ color: "var(--brand)", fontSize: "19px", marginBottom: "9px" }}>{stop.name}</h4>

                                    {stop.description && <p style={{ ...resultTextStyle, marginBottom: "13px" }}>{stop.description}</p>}

                                    {Array.isArray(stop.activities) && stop.activities.length > 0 && (
                                      <div style={{ marginTop: "12px" }}>
                                        <p style={{ color: "var(--brand)", fontWeight: 700, fontSize: "12px", marginBottom: "8px" }}>WHAT YOU CAN DO</p>
                                        <ul style={{ paddingLeft: "19px", margin: 0, color: "var(--text-secondary)", lineHeight: 1.8, fontSize: "13px" }}>
                                          {stop.activities.map((activity, activityIndex) => <li key={activityIndex}>{activity}</li>)}
                                        </ul>
                                      </div>
                                    )}

                                    {stop.travel_to_next && stopIndex !== day.stops.length - 1 && (
                                      <div style={{ marginTop: "16px", padding: "12px", borderRadius: "10px", background: "var(--soft-bg)", color: "var(--text-secondary)", fontSize: "12px", lineHeight: 1.6 }}>
                                        <strong style={{ color: "var(--accent)" }}>NEXT STOP →</strong>
                                        <p style={{ marginTop: "4px" }}>{stop.travel_to_next}</p>
                                      </div>
                                    )}
                                  </div>
                                </article>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p style={resultTextStyle}>No individual stops were returned for this day.</p>
                        )}

                        <div style={{ marginLeft: "47px", marginTop: "4px", color: "var(--brand)", fontSize: "12px", fontWeight: 700 }}>
                          DAY {day.day_number || dayIndex + 1} COMPLETE ✓
                        </div>
                      </section>
                    ))}
                  </div>
                ) : (
                  <div style={{ background: "var(--soft-bg)", borderLeft: "3px solid #c49a62", borderRadius: "0 14px 14px 0", padding: "24px", color: "var(--text-secondary)", fontSize: "14px", lineHeight: 1.9, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                    {aiItinerary}
                  </div>
                )}

                <p style={{ color: "var(--text-muted)", fontSize: "11px", marginTop: "18px", lineHeight: 1.6 }}>
                  Photos are illustrative category references and may not show the exact attraction. Verify the place before travelling.
                </p>
              </div>

              {aiBudgetBreakdown.length > 0 && (
                <div style={resultCardStyle}>
                  <p className="tagline">TRIP COST ESTIMATE</p>
                  <h3 style={{ ...resultHeadingStyle, fontSize: "23px", marginTop: "8px" }}>Estimated Budget Breakdown</h3>

                  <div style={{ marginTop: "18px" }}>
                    {aiBudgetBreakdown.map((item, index) => (
                      <div key={`${item.category}-${index}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "15px", padding: "13px 0", borderBottom: "1px solid var(--border-color)" }}>
                        <div>
                          <strong style={{ color: "var(--brand)", fontSize: "14px" }}>{item.category}</strong>
                          {item.notes && <p style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "4px" }}>{item.notes}</p>}
                        </div>
                        <strong style={{ color: "var(--brand)", whiteSpace: "nowrap" }}>{formatCurrency(item.amount)}</strong>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "18px", padding: "16px", background: "var(--soft-bg)", borderRadius: "12px" }}>
                    <strong style={{ color: "var(--brand)" }}>Estimated Total</strong>
                    <strong style={{ color: "var(--brand)", fontSize: "18px" }}>{formatCurrency(aiEstimatedTotal)}</strong>
                  </div>
                </div>
              )}

              {aiTravelTips.length > 0 && (
                <div style={resultCardStyle}>
                  <p className="tagline">BE PREPARED</p>
                  <h3 style={{ ...resultHeadingStyle, fontSize: "23px", marginTop: "8px" }}>Travel Tips</h3>
                  <ul style={{ paddingLeft: "20px", marginTop: "15px", color: "var(--text-secondary)", lineHeight: 1.9, fontSize: "14px" }}>
                    {aiTravelTips.map((tip, index) => <li key={index} style={{ marginBottom: "8px" }}>{tip}</li>)}
                  </ul>
                </div>
              )}

              <div style={{ ...resultCardStyle, borderLeft: "4px solid #c49a62" }}>
                <h3 style={resultHeadingStyle}>Important Travel Information</h3>
                <p style={resultTextStyle}>
                  AI-generated prices are estimates, not live booking prices. They are not confirmed quotes or reservations.
                </p>
                <p style={{ ...resultTextStyle, marginTop: "10px" }}>
                  Before travelling, independently verify attraction opening hours, ticket prices, routes, transport schedules, weather, accessibility and activity safety. Availability and local conditions may change.
                </p>
              </div>

              <button type="button" className="planner-submit" onClick={handleStartNewTrip}>
                Plan Another Trip <span>→</span>
              </button>

              <button
                type="button"
                className="plan-btn"
                style={{ width: "100%", marginTop: "15px", textAlign: "center", background: "var(--glass-bg)", color: "var(--text-primary)", border: "1px solid var(--glass-border)" }}
                onClick={handleBackToSummary}
              >
                ← Back to Summary
              </button>

              <button
                type="button"
                className="planner-submit"
                style={{ marginTop: "15px", background: "#C49A62", color: "var(--on-gold)" }}
                onClick={() => navigate("bookings")}
              >
                Explore Booking Options <span>→</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* ABOUT LOKHVIHAR PAGE */}
      {activePage === "about" && (
        <section className="legal-page">
          <div className="legal-hero">
            <p className="booking-eyebrow">GET TO KNOW US</p>
            <h1>About LOKHVIHAR</h1>
            <p>Travel smarter. Travel better. Make every journey meaningful.</p>
          </div>

          <div className="legal-content">
            <article className="legal-card legal-intro-card">
              <p className="legal-eyebrow">OUR STORY</p>
              <h2>Every journey begins with a dream.</h2>
              <p>
                LOKHVIHAR is being built as a global travel planning platform to help
                people discover destinations, organise their travel ideas and prepare
                for journeys with greater confidence. Our aim is to bring trip planning
                and travel-service discovery together in one convenient place.
              </p>
            </article>

            <div className="legal-info-grid">
              <article className="legal-card">
                <span className="legal-icon">🧭</span>
                <h3>Our Mission</h3>
                <p>
                  Make travel planning simpler and more accessible by helping travellers
                  explore destinations, shape itineraries and find relevant travel options.
                </p>
              </article>
              <article className="legal-card">
                <span className="legal-icon">🌍</span>
                <h3>Our Vision</h3>
                <p>
                  Build a travel companion for journeys across countries and cultures,
                  with support for different destinations, languages and currencies as
                  the platform grows.
                </p>
              </article>
              <article className="legal-card">
                <span className="legal-icon">✨</span>
                <h3>AI-Assisted Planning</h3>
                <p>
                  LOKHVIHAR uses AI-assisted features to help create trip ideas and
                  itineraries from the details travellers provide. Suggestions are
                  starting points and should be independently checked before travel.
                </p>
              </article>
            </div>

            <article className="legal-card">
              <p className="legal-eyebrow">WHAT YOU CAN EXPLORE</p>
              <h2>One place to plan your next journey</h2>
              <ul className="legal-list">
                <li>Explore destinations and create AI-assisted trip plans.</li>
                <li>Review your trip details in the My Trips area.</li>
                <li>Discover travel booking categories such as flights, stays, transport,
                  cruises and experiences.</li>
                <li>As the platform develops, access domestic and international holiday
                  packages, including ready-made and AI-customised package ideas.</li>
              </ul>
              <p className="legal-note">
                LOKHVIHAR is under development. Some booking categories and features may
                currently be demonstrations or search-preparation tools only. Live
                inventory, prices, availability, payments and confirmed reservations
                require supported travel-partner integrations and will be identified
                when available.
              </p>
            </article>
          </div>
        </section>
      )}

      {/* TERMS AND CONDITIONS PAGE */}
      {activePage === "terms" && (
        <section className="legal-page">
          <div className="legal-hero">
            <p className="booking-eyebrow">PLEASE READ CAREFULLY</p>
            <h1>Terms &amp; Conditions</h1>
            <p>These terms explain the current use of the LOKHVIHAR platform.</p>
          </div>
          <div className="legal-content legal-document">
            <p className="legal-updated">Last updated: 29 November 2026</p>
            <article className="legal-card">
              <h2>1. About these terms</h2>
              <p>
                These Terms &amp; Conditions apply when you access or use LOKHVIHAR
                ("LOKHVIHAR", "we", "us" or "our"). By using the platform, you agree
                to these terms. If you do not agree, please do not use the platform.
              </p>

              <h2>2. What LOKHVIHAR currently provides</h2>
              <p>
                LOKHVIHAR is a travel-planning and travel-service discovery platform in
                development. Features may include AI-assisted itinerary suggestions,
                trip organisation and forms that prepare travel-search details. Feature
                availability may change as development continues.
              </p>
              <p>
                Unless a specific booking flow clearly states otherwise, submitting
                details on LOKHVIHAR does not make a reservation, issue a ticket, confirm
                a hotel or activity, or take a payment. The current booking-search
                interface may only prepare and display the details you entered.
              </p>

              <h2>3. AI-generated information</h2>
              <p>
                Itineraries, destination information, budgets, activity ideas and other
                AI-generated content are provided for general planning and informational
                purposes. They may be incomplete, inaccurate, outdated or unsuitable for
                your circumstances. You must independently verify important details
                before making travel decisions.
              </p>

              <h2>4. Third-party travel providers</h2>
              <p>
                LOKHVIHAR may display or link to independent airlines, hotels, transport
                operators, cruise companies, activity providers and other travel services.
                Those providers operate their own services and set their own prices,
                availability, booking requirements, cancellation rules and refund terms.
                A booking made with a provider is governed by that provider's terms.
              </p>
              <p>
                LOKHVIHAR is not responsible for a third-party provider's acts, omissions,
                service quality, schedule changes, cancellations, refunds or disputes.
                Please review the provider's terms and details before paying or confirming
                any booking.
              </p>

              <h2>5. Your responsibilities</h2>
              <ul className="legal-list">
                <li>Provide accurate and current information when using the platform.</li>
                <li>Use LOKHVIHAR lawfully and do not interfere with its operation or security.</li>
                <li>Check passport, visa, entry, health, safety and other travel requirements
                  with the relevant official authorities.</li>
                <li>Confirm all prices, schedules, availability and booking conditions with
                  the relevant provider before purchase.</li>
                <li>Do not submit payment-card details, passwords or sensitive identity
                  documents into general trip-planning fields.</li>
              </ul>

              <h2>6. Prices, payments and commissions</h2>
              <p>
                Any estimates or budget suggestions are illustrative unless expressly
                identified as live provider prices. LOKHVIHAR does not currently represent
                that it processes travel payments or confirms bookings through the
                planning interface. If partner or affiliate links are introduced, the
                partner will explain its checkout, payment and applicable charges. Any
                commission relationship will be disclosed where required.
              </p>

              <h2>7. Intellectual property and acceptable use</h2>
              <p>
                LOKHVIHAR's name, branding, design and original platform content are
                protected by applicable intellectual-property laws. You may use the
                platform for personal, lawful travel-planning purposes. You must not
                copy, misuse, reverse engineer or attempt to disrupt the platform except
                where applicable law permits.
              </p>

              <h2>8. Availability and limitation of liability</h2>
              <p>
                LOKHVIHAR is provided on an evolving, development basis. We do not promise
                uninterrupted access or that every feature will always be available or
                error-free. To the extent permitted by applicable law, LOKHVIHAR is not
                liable for indirect or consequential loss arising from reliance on
                planning suggestions, third-party services or temporary platform
                unavailability. Nothing in these terms excludes liability that cannot
                legally be excluded.
              </p>

              <h2>9. Changes to these terms</h2>
              <p>
                We may update these terms as LOKHVIHAR's features, services or legal
                requirements change. The revised version will be published on this page
                with an updated date. Your continued use after an update means you accept
                the revised terms, to the extent permitted by law.
              </p>

              <h2>10. Contact</h2>
              <p>
                For questions about these terms, contact LOKHVIHAR at:
                <strong> [Add official LOKHVIHAR support email before public launch]</strong>.
              </p>
              <p className="legal-note">
                This is a draft platform policy for the current development version of
                LOKHVIHAR. It should be reviewed by a qualified legal professional and
                updated with the operating entity's legal name, address and final contact
                details before public launch.
              </p>
            </article>
          </div>
        </section>
      )}

      {/* PRIVACY POLICY PAGE */}
      {activePage === "privacy" && (
        <section className="legal-page">
          <div className="legal-hero">
            <p className="booking-eyebrow">YOUR INFORMATION MATTERS</p>
            <h1>Privacy Policy</h1>
            <p>How LOKHVIHAR handles information when you use the platform.</p>
          </div>
          <div className="legal-content legal-document">
            <p className="legal-updated">Last updated: 29 November 2026</p>
            <article className="legal-card">
              <h2>1. Introduction</h2>
              <p>
                This Privacy Policy describes how LOKHVIHAR ("LOKHVIHAR", "we", "us" or
                "our") may collect, use and share information when you access the
                platform. LOKHVIHAR is under development, and this policy describes the
                current trip-planning experience. It will be updated if new account,
                booking, payment or analytics features are introduced.
              </p>

              <h2>2. Information you provide</h2>
              <p>Depending on the features you use, you may enter information such as:</p>
              <ul className="legal-list">
                <li>Starting location and destination.</li>
                <li>Departure and return dates, trip duration and traveller count.</li>
                <li>Budget, preferred language, travel style and trip type.</li>
                <li>Accommodation and transport preferences.</li>
                <li>Travel-search details such as destination, dates, currency and guest count.</li>
              </ul>
              <p>
                Please do not enter payment-card details, account passwords, passport
                numbers, government identity numbers or other sensitive personal
                information into general trip-planning fields.
              </p>

              <h2>3. How information is used</h2>
              <p>Information you provide may be used to:</p>
              <ul className="legal-list">
                <li>Operate the trip planner and respond to your requests.</li>
                <li>Generate AI-assisted itineraries and travel suggestions.</li>
                <li>Display your trip details and prepare booking-search information.</li>
                <li>Maintain, troubleshoot, protect and improve the platform.</li>
                <li>Respond to questions or support requests if you contact us.</li>
              </ul>

              <h2>4. AI processing and service providers</h2>
              <p>
                When you request an AI-generated trip plan, the trip details you submit
                are sent from the LOKHVIHAR frontend to its backend service for processing.
                The backend may send relevant prompt information to Google's Gemini AI
                service to generate a response. The platform is also hosted using
                third-party infrastructure providers. Those providers may process
                technical information needed to operate, secure and deliver the service.
              </p>
              <p>
                These providers process information under their own terms and privacy
                practices. Their handling, retention and processing locations may differ.
                Please review the applicable provider policies for further details.
              </p>

              <h2>5. Sharing of information</h2>
              <p>
                We do not offer your trip details for sale. Information may be shared with
                service providers that help operate LOKHVIHAR, where needed to provide a
                feature, comply with law, protect users or protect the platform. If future
                booking or affiliate integrations require sharing information with a
                travel provider, the relevant flow should explain what is shared and why
                before you proceed.
              </p>

              <h2>6. Storage and retention</h2>
              <p>
                The current website experience does not provide a full user-account
                dashboard or a user-facing data-deletion control. Information may be
                temporarily held in your browser while you use the app and may also be
                processed or logged by infrastructure and AI service providers as part of
                delivering the service. Actual retention periods depend on the relevant
                systems and provider settings. We will publish more specific retention
                details as the production data systems are finalised.
              </p>

              <h2>7. Security</h2>
              <p>
                We take reasonable steps appropriate to the development stage of the
                platform to protect information. No internet transmission or storage
                system can be guaranteed to be completely secure. Please avoid submitting
                sensitive information through the current planning forms.
              </p>

              <h2>8. Your choices and requests</h2>
              <p>
                You can choose what information to enter into the planner and stop using
                the platform at any time. For questions or requests concerning personal
                information, contact us using the support contact below. We may need to
                verify your request and will respond in accordance with applicable law.
              </p>

              <h2>9. Children</h2>
              <p>
                LOKHVIHAR is not designed to knowingly collect personal information directly
                from children without appropriate authorisation. If you believe a child
                has provided personal information, contact us so the matter can be reviewed.
              </p>

              <h2>10. Changes to this policy</h2>
              <p>
                We may revise this policy when the platform or applicable requirements
                change. The latest version and its update date will be shown on this page.
              </p>

              <h2>11. Contact us</h2>
              <p>
                For privacy questions or requests, contact LOKHVIHAR at:
                <strong> [Add official LOKHVIHAR privacy/support email before public launch]</strong>.
              </p>
              <p className="legal-note">
                This is a draft privacy notice based on the current development flow. Before
                public launch, confirm the legal entity, data flows, hosting and AI provider
                terms, retention settings, user-rights process and applicable legal
                requirements with a qualified privacy/legal professional.
              </p>
            </article>
          </div>
        </section>
      )}

      {/* MY TRIPS PAGE */}
      {activePage === "mytrips" && (
        <section className="booking-page">
          <div className="booking-hero">
            <p className="booking-eyebrow">YOUR TRAVEL SPACE</p>
            <h1>My Trips</h1>
            <p>Keep track of your travel plans and explore your next adventure.</p>
          </div>

          <div className="booking-content">
            {showResults ? (
              <div className="booking-detail-card">
                <p className="booking-eyebrow">YOUR AI TRIP PLAN</p>
                <h3>{fromLocation} → {destination}</h3>
                <p>{formatDate(startDate)} – {formatDate(endDate)}</p>

                <div className="booking-detail-grid">
                  <div><span>Duration</span><strong>{tripDuration} Days</strong></div>
                  <div><span>Travellers</span><strong>{totalTravellers}</strong></div>
                  <div><span>Budget</span><strong>{formatCurrency(budget)}</strong></div>
                  <div><span>Travel Style</span><strong>{travelStyle}</strong></div>
                  <div><span>Accommodation</span><strong>{stayPreference}</strong></div>
                  <div><span>Transport</span><strong>{transportPreference}</strong></div>
                </div>

                <button className="booking-search-button" onClick={() => navigate("planner")}>
                  View My Full Itinerary
                </button>

                <button className="booking-back" style={{ marginTop: "15px" }} onClick={handleStartNewTrip}>
                  Plan Another Trip
                </button>
              </div>
            ) : (
              <div className="booking-confirmation">
                <span>🧳</span>
                <h3>No Trips Yet</h3>
                <p>Your generated travel plans will appear here. Start planning your first adventure with LOKHVIHAR.</p>
                <button className="booking-search-button" onClick={openPlanner}>
                  Create Your First Trip
                </button>
              </div>
            )}
          </div>

          <div className="booking-footer">
            <p>LOKHVIHAR</p>
            <span>Every journey begins with a dream.</span>
          </div>
        </section>
      )}

      {/* GLOBAL BOOKINGS PAGE */}
      {activePage === "bookings" && (
        <section className="booking-page">
          {!currentCategory ? (
            <>
              <div className="booking-hero">
                <p className="booking-eyebrow">YOUR WORLD. YOUR JOURNEY.</p>
                <h1>Explore & Book</h1>
                <p>
                  Discover travel services around the world.
                  From flights and hotels to cruises and experiences.
                </p>
              </div>

              <div className="booking-content">
                <div className="booking-section-heading">
                  <p className="booking-eyebrow">TRAVEL YOUR WAY</p>
                  <h2>What would you like to book?</h2>
                  <p>Choose a category to explore booking options for your next journey.</p>
                </div>

                <div className="booking-category-grid">
                  {BOOKING_CATEGORIES.map((category) => (
                    <button
                      type="button"
                      className="booking-category-card"
                      key={category.id}
                      onClick={() => openBookingCategory(category)}
                    >
                      <img src={category.image} alt={category.name} loading="lazy" />
                      <div className="booking-category-info">
                        <span className="booking-category-icon">{category.icon}</span>
                        <h3>{category.name}</h3>
                        <p>{category.description}</p>
                        <span className="booking-card-link">Explore options →</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="booking-hero">
                <p className="booking-eyebrow">LOKHVIHAR GLOBAL BOOKINGS</p>
                <h1>{currentCategory.icon} {currentCategory.name}</h1>
                <p>{currentCategory.description}</p>
              </div>

              <div className="booking-content booking-workspace">
                <button
                  className="booking-back"
                  onClick={() => {
                    setSelectedCategory(null);
                    setBookingSearchSubmitted(false);
                  }}
                >
                  ← All Booking Categories
                </button>

                <form className="booking-search-card" onSubmit={handleBookingSearch}>
                  <p className="booking-eyebrow">PLAN YOUR BOOKING</p>
                  <h3>Search {currentCategory.name}</h3>

                  <div className="booking-form-grid">
                    <div className="booking-field">
                      <label htmlFor="booking-from">From / Starting Location</label>
                      <input
                        id="booking-from"
                        type="text"
                        placeholder="Enter city or location"
                        value={bookingFrom}
                        onChange={(e) => setBookingFrom(e.target.value)}
                      />
                    </div>

                    <div className="booking-field">
                      <label htmlFor="booking-to">Destination</label>
                      <input
                        id="booking-to"
                        type="text"
                        placeholder="Enter destination anywhere in the world"
                        value={bookingTo}
                        onChange={(e) => setBookingTo(e.target.value)}
                        required
                      />
                    </div>

                    <div className="booking-field">
                      <label htmlFor="booking-departure">Departure Date</label>
                      <input
                        id="booking-departure"
                        type="date"
                        min={today}
                        value={bookingStartDate}
                        onChange={(e) => setBookingStartDate(e.target.value)}
                        required={currentCategory.id !== "restaurants"}
                      />
                    </div>

                    <div className="booking-field">
                      <label htmlFor="booking-return">Return Date</label>
                      <input
                        id="booking-return"
                        type="date"
                        min={bookingStartDate || today}
                        value={bookingEndDate}
                        onChange={(e) => setBookingEndDate(e.target.value)}
                      />
                    </div>

                    <div className="booking-field">
                      <label htmlFor="booking-travellers">Travellers / Guests</label>
                      <select
                        id="booking-travellers"
                        value={bookingTravellers}
                        onChange={(e) => setBookingTravellers(e.target.value)}
                      >
                        {Array.from({ length: 20 }, (_, i) => (
                          <option key={i + 1} value={String(i + 1)}>
                            {i + 1} {i === 0 ? "Person" : "People"}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="booking-field">
                      <label htmlFor="booking-currency">Preferred Currency</label>
                      <select
                        id="booking-currency"
                        value={bookingCurrency}
                        onChange={(e) => setBookingCurrency(e.target.value)}
                      >
                        {CURRENCIES.map((currency) => (
                          <option key={currency} value={currency}>{currency}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button className="booking-search-button" type="submit">
                    Search {currentCategory.name} →
                  </button>
                </form>

                {bookingSearchSubmitted && (
                  <div className="booking-results">
                    <div className="booking-results-heading">
                      <div>
                        <h3>Your Search</h3>
                        <p>{currentCategory.name} · {bookingTo}</p>
                      </div>
                      <span className="demo-label">SEARCH REQUEST READY</span>
                    </div>

                    <div className="booking-detail-card">
                      <h3>Search details</h3>
                      <div className="booking-detail-grid">
                        <div>
                          <span>Starting Location</span>
                          <strong>{bookingFrom || "Not specified"}</strong>
                        </div>
                        <div>
                          <span>Destination</span>
                          <strong>{bookingTo}</strong>
                        </div>
                        <div>
                          <span>Departure</span>
                          <strong>{formatDate(bookingStartDate) || "Not specified"}</strong>
                        </div>
                        <div>
                          <span>Return</span>
                          <strong>{formatDate(bookingEndDate) || "One-way / Not specified"}</strong>
                        </div>
                        <div>
                          <span>Travellers / Guests</span>
                          <strong>{bookingTravellers}</strong>
                        </div>
                        <div>
                          <span>Currency</span>
                          <strong>{bookingCurrency}</strong>
                        </div>
                      </div>

                      <div className="booking-demo-notice">
                        Your search details are ready. Live listings, availability,
                        prices and reservations will appear here after LOKHVIHAR is
                        connected to the relevant booking partners. No booking has
                        been made and no payment has been taken.
                      </div>

                      <button
                        className="booking-back"
                        onClick={() => setBookingSearchSubmitted(false)}
                      >
                        ← Edit Search
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          <div className="booking-footer">
            <p>LOKHVIHAR</p>
            <span>Explore the world. Plan your journey. Travel better.</span>
          </div>
        </section>
      )}

      {["home", "planner", "about", "terms", "privacy"].includes(activePage) && (
        <footer className="site-footer">
          <div className="site-footer-brand">
            <strong>LOKHVIHAR</strong>
            <span>Explore the world. Plan your journey. Travel better.</span>
          </div>
          <div className="site-footer-links" aria-label="Legal and information links">
            <button type="button" onClick={() => navigate("about")}>About LOKHVIHAR</button>
            <button type="button" onClick={() => navigate("terms")}>Terms &amp; Conditions</button>
            <button type="button" onClick={() => navigate("privacy")}>Privacy Policy</button>
          </div>
          <p className="site-footer-copy">© {new Date().getFullYear()} LOKHVIHAR. All rights reserved.</p>
        </footer>
      )}
    </div>
  );
}

export default App;