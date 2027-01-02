import { useEffect, useRef, useState } from "react";
import "./App.css";
import { getBookingPortals, getResolvedCodes } from "./data/bookingPortals";
import { CITY_SUGGESTIONS, resolveAirportCode, resolveRailwayCode } from "./data/locationCodes";
import { TRIP_TEMPLATES, resolveTemplateDates } from "./data/tripTemplates";
import ChatWidget from "./components/ChatWidget";
import WeatherWidget from "./components/WeatherWidget";
import TripTools from "./components/TripTools";
import TripMap from "./components/TripMap";
import MapsPage from "./components/MapsPage";
import ToolsHubPage from "./components/ToolsHubPage";
import QuickAppsPage from "./components/QuickAppsPage";
import InstallAppBanner from "./components/InstallAppBanner";
import AdminPanelPage from "./components/AdminPanelPage";
import { recordUserLogin } from "./utils/cloudAdmin";
import PlaceImage from "./components/PlaceImage";
import PricingPage from "./components/PricingPage";
import {
  FREE_TRIAL_LIMIT,
  getFreeUsageCount,
  getRemainingFreeUses,
  incrementFreeUsage,
  isOwnerEmail,
} from "./data/plans";
import AuthPage from "./components/AuthPage";
import ProfilePage from "./components/ProfilePage";
import {
  ensureSessionToken,
  getCurrentSession,
  signOutUser,
  updateProfileName,
} from "./utils/auth";
import {
  OWNER_ACTIVE_SESSIONS_KEY,
  claimOwnerSession,
  isLocalOwnerSessionActive,
  releaseOwnerSession,
  verifyOwnerSession,
} from "./utils/ownerSession";
import { trackEvent, trackPageView } from "./utils/analytics";
import { postAiApi, warmUpBackend } from "./utils/api";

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
  {
    id: "essentials",
    name: "eSIM & Essentials",
    icon: "📶",
    description: "Travel eSIMs, luggage storage and flight-delay claims.",
    image: "https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=900&q=85",
  },
];

const TRAVEL_STYLE_OPTIONS = [
  { value: "Relaxing", icon: "🌿" },
  { value: "Adventure", icon: "⛰️" },
  { value: "Sightseeing", icon: "📸" },
  { value: "Spiritual", icon: "🛕" },
  { value: "Nature & Wildlife", icon: "🦜" },
  { value: "Food & Culture", icon: "🍽️" },
  { value: "Beaches & Coast", icon: "🏖️" },
  { value: "Shopping", icon: "🛍️" },
];

const parseTravelStyles = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const CURRENCIES = [
  "INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD",
  "SGD", "JPY", "CHF", "THB", "MYR",
];

const BOOKING_FORM_CONFIG = {
  flights: {
    showFrom: true,
    fromLabel: "From (Airport / City)",
    fromPlaceholder: "e.g. Hyderabad, Vizag, HYD, DEL",
    toLabel: "To (Airport / City)",
    toPlaceholder: "e.g. Goa, Dubai, GOI, DXB",
    dateLabel: "Departure Date",
    returnLabel: "Return Date (Optional)",
    showReturn: true,
    travellersLabel: "Travellers",
  },
  hotels: {
    showFrom: false,
    toLabel: "City, Hotel or Destination",
    toPlaceholder: "e.g. Goa, Jaipur, Dubai",
    dateLabel: "Check-in Date",
    returnLabel: "Check-out Date",
    showReturn: true,
    travellersLabel: "Guests",
  },
  trains: {
    showFrom: true,
    fromLabel: "From Station / City",
    fromPlaceholder: "e.g. Hyderabad, Secunderabad, SC",
    toLabel: "To Station / City",
    toPlaceholder: "e.g. Goa, Tirupati, MAO, TPTY",
    dateLabel: "Journey Date",
    returnLabel: "Return Date (Optional)",
    showReturn: true,
    travellersLabel: "Passengers",
  },
  buses: {
    showFrom: true,
    fromLabel: "From City",
    fromPlaceholder: "e.g. Hyderabad, Vijayawada",
    toLabel: "To City",
    toPlaceholder: "e.g. Goa, Bengaluru, Tirupati",
    dateLabel: "Journey Date",
    returnLabel: "Return Date (Optional)",
    showReturn: true,
    travellersLabel: "Passengers",
  },
  cruises: {
    showFrom: true,
    fromLabel: "Departure Port / City",
    fromPlaceholder: "e.g. Mumbai, Singapore",
    toLabel: "Cruise Destination",
    toPlaceholder: "e.g. Goa, Lakshadweep, Europe",
    dateLabel: "Departure Date",
    returnLabel: "Return Date (Optional)",
    showReturn: true,
    travellersLabel: "Guests",
  },
  ferries: {
    showFrom: true,
    fromLabel: "Departure Port / Island",
    fromPlaceholder: "e.g. Port Blair, Athens",
    toLabel: "Arrival Port / Island",
    toPlaceholder: "e.g. Havelock, Santorini",
    dateLabel: "Journey Date",
    returnLabel: "Return Date (Optional)",
    showReturn: true,
    travellersLabel: "Passengers",
  },
  cabs: {
    showFrom: true,
    fromLabel: "Pickup Location / City",
    fromPlaceholder: "e.g. Hyderabad, Airport",
    toLabel: "Drop-off Location / City",
    toPlaceholder: "e.g. Goa, Warangal, Hotel",
    dateLabel: "Pickup Date",
    returnLabel: "Return Date (Optional)",
    showReturn: true,
    travellersLabel: "Passengers",
  },
  cars: {
    showFrom: false,
    toLabel: "Pickup City / Location",
    toPlaceholder: "e.g. Goa, Hyderabad, Dubai",
    dateLabel: "Pickup Date",
    returnLabel: "Drop-off Date",
    showReturn: true,
    travellersLabel: "Passengers",
  },
  bikes: {
    showFrom: false,
    toLabel: "Rental City / Location",
    toPlaceholder: "e.g. Goa, Manali, Leh, Rishikesh",
    dateLabel: "Pickup Date",
    returnLabel: "Return Date",
    showReturn: true,
    travellersLabel: "Riders / People",
  },
  activities: {
    showFrom: false,
    toLabel: "City, Attraction or Destination",
    toPlaceholder: "e.g. Goa, Jaipur, Dubai",
    dateLabel: "Activity Date",
    returnLabel: "End Date (Optional)",
    showReturn: true,
    travellersLabel: "Travellers",
  },
  restaurants: {
    showFrom: false,
    toLabel: "City or Restaurant Name",
    toPlaceholder: "e.g. Hyderabad, Goa, Mumbai",
    dateLabel: "Reservation Date",
    showReturn: false,
    travellersLabel: "Guests",
  },
  guides: {
    showFrom: false,
    toLabel: "Tour City / Destination",
    toPlaceholder: "e.g. Jaipur, Varanasi, Rome",
    dateLabel: "Tour Date",
    returnLabel: "End Date (Optional)",
    showReturn: true,
    travellersLabel: "Travellers",
  },
  packages: {
    showFrom: true,
    fromLabel: "Starting City",
    fromPlaceholder: "e.g. Hyderabad, Delhi",
    toLabel: "Holiday Destination",
    toPlaceholder: "e.g. Goa, Kerala, Dubai, Bali",
    dateLabel: "Departure Date",
    returnLabel: "Return Date (Optional)",
    showReturn: true,
    travellersLabel: "Travellers",
  },
  essentials: {
    showFrom: false,
    toLabel: "Destination Country / City",
    toPlaceholder: "e.g. Dubai, Thailand, Europe, Singapore",
    dateLabel: "Travel Date",
    showReturn: false,
    travellersLabel: "Travellers",
  },
};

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
        <div className="date-calendar-popup" role="dialog" aria-label="Choose date">
          <div className="date-calendar-head">
            <button
              type="button"
              className="date-calendar-nav"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              ‹
            </button>
            <strong className="date-calendar-title">
              {visibleMonth.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </strong>
            <button
              type="button"
              className="date-calendar-nav"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          <div className="date-calendar-weekdays">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="date-calendar-grid">
            {calendarDays.map((date, index) => {
              if (!date) return <span key={`empty-${index}`} />;

              const dateString = getLocalDateString(date);
              const isSelected = dateString === selectedValue;
              const isToday = dateString === today;
              const isInRange =
                Boolean(startDate && endDate) &&
                dateString > startDate &&
                dateString < endDate;
              const isDisabled =
                calendarType === "departure"
                  ? dateString < today
                  : !startDate || dateString < startDate;

              const dayClasses = [
                "date-calendar-day",
                isSelected ? "selected" : "",
                isToday ? "today" : "",
                isInRange ? "in-range" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  type="button"
                  key={dateString}
                  className={dayClasses}
                  disabled={isDisabled}
                  onClick={() => selectDate(date)}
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

const VALID_PAGES = new Set([
  "home",
  "planner",
  "maps",
  "tools",
  "quick",
  "admin",
  "mytrips",
  "bookings",
  "pricing",
  "about",
  "terms",
  "privacy",
  "refund",
  "delivery",
  "auth",
  "profile",
]);

const readPageFromHash = (hasUser) => {
  if (typeof window === "undefined") return "home";
  const raw = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
  if (!raw || !VALID_PAGES.has(raw)) return "home";
  if (raw === "profile" && !hasUser) return "auth";
  return raw;
};

function App() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentSession());
  const [activePage, setActivePage] = useState(() =>
    readPageFromHash(Boolean(getCurrentSession()))
  );
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const currentUserEmail = currentUser?.email || "";
  const isOwner = isOwnerEmail(currentUserEmail);
  const [freeUsesCount, setFreeUsesCount] = useState(() =>
    getFreeUsageCount(getCurrentSession()?.email || "")
  );
  const remainingFreeTrips = getRemainingFreeUses(freeUsesCount, currentUserEmail);

  useEffect(() => {
    setFreeUsesCount(getFreeUsageCount(currentUserEmail));
  }, [currentUserEmail]);

  const forceLogoutForAnotherDevice = () => {
    signOutUser();
    setCurrentUser(null);
    setAccountMenuOpen(false);
    setActivePage("auth");
    showToast(
      "Ee owner account inkoka chota (device/tab) login ayyindhi. Security kosam ikkada logout chesamu.",
      "warning"
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Single-active-session enforcement for owner accounts
  useEffect(() => {
    if (!currentUser || !isOwner) return undefined;

    let sessionUser = currentUser;
    if (!sessionUser.sessionToken) {
      sessionUser = ensureSessionToken(sessionUser);
      setCurrentUser(sessionUser);
      claimOwnerSession(sessionUser.email, sessionUser.sessionToken);
      return undefined;
    }

    const activeToken = sessionUser.sessionToken;
    const activeEmail = sessionUser.email;
    let cancelled = false;

    const checkSession = async () => {
      if (cancelled) return;
      const status = await verifyOwnerSession(activeEmail, activeToken);
      if (!cancelled && status && status.active === false) {
        forceLogoutForAnotherDevice();
      }
    };

    const handleStorage = (event) => {
      if (event.key === OWNER_ACTIVE_SESSIONS_KEY) {
        if (!isLocalOwnerSessionActive(activeEmail, activeToken)) {
          forceLogoutForAnotherDevice();
        }
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        checkSession();
      }
    };

    checkSession();
    const intervalId = setInterval(checkSession, 15000);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [currentUser?.email, currentUser?.sessionToken, isOwner]);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const accountMenuRef = useRef(null);

  const showToast = (message, type = "warning") => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3600);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Warm up same-origin Vercel API (and only wake Render if needed)
  useEffect(() => {
    warmUpBackend();
  }, []);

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
    document.body.style.background = theme === "dark" ? "#0b0c10" : "#f8f6f0";
  }, [theme]);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [bookingFrom, setBookingFrom] = useState("");
  const [bookingTo, setBookingTo] = useState("");
  const [bookingStartDate, setBookingStartDate] = useState("");
  const [bookingEndDate, setBookingEndDate] = useState("");
  const [bookingTravellers, setBookingTravellers] = useState("1");
  const [bookingCurrency, setBookingCurrency] = useState("INR");
  const [bookingSearchSubmitted, setBookingSearchSubmitted] = useState(false);
  const [portalRegionFilter, setPortalRegionFilter] = useState("all");
  const [searchCopied, setSearchCopied] = useState(false);
  const [itineraryCopied, setItineraryCopied] = useState(false);
  const [savedTrips, setSavedTrips] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("lokhvihar-saved-trips") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("lokhvihar-saved-trips", JSON.stringify(savedTrips));
    } catch {
      /* storage unavailable, ignore */
    }
  }, [savedTrips]);

  const [fromLocation, setFromLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("");
  const [language, setLanguage] = useState("English");

  const [activeCalendar, setActiveCalendar] = useState("");
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());

  useEffect(() => {
    const desiredHash = activePage === "home" ? "" : `#${activePage}`;
    if (window.location.hash !== desiredHash) {
      window.location.hash = desiredHash;
    }
    trackPageView(activePage);
  }, [activePage]);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(readPageFromHash(Boolean(currentUser)));
      setSelectedCategory(null);
      setBookingSearchSubmitted(false);
      setAccountMenuOpen(false);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [currentUser]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        setActiveCalendar("");
      }
    };
    const handleClickOutside = (event) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleEscape);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const [step, setStep] = useState(1);
  const [showResults, setShowResults] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingStatus, setGeneratingStatus] = useState("");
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
  const [travelStyles, setTravelStyles] = useState([]);
  const travelStyle = travelStyles.join(", ");

  const toggleTravelStyle = (value) => {
    setTravelStyles((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  };

  const [stayPreference, setStayPreference] = useState("");
  const [transportPreference, setTransportPreference] = useState("");

  const [today] = useState(() => getLocalDateString(new Date()));
  const [currentYear] = useState(() => new Date().getFullYear());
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
    setAccountMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAuthSuccess = (user) => {
    const sessionUser = ensureSessionToken(user);
    if (isOwnerEmail(sessionUser?.email)) {
      claimOwnerSession(sessionUser.email, sessionUser.sessionToken);
    }
    setCurrentUser(sessionUser);
    recordUserLogin({
      email: sessionUser.email,
      name: sessionUser.name,
      provider: sessionUser.provider || "email",
    });
    setAccountMenuOpen(false);
    setActivePage("profile");
    showToast(`Welcome, ${sessionUser.name.split(" ")[0]}!`, "success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSignOut = () => {
    if (currentUser && isOwnerEmail(currentUser.email) && currentUser.sessionToken) {
      releaseOwnerSession(currentUser.email, currentUser.sessionToken);
    }
    signOutUser();
    setCurrentUser(null);
    setAccountMenuOpen(false);
    setActivePage("home");
    showToast("Signed out safely.", "success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateUserName = (newName) => {
    if (!currentUser) return;
    const updated = updateProfileName(currentUser.id, newName);
    if (updated) setCurrentUser(updated);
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
    setPortalRegionFilter("all");
    setSearchCopied(false);
    setBookingFrom(fromLocation);
    setBookingTo(destination);
    setBookingStartDate(startDate);
    setBookingEndDate(endDate);
    setBookingTravellers(String(totalTravellers || "1"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openBookingFromTrip = (categoryId) => {
    const category = BOOKING_CATEGORIES.find((item) => item.id === categoryId);
    if (!category) return;
    setActivePage("bookings");
    setSelectedCategory(category);
    setPortalRegionFilter("all");
    setSearchCopied(false);
    setBookingFrom(fromLocation);
    setBookingTo(destination);
    setBookingStartDate(startDate);
    setBookingEndDate(endDate);
    setBookingTravellers(String(totalTravellers || "1"));
    setBookingSearchSubmitted(Boolean(destination.trim() && (categoryId === "restaurants" || startDate)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const applyTripTemplate = (template) => {
    trackEvent("template_selected", {
      template_id: template.id,
      destination: template.destination,
    });
    const { startDate: tplStart, endDate: tplEnd } = resolveTemplateDates(template);
    setFromLocation(template.fromLocation);
    setDestination(template.destination);
    setStartDate(tplStart);
    setEndDate(tplEnd);
    setBudget(template.budget);
    setTravellers(template.travellers);
    setExactTravellers("");
    setTripType(template.tripType);
    setTravelStyles(parseTravelStyles(template.travelStyle));
    setStayPreference(template.stayPreference);
    setTransportPreference(template.transportPreference);
    setActiveCalendar("");
    setStep(4);
    scrollToPlanner();
  };

  const openSavedTrip = (trip) => {
    setFromLocation(trip.fromLocation || "");
    setDestination(trip.destination || "");
    setStartDate(trip.startDate || "");
    setEndDate(trip.endDate || "");
    setBudget(String(trip.budget || ""));
    const countNum = Number(trip.travellers) || 1;
    if (countNum > 10) {
      setTravellers("10+");
      setExactTravellers(String(countNum));
    } else {
      setTravellers(String(countNum));
      setExactTravellers("");
    }
    setTripType(trip.tripType || "");
    setTravelStyles(parseTravelStyles(trip.travelStyle));
    setStayPreference(trip.stayPreference || "");
    setTransportPreference(trip.transportPreference || "");
    setLanguage(trip.language || "English");
    setAiOverview(trip.aiOverview || "");
    setAiDays(Array.isArray(trip.aiDays) ? trip.aiDays : []);
    setAiItinerary(trip.aiItinerary || "");
    setAiBudgetBreakdown(Array.isArray(trip.aiBudgetBreakdown) ? trip.aiBudgetBreakdown : []);
    setAiEstimatedTotal(Number(trip.aiEstimatedTotal) || 0);
    setAiTravelTips(Array.isArray(trip.aiTravelTips) ? trip.aiTravelTips : []);
    setApiError("");
    setShowResults(true);
    setActivePage("planner");
    setTimeout(scrollToPlanner, 0);
  };

  const deleteSavedTrip = (tripId) => {
    setSavedTrips((prev) => prev.filter((item) => item.id !== tripId));
  };

  const buildShareText = () => {
    const lines = [
      `LOKHVIHAR AI Trip Plan: ${fromLocation} → ${destination}`,
      `${formatDate(startDate)} – ${formatDate(endDate)} (${tripDuration} Days · ${totalTravellers} Travellers)`,
      `Budget: ${formatCurrency(Number(budget))} | Style: ${travelStyle}`,
      "",
    ];
    if (aiOverview) lines.push(aiOverview, "");
    aiDays.forEach((day, idx) => {
      lines.push(`Day ${day.day_number || idx + 1}: ${day.title}`);
      (day.stops || []).forEach((stop) => {
        lines.push(`- ${stop.time ? `${stop.time} · ` : ""}${stop.name}`);
      });
      lines.push("");
    });
    if (aiEstimatedTotal > 0) {
      lines.push(`Estimated Total: ${formatCurrency(aiEstimatedTotal)}`);
    }
    lines.push("", "Plan your own AI trip free on LOKHVIHAR: https://prayaan-chi.vercel.app");
    return lines.join("\n").trim();
  };

  const handleCopyItinerary = async () => {
    const text = buildShareText();
    try {
      await navigator.clipboard.writeText(text);
      setItineraryCopied(true);
      showToast("Trip plan copied to clipboard!", "success");
      setTimeout(() => setItineraryCopied(false), 2000);
    } catch {
      showToast("Unable to copy itinerary automatically.", "error");
    }
  };

  const handleShareWhatsApp = () => {
    trackEvent("trip_shared_whatsapp", {
      destination: destination.trim(),
      duration_days: tripDuration,
    });
    const text = buildShareText().slice(0, 3500);
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleCopyBookingSummary = async () => {
    if (!currentCategory) return;
    const summary = [
      `${currentCategory.name} Search`,
      bookingFormConfig?.showFrom && bookingFrom ? `From: ${bookingFrom}` : null,
      `${bookingFormConfig?.toLabel || "To"}: ${bookingTo}`,
      bookingStartDate ? `${bookingFormConfig?.dateLabel || "Date"}: ${formatDate(bookingStartDate)}` : null,
      bookingFormConfig?.showReturn && bookingEndDate ? `${bookingFormConfig.returnLabel.replace(" (Optional)", "")}: ${formatDate(bookingEndDate)}` : null,
      `${bookingFormConfig?.travellersLabel || "Travellers"}: ${bookingTravellers}`,
      `Currency: ${bookingCurrency}`,
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      await navigator.clipboard.writeText(summary);
      setSearchCopied(true);
      showToast("Booking search details copied!", "success");
      setTimeout(() => setSearchCopied(false), 2000);
    } catch {
      showToast(summary, "info");
    }
  };

  const handleBookingSearch = (event) => {
    event.preventDefault();

    if (!selectedCategory) return;

    if (!bookingTo.trim()) {
      showToast("Please enter your destination.");
      return;
    }

    if (selectedCategory.id !== "restaurants" && !bookingStartDate) {
      showToast("Please select your travel date.");
      return;
    }

    if (
      bookingStartDate &&
      bookingEndDate &&
      bookingEndDate < bookingStartDate
    ) {
      showToast("Return date cannot be earlier than departure date.", "error");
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
      showToast("Please enter your starting location (FROM).");
      return;
    }

    if (!destination.trim()) {
      showToast("Please enter your destination (TO).");
      return;
    }

    if (fromLocation.trim().toLowerCase() === destination.trim().toLowerCase()) {
      showToast("FROM and TO locations cannot be the same.", "error");
      return;
    }

    if (!startDate) {
      showToast("Please select your departure date.");
      return;
    }

    if (!endDate) {
      showToast("Please select your return date.");
      return;
    }

    if (endDate < startDate) {
      showToast("Return date cannot be earlier than departure date.", "error");
      return;
    }

    if (!budget || Number(budget) <= 0) {
      showToast("Please enter your total trip budget.");
      return;
    }

    if (!LANGUAGES.includes(language.trim())) {
      showToast("Please select a language from the suggestions.");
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
    if (!tripType || travelStyles.length === 0) {
      showToast("Please select your trip type and at least one travel style.");
      return;
    }

    if (
      travellers === "10+" &&
      (!exactTravellers ||
        !Number.isInteger(Number(exactTravellers)) ||
        Number(exactTravellers) < 11)
    ) {
      showToast("Please enter a valid number of at least 11 travellers.");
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
      showToast("Please select your stay and transport preferences.");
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
    if (isOwner && currentUser?.sessionToken) {
      const status = await verifyOwnerSession(
        currentUserEmail,
        currentUser.sessionToken
      );
      if (status && status.active === false) {
        forceLogoutForAnotherDevice();
        return;
      }
    }

    if (!isOwner && freeUsesCount >= FREE_TRIAL_LIMIT) {
      showToast(
        `You have used all ${FREE_TRIAL_LIMIT} free AI trips. Choose a Pro plan to continue!`,
        "warning"
      );
      navigate("pricing");
      return;
    }

    setIsGenerating(true);
    setGeneratingStatus("LOKHVIHAR AI is preparing your itinerary. Please wait...");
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
      const data = await postAiApi("generate-trip", tripData, {
        timeoutMs: 60000,
        onStatus: (msg) => setGeneratingStatus(msg),
      });

      if (!data || !data.success || (!data.itinerary && !data.days?.length)) {
        throw new Error("AI returned an empty itinerary. Please try again.");
      }

      setAiItinerary(data.itinerary || "");
      const parsedDays = Array.isArray(data.days) ? data.days : [];
      const parsedBudget = Array.isArray(data.budget_breakdown) ? data.budget_breakdown : [];
      const parsedTips = Array.isArray(data.travel_tips) ? data.travel_tips : [];
      const parsedTotal = Number(data.estimated_total) || 0;

      setAiDays(parsedDays);
      setAiOverview(data.overview || "");
      setAiBudgetBreakdown(parsedBudget);
      setAiEstimatedTotal(parsedTotal);
      setAiTravelTips(parsedTips);

      const newSavedTrip = {
        id: `trip-${Date.now()}`,
        createdAt: new Date().toISOString(),
        fromLocation: fromLocation.trim(),
        destination: destination.trim(),
        startDate,
        endDate,
        budget: Number(budget),
        travellers: Number(totalTravellers),
        tripType,
        travelStyle,
        stayPreference,
        transportPreference,
        language,
        aiOverview: data.overview || "",
        aiDays: parsedDays,
        aiItinerary: data.itinerary || "",
        aiBudgetBreakdown: parsedBudget,
        aiEstimatedTotal: parsedTotal,
        aiTravelTips: parsedTips,
      };
      setSavedTrips((prev) => [newSavedTrip, ...prev].slice(0, 20));
      if (!isOwner) {
        setFreeUsesCount(incrementFreeUsage(currentUserEmail));
      }
      trackEvent("trip_generated", {
        from: fromLocation.trim(),
        to: destination.trim(),
        duration_days: tripDuration,
        language,
        travellers: Number(totalTravellers),
      });

      setShowResults(true);
      scrollToPlanner();
    } catch (error) {
      console.error("LOKHVIHAR API Error:", error);
      setApiError(
        error?.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsGenerating(false);
      setGeneratingStatus("");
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
    setTravelStyles([]);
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
  const bookingFormConfig = currentCategory
    ? BOOKING_FORM_CONFIG[currentCategory.id] || {
        showFrom: true,
        fromLabel: "From / Starting Location",
        fromPlaceholder: "Enter city or location",
        toLabel: "Destination",
        toPlaceholder: "Enter destination anywhere in the world",
        dateLabel: "Departure Date",
        returnLabel: "Return Date",
        showReturn: true,
        travellersLabel: "Travellers / Guests",
      }
    : null;
  const bookingSearchDetails = {
    from: bookingFormConfig?.showFrom ? bookingFrom.trim() : "",
    to: bookingTo.trim(),
    startDate: bookingStartDate,
    endDate: bookingFormConfig?.showReturn ? bookingEndDate : "",
    travellers: bookingTravellers,
    currency: bookingCurrency,
  };
  const availablePortals = currentCategory
    ? getBookingPortals(currentCategory.id, bookingSearchDetails)
    : [];
  const resolvedCodeChips = currentCategory
    ? getResolvedCodes(currentCategory.id, bookingSearchDetails)
    : [];
  const prefilledCount = availablePortals.filter((portal) => portal.isPrefilled).length;
  const filteredPortals =
    portalRegionFilter === "all"
      ? availablePortals
      : availablePortals.filter((portal) => portal.region === portalRegionFilter);
  const hasIndiaPortals = availablePortals.some((portal) => portal.region === "India");
  const hasGlobalPortals = availablePortals.some((portal) => portal.region === "Global");

  return (
    <div className="app" data-theme={theme}>
      {/* NAVIGATION */}
      <nav className="navbar">
        <div className="logo-wrap" onClick={() => navigate("home")}>
          <img
            src="/lokhvihar-emblem.svg"
            alt="LOKHVIHAR"
            className="logo-icon"
            width="44"
            height="44"
          />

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
            className={activePage === "maps" ? "active" : ""}
            onClick={() => navigate("maps")}
          >
            Maps
          </button>

          <button
            className={activePage === "pricing" ? "active" : ""}
            onClick={() => navigate("pricing")}
          >
            Pricing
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
            className={`chill-nav-cta ${activePage === "tools" ? "active" : ""}`}
            onClick={() => navigate("tools")}
            aria-label="Open Weekend Chill Hangout Planner"
            title="Weekend Chill — Global Hangouts & Cafes"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
              <line x1="6" y1="2" x2="6" y2="4" />
              <line x1="10" y1="2" x2="10" y2="4" />
              <line x1="14" y1="2" x2="14" y2="4" />
            </svg>
            <span className="chill-nav-label-full">Weekend Chill</span>
            <span className="chill-nav-label-short">Chill</span>
          </button>

          <button
            type="button"
            className={`quick-nav-cta ${activePage === "quick" ? "active" : ""}`}
            onClick={() => navigate("quick")}
            aria-label="Open Quick Apps — Instant Grocery, Food & Dining"
            title="Quick Apps — Zepto, Blinkit, Instamart, Zomato & 199 Countries"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            <span className="quick-nav-label">Quick Apps</span>
          </button>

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

          {currentUser ? (
            <div className="nav-user-wrap" ref={accountMenuRef}>
              <button
                type="button"
                className="nav-user-btn"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-expanded={accountMenuOpen}
              >
                <span className="nav-user-avatar" aria-hidden="true">
                  {(currentUser.name || "U").charAt(0).toUpperCase()}
                </span>
                <span className="nav-user-name">
                  {(currentUser.name || "Account").split(" ")[0]}
                </span>
              </button>

              {accountMenuOpen && (
                <div className="nav-user-menu" role="menu">
                  <div className="nav-user-meta">
                    <strong>{currentUser.name}</strong>
                    <span>{currentUser.email}</span>
                  </div>
                  <button type="button" onClick={() => navigate("profile")}>
                    My Profile
                  </button>
                  <button type="button" onClick={() => navigate("mytrips")}>
                    My Trips ({savedTrips.length})
                  </button>
                  {isOwner && (
                    <button type="button" onClick={() => navigate("admin")}>
                      Admin Panel
                    </button>
                  )}
                  <button
                    type="button"
                    className="signout"
                    onClick={handleSignOut}
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="login-btn" onClick={() => navigate("auth")}>
              Sign In
            </button>
          )}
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
            <div className="planner-progress-shell">
              {/* FIXED PROGRESS BAR */}
              <div className="planner-progress-track">
                {progressSteps.map((item, index) => {
                  const isCompleted = step > item.number;
                  const isActive = step === item.number;
                  const isReached = step >= item.number;

                  return (
                    <div
                      key={item.number}
                      className={`planner-progress-step ${isActive ? "active" : ""} ${
                        isCompleted ? "completed" : ""
                      } ${isReached ? "reached" : ""}`}
                    >
                      {index !== progressSteps.length - 1 && (
                        <div
                          className={`planner-progress-line ${
                            step > item.number ? "filled" : ""
                          }`}
                        />
                      )}

                      <div className="planner-progress-circle">
                        {isCompleted ? "✓" : item.number}
                      </div>

                      <span className="planner-progress-label">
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
                    <label htmlFor="from-location">From</label>
                    <input
                      id="from-location"
                      placeholder="Enter your starting location"
                      value={fromLocation}
                      onChange={(e) => setFromLocation(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="destination">To</label>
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

              <div className="templates-section">
                <div className="templates-heading">
                  <p className="tagline">QUICK START IDEAS</p>
                  <h3>Popular Trip Templates</h3>
                  <p>Tap any destination to auto-fill your trip details in one click.</p>
                </div>

                <div className="templates-grid">
                  {TRIP_TEMPLATES.map((template) => (
                    <button
                      type="button"
                      className="template-card"
                      key={template.id}
                      onClick={() => applyTripTemplate(template)}
                    >
                      <img src={template.image} alt={template.title} loading="lazy" />
                      <div className="template-card-body">
                        <span className="template-tag">{template.tag}</span>
                        <h4>{template.title}</h4>
                        <p>
                          {template.fromLocation} → {template.destination} · ₹
                          {Number(template.budget).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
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
                  <label>
                    What kind of experience do you prefer?{" "}
                    <span className="style-hint">(Select one or more)</span>
                  </label>
                  <div className="style-checkbox-grid" role="group" aria-label="Travel style options">
                    {TRAVEL_STYLE_OPTIONS.map((option) => {
                      const isChecked = travelStyles.includes(option.value);
                      return (
                        <label
                          key={option.value}
                          className={`style-checkbox-card ${isChecked ? "selected" : ""}`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleTravelStyle(option.value)}
                          />
                          <span className="style-checkbox-icon" aria-hidden="true">
                            {option.icon}
                          </span>
                          <span className="style-checkbox-label">{option.value}</span>
                        </label>
                      );
                    })}
                  </div>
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

                <div className="trial-pill-row">
                  <span
                    className={`trial-pill ${
                      isOwner ? "owner" : remainingFreeTrips === 0 ? "exhausted" : ""
                    }`}
                  >
                    {isOwner
                      ? "Owner Access · Unlimited AI trips · Bookings always free"
                      : remainingFreeTrips > 0
                        ? `${remainingFreeTrips} of ${FREE_TRIAL_LIMIT} free AI trips left · Bookings always free`
                        : `Free limit reached (${FREE_TRIAL_LIMIT}/${FREE_TRIAL_LIMIT}) · View Pro Plans`}
                  </span>
                </div>

                <button
                  className="planner-submit"
                  onClick={handleGenerateTrip}
                  disabled={isGenerating}
                  style={{ opacity: isGenerating ? 0.7 : 1, cursor: isGenerating ? "not-allowed" : "pointer" }}
                >
                  {isGenerating
                    ? "Generating Your Trip..."
                    : !isOwner && remainingFreeTrips === 0
                      ? "Upgrade to Pro to Generate"
                      : "Generate My Trip"}
                  {!isGenerating && <span>→</span>}
                </button>

                {isGenerating && (
                  <p className="planner-note">
                    {generatingStatus || "LOKHVIHAR AI is preparing your itinerary. Please wait..."}
                  </p>
                )}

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
            <div className="ai-trip-results" style={{ width: "min(850px, 92%)", margin: "0 auto" }}>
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

              <div className="results-action-bar no-print">
                <button type="button" className="results-action-btn" onClick={handleCopyItinerary}>
                  {itineraryCopied ? "Copied ✓" : "Copy Plan"}
                </button>
                <button type="button" className="results-action-btn whatsapp" onClick={handleShareWhatsApp}>
                  Share on WhatsApp ↗
                </button>
                <button type="button" className="results-action-btn" onClick={handlePrintPdf}>
                  Download PDF
                </button>
              </div>

              <WeatherWidget destination={destination} />

              {aiDays.length > 0 && (
                <TripMap destination={destination} days={aiDays} />
              )}

              <div className="quick-book-strip no-print">
                <div>
                  <p className="tagline">READY TO BOOK?</p>
                  <h3>Book This Trip in One Click</h3>
                  <p>Jump straight to auto-filled booking portals with your dates &amp; travellers.</p>
                </div>
                <div className="quick-book-grid">
                  {[
                    {
                      id: "flights",
                      icon: "✈️",
                      label: "Flights",
                      hint: (() => {
                        const f = resolveAirportCode(fromLocation);
                        const t = resolveAirportCode(destination);
                        return f && t ? `${f.code} → ${t.code}` : "Compare fares";
                      })(),
                    },
                    { id: "hotels", icon: "🏨", label: "Hotels", hint: destination || "Stays" },
                    {
                      id: "trains",
                      icon: "🚆",
                      label: "Trains",
                      hint: (() => {
                        const f = resolveRailwayCode(fromLocation);
                        const t = resolveRailwayCode(destination);
                        return f && t ? `${f} → ${t}` : "Check routes";
                      })(),
                    },
                    { id: "buses", icon: "🚌", label: "Buses", hint: "Intercity" },
                    { id: "activities", icon: "🎟️", label: "Activities", hint: "Tours & tickets" },
                    { id: "restaurants", icon: "🍽️", label: "Dining", hint: "Top spots" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="quick-book-chip"
                      onClick={() => openBookingFromTrip(item.id)}
                    >
                      <span className="quick-book-icon" aria-hidden="true">{item.icon}</span>
                      <span className="quick-book-text">
                        <strong>{item.label}</strong>
                        <small>{item.hint}</small>
                      </span>
                    </button>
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
                                  <PlaceImage
                                    stop={stop}
                                    destination={destination}
                                    language={language}
                                    index={dayIndex + stopIndex}
                                  />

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

                                      <a
                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${stop.name} ${destination}`)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="stop-maps-link no-print"
                                      >
                                        View on Google Maps ↗
                                      </a>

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
                  Real place photos are loaded from Wikipedia &amp; Wikimedia Commons when available, with matching category previews as fallback. Tap &ldquo;Google Maps Photos ↗&rdquo; on any card to view live photos on Google Maps.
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

              <TripTools
                key={`${fromLocation}-${destination}-${startDate}`.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                tripKey={`${fromLocation}-${destination}-${startDate}`.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                travelStyle={travelStyle}
                duration={tripDuration}
                travellersCount={totalTravellers}
              />

              <div style={{ ...resultCardStyle, borderLeft: "4px solid #c49a62" }}>
                <h3 style={resultHeadingStyle}>Important Travel Information</h3>
                <p style={resultTextStyle}>
                  AI-generated prices are estimates, not live booking prices. They are not confirmed quotes or reservations.
                </p>
                <p style={{ ...resultTextStyle, marginTop: "10px" }}>
                  Before travelling, independently verify attraction opening hours, ticket prices, routes, transport schedules, weather, accessibility and activity safety. Availability and local conditions may change.
                </p>
              </div>

              <button
                type="button"
                className="planner-submit"
                style={{
                  marginBottom: "15px",
                  background: "linear-gradient(135deg, #25d366, #1da851)",
                  color: "#052e16",
                  boxShadow: "0 10px 26px rgba(37, 211, 102, 0.28)",
                }}
                onClick={handleShareWhatsApp}
              >
                Share Trip on WhatsApp <span>↗</span>
              </button>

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

      {/* AUTH PAGE (SIGN IN / CREATE ACCOUNT) */}
      {activePage === "auth" && (
        <AuthPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />
      )}

      {/* PROFILE PAGE */}
      {activePage === "profile" && currentUser && (
        <ProfilePage
          user={currentUser}
          savedTripsCount={savedTrips.length}
          freeUsesCount={freeUsesCount}
          onUpdateName={handleUpdateUserName}
          onSignOut={handleSignOut}
          onNavigate={navigate}
          onOpenPlanner={openPlanner}
        />
      )}

      {/* INTERACTIVE MAPS PAGE */}
      {activePage === "maps" && (
        <MapsPage
          defaultFrom={fromLocation}
          defaultTo={destination}
          onToast={showToast}
        />
      )}

      {/* SEPARATE SUPER-APP TOOLS HUB PAGE */}
      {activePage === "tools" && (
        <ToolsHubPage
          onPlanPreset={({ destination: presetDest, startDate: presetStart, endDate: presetEnd }) => {
            if (presetDest) setDestination(presetDest);
            if (presetStart) setStartDate(presetStart);
            if (presetEnd) setEndDate(presetEnd);
            setStep(1);
            setShowResults(false);
            navigate("planner");
            setTimeout(scrollToPlanner, 0);
          }}
          onNavigate={navigate}
          onToast={showToast}
        />
      )}

      {/* SEPARATE QUICK APPS (INSTANT GROCERY, FOOD & DINING) PAGE */}
      {activePage === "quick" && (
        <QuickAppsPage onNavigate={navigate} onToast={showToast} />
      )}

      {/* OWNER-ONLY ADMIN PANEL (#admin) */}
      {activePage === "admin" && (
        <AdminPanelPage
          userEmail={currentUserEmail}
          onNavigate={navigate}
          onToast={showToast}
        />
      )}

      {/* PRICING & SUBSCRIPTIONS PAGE */}
      {activePage === "pricing" && (
        <PricingPage
          freeUsesCount={freeUsesCount}
          userEmail={currentUser?.email || ""}
          onNavigate={navigate}
          onOpenPlanner={openPlanner}
          onToast={showToast}
        />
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
                <li>Create personalised, day-by-day AI trip plans in 49 languages with quick-start trip templates.</li>
                <li>Chat with the multilingual LOKHVIHAR AI Travel Assistant for routes, budget tips and destination ideas.</li>
                <li>Check live 5-day weather forecasts, open every itinerary stop in Google Maps, download clean PDF plans and share via WhatsApp.</li>
                <li>Organise saved plans in My Trips, tick off smart packing checklists and split costs with the group expense splitter.</li>
                <li>Discover 99 trusted booking portals across 14 travel categories — with smart auto-filled links for supported routes and destinations.</li>
              </ul>
              <p className="legal-note">
                LOKHVIHAR is a travel-planning and booking-discovery platform. Final
                ticket prices, availability, payments and reservations are completed
                directly on the official third-party booking portals you select —
                LOKHVIHAR does not process travel payments or issue tickets directly.
                Always verify schedules, entry rules and pricing with the provider
                before travelling.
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
            <p className="legal-updated">Last updated: 30 December 2026</p>
            <article className="legal-card">
              <h2>1. About these terms</h2>
              <p>
                These Terms &amp; Conditions apply when you access or use LOKHVIHAR
                ("LOKHVIHAR", "we", "us" or "our"). By using the platform, you agree
                to these terms. If you do not agree, please do not use the platform.
              </p>

              <h2>2. What LOKHVIHAR currently provides</h2>
              <p>
                LOKHVIHAR is a travel-planning and travel-service discovery platform.
                Features include AI-assisted day-by-day itinerary generation, a
                multilingual AI Travel Assistant chatbot, live weather previews,
                packing checklists, a group expense splitter, saved trip plans,
                printable PDF export, preview user accounts, and links to external
                booking portals across 14 travel categories. Feature availability may
                change as development continues.
              </p>
              <p>
                LOKHVIHAR does not issue tickets, process travel payments, confirm
                reservations, or transfer money between group members. Bookings are
                completed directly on the selected third-party provider's website.
              </p>

              <h2>3. AI-generated content, weather &amp; planning tools</h2>
              <p>
                Itineraries, chatbot replies, destination information, budgets,
                activity ideas and packing checklists are generated for general
                planning purposes only. Weather forecasts are sourced from third-party
                providers (Open-Meteo) and may change rapidly. Group expense split
                calculations are convenience helpers only and do not constitute
                financial records or payment settlement. Always independently verify
                important details before travelling.
              </p>

              <h2>4. Third-party booking portals &amp; affiliate disclosure</h2>
              <p>
                LOKHVIHAR links to independent airlines, hotels, rail and bus
                operators, cruise lines, rental providers, activity platforms,
                restaurants and tour agencies. Where supported, LOKHVIHAR may
                pre-fill search details (such as city names, airport or station
                codes, dates, guest counts and currency) to save you time. Each
                provider sets its own prices, availability, cancellation rules and
                refund terms, and bookings are governed solely by that provider's terms.
              </p>
              <p>
                Some outbound links may include affiliate or partner tracking IDs.
                When enabled, LOKHVIHAR may earn a commission on qualifying bookings
                made through those links at no extra cost to you. LOKHVIHAR is not
                responsible for any third-party provider's acts, omissions, service
                quality, schedule changes, cancellations, refunds or disputes.
              </p>

              <h2>5. User accounts (local preview)</h2>
              <p>
                The current account system stores preview accounts locally inside
                your browser (with passwords protected by salted SHA-256 hashing)
                for convenience features such as your profile and saved trips view.
                Cloud synchronisation and OAuth sign-in (such as Google Sign-In) are
                planned future additions. You are responsible for keeping your device
                and browser secure.
              </p>

              <h2>6. Your responsibilities</h2>
              <ul className="legal-list">
                <li>Provide accurate and current information when using the platform.</li>
                <li>Use LOKHVIHAR lawfully and do not interfere with its operation or security.</li>
                <li>Check passport, visa, entry, health, safety and other travel requirements
                  with the relevant official authorities.</li>
                <li>Confirm all prices, schedules, availability and booking conditions with
                  the relevant provider before purchase.</li>
                <li>Do not submit payment-card details, OTPs, banking passwords or sensitive
                  identity documents into trip-planning or AI chatbot fields.</li>
              </ul>

              <h2>7. Prices, payments and commissions</h2>
              <p>
                Any budgets or estimates displayed in LOKHVIHAR are illustrative
                estimates, not live quotes or confirmed fares. Checkout, payment and
                applicable taxes are handled directly by the external booking portal
                you choose. Where affiliate commissions apply, they do not increase
                the price charged by the partner.
              </p>

              <h2>8. Intellectual property and acceptable use</h2>
              <p>
                LOKHVIHAR's name, branding, design and original platform content are
                protected by applicable intellectual-property laws. You may use the
                platform for personal, lawful travel-planning purposes. You must not
                copy, misuse, reverse engineer or attempt to disrupt the platform except
                where applicable law permits.
              </p>

              <h2>9. Availability and limitation of liability</h2>
              <p>
                LOKHVIHAR is provided on an evolving basis without guarantees of
                uninterrupted or error-free availability. To the extent permitted by
                applicable law, LOKHVIHAR is not liable for indirect or consequential
                loss arising from reliance on planning suggestions, third-party
                booking portals, weather forecasts or temporary unavailability.
                Nothing in these terms excludes liability that cannot legally be excluded.
              </p>

              <h2>10. Governing law</h2>
              <p>
                These terms are governed by the laws of India, without regard to
                conflict-of-law principles. Any disputes shall be subject to the
                jurisdiction of competent courts in{" "}
                <strong>Vijayawada, Andhra Pradesh, India</strong>.
              </p>

              <h2>11. Changes to these terms</h2>
              <p>
                We may update these terms as LOKHVIHAR's features, services or legal
                requirements change. The revised version will be published on this page
                with an updated date. Your continued use after an update means you accept
                the revised terms, to the extent permitted by law.
              </p>

              <h2>12. Contact</h2>
              <p>
                For questions about these terms, contact LOKHVIHAR at:{" "}
                <a href="mailto:support.lokhvihar@gmail.com" style={{ color: "var(--brand)", fontWeight: 700 }}>
                  support.lokhvihar@gmail.com
                </a>.
              </p>
              <p className="legal-note">
                This is a draft platform policy for the current version of LOKHVIHAR.
                It should be reviewed by a qualified legal professional and updated
                with the operating entity's legal name, address, jurisdiction and
                final contact details before public launch.
              </p>
            </article>
          </div>
        </section>
      )}

      {/* REFUND & CANCELLATION POLICY PAGE */}
      {activePage === "refund" && (
        <section className="legal-page">
          <div className="legal-hero">
            <p className="booking-eyebrow">PAYMENTS &amp; CANCELLATIONS</p>
            <h1>Refund &amp; Cancellation Policy</h1>
            <p>Clear guidelines for LOKHVIHAR Trip Passes and third-party bookings.</p>
          </div>
          <div className="legal-content legal-document">
            <p className="legal-updated">Last updated: 31 December 2026</p>
            <article className="legal-card">
              <h2>1. Overview</h2>
              <p>
                LOKHVIHAR offers optional digital AI trip-planning passes (such as
                Single Trip Pass, International Pass, 5-Trip Pack and Annual Unlimited
                Pass). All passes are one-time digital purchases with no automatic
                monthly renewal or auto-debit.
              </p>

              <h2>2. Cancellations</h2>
              <p>
                Because LOKHVIHAR Trip Passes are one-time purchases rather than
                auto-renewing subscriptions, there is no recurring charge to cancel.
                If you accidentally purchased a pass or paid twice, please contact us
                within <strong>48 hours</strong> of payment with your transaction ID.
              </p>

              <h2>3. Refund Eligibility</h2>
              <ul className="legal-list">
                <li>
                  <strong>Duplicate / failed deduction:</strong> If money was deducted
                  twice or your pass was not activated after a successful payment, we
                  will issue a <strong>100% refund</strong> after verification.
                </li>
                <li>
                  <strong>Unused pass:</strong> Unused single or multi-trip passes may
                  be refunded upon request within <strong>7 days</strong> of purchase.
                </li>
                <li>
                  <strong>Used AI trip credits:</strong> Once an AI trip plan has been
                  successfully generated and delivered using a pass credit, that credit
                  is generally non-refundable.
                </li>
              </ul>

              <h2>4. Refund Processing Time</h2>
              <p>
                Approved refunds are initiated back to the original payment method
                (UPI, Card or Netbanking) via our payment partner (Razorpay) within{" "}
                <strong>5 to 7 business days</strong>. Actual credit timing may vary
                depending on your bank.
              </p>

              <h2>5. Third-Party Bookings</h2>
              <p>
                LOKHVIHAR does not collect payment for flights, hotels, trains, buses,
                rentals, tours, cruises, eSIMs or restaurant reservations. Any
                cancellation, modification or refund for those bookings must be made
                directly with the respective third-party booking portal and follows
                that provider&apos;s own refund policy.
              </p>

              <h2>6. Contact for Refunds</h2>
              <p>
                To request a refund or report a payment issue, email{" "}
                <a
                  href="mailto:support.lokhvihar@gmail.com"
                  style={{ color: "var(--brand)", fontWeight: 700 }}
                >
                  support.lokhvihar@gmail.com
                </a>{" "}
                with your registered email, plan name and payment reference ID.
              </p>
              <p className="legal-note">
                Location: Vijayawada, Andhra Pradesh, India. We aim to respond to all
                billing requests within 2 business days.
              </p>
            </article>
          </div>
        </section>
      )}

      {/* DIGITAL DELIVERY POLICY PAGE */}
      {activePage === "delivery" && (
        <section className="legal-page">
          <div className="legal-hero">
            <p className="booking-eyebrow">INSTANT DIGITAL ACCESS</p>
            <h1>Shipping &amp; Digital Delivery Policy</h1>
            <p>How LOKHVIHAR delivers AI trip plans and digital passes.</p>
          </div>
          <div className="legal-content legal-document">
            <p className="legal-updated">Last updated: 31 December 2026</p>
            <article className="legal-card">
              <h2>1. No Physical Shipping</h2>
              <p>
                LOKHVIHAR is a 100% digital software platform. We do{" "}
                <strong>not</strong> ship physical products, printed tickets or courier
                packages. There are <strong>zero shipping charges</strong>.
              </p>

              <h2>2. Instant Digital Delivery</h2>
              <ul className="legal-list">
                <li>
                  <strong>AI Trip Plans:</strong> Generated itineraries, place photos,
                  route maps, weather previews, packing checklists and expense splitters
                  are delivered <strong>instantly on screen</strong> (typically within
                  10–30 seconds) inside the web app.
                </li>
                <li>
                  <strong>Printable PDF &amp; Sharing:</strong> Users can immediately
                  copy, share via WhatsApp, or export itineraries as a PDF using their
                  browser&apos;s Print / Save as PDF option.
                </li>
                <li>
                  <strong>Paid Trip Passes (when enabled):</strong> Digital pass credits
                  are activated immediately after successful payment verification.
                </li>
              </ul>

              <h2>3. Delayed or Failed Delivery</h2>
              <p>
                If temporary network issues, server maintenance or AI service delays
                prevent an itinerary or pass from appearing immediately, please refresh
                the page and retry. If the issue persists after a successful payment,
                contact us and we will restore your credit or process a refund.
              </p>

              <h2>4. Support Contact</h2>
              <p>
                For any delivery or access issue, reach us at{" "}
                <a
                  href="mailto:support.lokhvihar@gmail.com"
                  style={{ color: "var(--brand)", fontWeight: 700 }}
                >
                  support.lokhvihar@gmail.com
                </a>
                .
              </p>
              <p className="legal-note">
                Third-party booking confirmations (e.g. flight e-tickets or hotel
                vouchers) are delivered directly by the external booking portal where
                you completed your reservation.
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
            <p className="legal-updated">Last updated: 30 December 2026</p>
            <article className="legal-card">
              <h2>1. Introduction</h2>
              <p>
                This Privacy Policy describes how LOKHVIHAR ("LOKHVIHAR", "we", "us" or
                "our") handles information when you use our trip planner, AI Travel
                Assistant chatbot, booking portal directory, weather preview, packing
                checklist, group expense splitter and preview account features. This
                policy will be updated if cloud accounts, payments or analytics are
                added.
              </p>

              <h2>2. Information you provide</h2>
              <p>Depending on the features you use, you may enter information such as:</p>
              <ul className="legal-list">
                <li>Starting location, destination, dates, duration and traveller count.</li>
                <li>Budget, preferred language, currency, travel style and stay/transport preferences.</li>
                <li>Messages sent to the LOKHVIHAR AI Travel Assistant chatbot.</li>
                <li>Packing checklist items and group expense splitter entries (names, descriptions and amounts).</li>
                <li>Preview account details (display name, email address and a salted SHA-256 hash of your password — never your raw password).</li>
              </ul>
              <p>
                Please do not enter payment-card details, OTPs, banking passwords,
                passport numbers, government identity numbers or other sensitive
                personal information into planning or chatbot fields.
              </p>

              <h2>3. How information is used</h2>
              <p>Information you provide is used to:</p>
              <ul className="legal-list">
                <li>Operate the trip planner, chatbot and travel tools.</li>
                <li>Generate AI-assisted itineraries and destination tips.</li>
                <li>Display live weather forecasts for your destination.</li>
                <li>Prepare pre-filled search links to external booking portals.</li>
                <li>Remember your theme, saved trips and preview account locally on your device.</li>
                <li>Maintain, troubleshoot, protect and improve the platform.</li>
              </ul>

              <h2>4. AI processing &amp; third-party services</h2>
              <p>
                When you generate a trip plan or send a message in the AI Travel
                Assistant chatbot, your submitted details/messages are sent from the
                frontend to the LOKHVIHAR backend service and processed using Google's
                Gemini AI service. To display live weather previews, your destination
                city name is sent to the Open-Meteo geocoding and forecast API.
                To power interactive maps and route previews, destination and place
                names are geocoded via OpenStreetMap / Nominatim and map tiles are
                loaded from OpenStreetMap.
                Stop photos are fetched from Wikipedia and Wikimedia Commons when available.
                When analytics are enabled by the site owner, privacy-conscious usage
                analytics and anonymous click/session heatmaps (such as Google Analytics 4
                and Microsoft Clarity) may be used to understand which features and booking
                categories help travellers most.
                Hosting infrastructure providers (such as Vercel and Render) may also
                process standard technical logs needed to operate and secure the site.
              </p>
              <p>
                These providers process information under their own terms and privacy
                policies. Please review their policies for further details.
              </p>

              <h2>5. External booking portals &amp; affiliate tracking</h2>
              <p>
                We do not sell your personal information. When you click a link to an
                external booking portal (such as an airline, hotel, rail, bus, rental,
                activity or restaurant site), you leave LOKHVIHAR and any search
                parameters in that URL are handled under that provider's own privacy
                policy and cookies. When affiliate links are active, partner platforms
                may use cookies or referral IDs to attribute qualifying bookings.
              </p>

              <h2>6. Local browser storage &amp; retention</h2>
              <p>
                LOKHVIHAR currently stores the following data locally in your browser
                using <code>localStorage</code> / <code>sessionStorage</code> rather
                than a cloud account database:
              </p>
              <ul className="legal-list">
                <li>Theme preference (<code>prayaan-theme</code>).</li>
                <li>Saved AI trip plans (<code>lokhvihar-saved-trips</code>).</li>
                <li>Packing checklists and group expense splits (<code>lokhvihar-pack-*</code>, <code>lokhvihar-split-*</code>).</li>
                <li>Preview account profile, salted password hash and session (<code>lokhvihar-users</code>, <code>lokhvihar-session</code>).</li>
              </ul>
              <p>
                This data remains in your browser until you delete saved trips or clear
                browser storage. Requests sent to hosting, AI and weather providers
                are governed by those providers' retention policies.
              </p>

              <h2>7. Security</h2>
              <p>
                We use HTTPS transport in production and salted SHA-256 hashing for
                preview account passwords stored in the browser. However, no internet
                transmission or browser storage mechanism can be guaranteed completely
                secure. Avoid entering sensitive personal or financial information into
                the current planning forms.
              </p>

              <h2>8. Your choices and data deletion</h2>
              <p>
                You can delete saved trips directly from the <strong>My Trips</strong>{" "}
                page, sign out from your profile menu, and remove all locally stored
                account, checklist and expense data at any time by clearing your
                browser's site storage. For any privacy questions or data requests,
                contact us using the email below.
              </p>

              <h2>9. Children</h2>
              <p>
                LOKHVIHAR is not designed to knowingly collect personal information
                directly from children without appropriate authorisation. If you
                believe a child has provided personal information, contact us so the
                matter can be reviewed.
              </p>

              <h2>10. Changes to this policy</h2>
              <p>
                We may revise this policy when the platform or applicable legal
                requirements (including India's DPDP Act and international privacy
                standards) change. The latest version and its update date will be shown
                on this page.
              </p>

              <h2>11. Contact us</h2>
              <p>
                For privacy questions or requests, contact LOKHVIHAR at:{" "}
                <a href="mailto:support.lokhvihar@gmail.com" style={{ color: "var(--brand)", fontWeight: 700 }}>
                  support.lokhvihar@gmail.com
                </a>.
              </p>
              <p className="legal-note">
                This is a draft privacy notice reflecting the current app features.
                Before public launch, confirm the operating entity's legal name,
                address, contact email and applicable privacy requirements with a
                qualified legal professional.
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
            {savedTrips.length > 0 ? (
              <div className="saved-trips-grid">
                {savedTrips.map((trip) => (
                  <article className="booking-detail-card saved-trip-card" key={trip.id}>
                    <div className="saved-trip-top">
                      <p className="booking-eyebrow">SAVED AI TRIP PLAN</p>
                      <button
                        type="button"
                        className="saved-trip-delete"
                        onClick={() => deleteSavedTrip(trip.id)}
                        aria-label={`Delete trip to ${trip.destination}`}
                      >
                        Delete
                      </button>
                    </div>
                    <h3>{trip.fromLocation} → {trip.destination}</h3>
                    <p>{formatDate(trip.startDate)} – {formatDate(trip.endDate)}</p>

                    <div className="booking-detail-grid">
                      <div><span>Duration</span><strong>{getTripDuration(trip.startDate, trip.endDate)} Days</strong></div>
                      <div><span>Travellers</span><strong>{trip.travellers}</strong></div>
                      <div><span>Budget</span><strong>{formatCurrency(trip.budget)}</strong></div>
                      <div><span>Travel Style</span><strong>{trip.travelStyle}</strong></div>
                      <div><span>Accommodation</span><strong>{trip.stayPreference}</strong></div>
                      <div><span>Transport</span><strong>{trip.transportPreference}</strong></div>
                    </div>

                    <button
                      type="button"
                      className="booking-search-button"
                      onClick={() => openSavedTrip(trip)}
                    >
                      View Full Itinerary →
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="booking-confirmation">
                <span>🧳</span>
                <h3>No Trips Yet</h3>
                <p>Your generated travel plans will automatically be saved here. Start planning your first adventure with LOKHVIHAR.</p>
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
                    {bookingFormConfig.showFrom && (
                      <div className="booking-field">
                        <label htmlFor="booking-from">
                          {bookingFormConfig.fromLabel}
                          {["flights", "trains", "buses"].includes(currentCategory.id) ? " *" : ""}
                        </label>
                        <input
                          id="booking-from"
                          type="text"
                          list="lokhvihar-cities"
                          placeholder={bookingFormConfig.fromPlaceholder}
                          value={bookingFrom}
                          onChange={(e) => setBookingFrom(e.target.value)}
                          required={["flights", "trains", "buses"].includes(currentCategory.id)}
                        />
                      </div>
                    )}

                    <div className="booking-field">
                      <label htmlFor="booking-to">{bookingFormConfig.toLabel} *</label>
                      <input
                        id="booking-to"
                        type="text"
                        list="lokhvihar-cities"
                        placeholder={bookingFormConfig.toPlaceholder}
                        value={bookingTo}
                        onChange={(e) => setBookingTo(e.target.value)}
                        required
                      />
                    </div>

                    <datalist id="lokhvihar-cities">
                      {CITY_SUGGESTIONS.map((city) => (
                        <option key={city} value={city} />
                      ))}
                    </datalist>

                    <div className="booking-field">
                      <label htmlFor="booking-departure">{bookingFormConfig.dateLabel}</label>
                      <input
                        id="booking-departure"
                        type="date"
                        min={today}
                        value={bookingStartDate}
                        onChange={(e) => setBookingStartDate(e.target.value)}
                        required={currentCategory.id !== "restaurants"}
                      />
                    </div>

                    {bookingFormConfig.showReturn && (
                      <div className="booking-field">
                        <label htmlFor="booking-return">{bookingFormConfig.returnLabel}</label>
                        <input
                          id="booking-return"
                          type="date"
                          min={bookingStartDate || today}
                          value={bookingEndDate}
                          onChange={(e) => setBookingEndDate(e.target.value)}
                        />
                      </div>
                    )}

                    <div className="booking-field">
                      <label htmlFor="booking-travellers">{bookingFormConfig.travellersLabel}</label>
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
                    Find Booking Portals →
                  </button>

                  {["bikes", "cars"].includes(currentCategory.id) && (
                    <button
                      type="button"
                      className="maps-locate-btn"
                      style={{ marginTop: "12px" }}
                      onClick={() => navigate("maps")}
                    >
                      ◎ Find Nearby {currentCategory.id === "bikes" ? "Bike" : "Car"} Rentals using GPS Map →
                    </button>
                  )}

                  {availablePortals.length > 0 && (
                    <div className="booking-partner-preview">
                      <span className="booking-partner-preview-label">
                        Booking portals included:
                      </span>
                      <div className="booking-partner-chips">
                        {availablePortals.map((portal) => (
                          <span className="booking-partner-chip" key={portal.id}>
                            {portal.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </form>

                {bookingSearchSubmitted && (
                  <div className="booking-results">
                    <div className="booking-results-heading">
                      <div>
                        <p className="booking-eyebrow">TRUSTED BOOKING PORTALS</p>
                        <h3>Book {currentCategory.name}</h3>
                        <p>
                          {bookingFormConfig.showFrom && bookingFrom ? `${bookingFrom} → ` : ""}
                          {bookingTo}
                          {bookingStartDate ? ` · ${formatDate(bookingStartDate)}` : ""}
                          {` · ${bookingTravellers} ${Number(bookingTravellers) === 1 ? "Person" : "People"}`}
                        </p>
                      </div>
                      <span className="demo-label">
                        {filteredPortals.length} {filteredPortals.length === 1 ? "PORTAL" : "PORTALS"} READY
                      </span>
                    </div>

                    <div className="booking-detail-card">
                      <div className="booking-summary-header">
                        <h3>Your search details</h3>
                        <button
                          type="button"
                          className="booking-copy-btn"
                          onClick={handleCopyBookingSummary}
                        >
                          {searchCopied ? "Copied ✓" : "Copy Details"}
                        </button>
                      </div>

                      <div className="booking-detail-grid">
                        {bookingFormConfig.showFrom && (
                          <div>
                            <span>{bookingFormConfig.fromLabel}</span>
                            <strong>{bookingFrom || "Not specified"}</strong>
                          </div>
                        )}
                        <div>
                          <span>{bookingFormConfig.toLabel}</span>
                          <strong>{bookingTo}</strong>
                        </div>
                        <div>
                          <span>{bookingFormConfig.dateLabel}</span>
                          <strong>{formatDate(bookingStartDate) || "Not specified"}</strong>
                        </div>
                        {bookingFormConfig.showReturn && (
                          <div>
                            <span>{bookingFormConfig.returnLabel.replace(" (Optional)", "")}</span>
                            <strong>{formatDate(bookingEndDate) || "Not specified"}</strong>
                          </div>
                        )}
                        <div>
                          <span>{bookingFormConfig.travellersLabel}</span>
                          <strong>{bookingTravellers}</strong>
                        </div>
                        <div>
                          <span>Currency</span>
                          <strong>{bookingCurrency}</strong>
                        </div>
                      </div>

                      <div className="booking-demo-notice">
                        Click any portal below to continue booking directly on the official
                        partner website (opens in a new tab).{" "}
                        {prefilledCount > 0 && (
                          <>
                            <strong>{prefilledCount} of {availablePortals.length}</strong>{" "}
                            portals are auto-filled using your details and internal route codes.{" "}
                          </>
                        )}
                        {currentCategory.id === "flights" && prefilledCount < availablePortals.length && (
                          <>
                            <strong>Tip:</strong>{" "}
                            {!bookingFrom.trim()
                              ? "Enter your starting city (From) above to auto-fill all 6 flight portals. "
                              : "Use a major city name or 3-letter airport code (e.g. HYD, VTZ, VGA, GOI, DEL) to auto-fill all 6 flight portals. "}
                          </>
                        )}
                        Final prices, availability and payments are handled by the selected provider —
                        LOKHVIHAR does not collect payment.
                      </div>

                      {resolvedCodeChips.length > 0 && (
                        <div className="booking-codes-bar">
                          {resolvedCodeChips.map((chip) => (
                            <span className="booking-code-pill" key={chip}>
                              {chip}
                            </span>
                          ))}
                        </div>
                      )}

                      {hasIndiaPortals && hasGlobalPortals && (
                        <div className="booking-portal-filters" role="group" aria-label="Filter portals by region">
                          {[
                            { id: "all", label: `All (${availablePortals.length})` },
                            { id: "India", label: "India" },
                            { id: "Global", label: "Global" },
                          ].map((filter) => (
                            <button
                              key={filter.id}
                              type="button"
                              className={`booking-filter-chip ${portalRegionFilter === filter.id ? "active" : ""}`}
                              onClick={() => setPortalRegionFilter(filter.id)}
                            >
                              {filter.label}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="booking-portal-grid">
                        {filteredPortals.map((portal) => (
                          <article className="booking-portal-card" key={portal.id}>
                            <div className="booking-portal-card-top">
                              <span
                                className="booking-portal-avatar"
                                style={{
                                  backgroundColor: portal.accent,
                                  color: portal.textColor || "#ffffff",
                                }}
                                aria-hidden="true"
                              >
                                {portal.name.charAt(0)}
                              </span>
                              <div className="booking-portal-meta">
                                <h4>{portal.name}</h4>
                                <div className="booking-portal-badges">
                                  <span className="booking-portal-badge">{portal.region}</span>
                                  <span className="booking-portal-badge subtle">{portal.badge}</span>
                                  {portal.isPrefilled && (
                                    <span className="booking-portal-badge prefilled">Auto-filled</span>
                                  )}
                                  {portal.codeHint && (
                                    <span className="booking-portal-badge code">{portal.codeHint}</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <p className="booking-portal-desc">{portal.description}</p>

                            <a
                              href={portal.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="booking-portal-cta"
                              onClick={() =>
                                trackEvent("booking_portal_click", {
                                  category: currentCategory.id,
                                  portal_id: portal.id,
                                  portal_name: portal.name,
                                  prefilled: portal.isPrefilled,
                                })
                              }
                            >
                              Book on {portal.name} ↗
                            </a>
                          </article>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="booking-back"
                        style={{ marginTop: "24px", marginBottom: 0 }}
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

      {["home", "planner", "pricing", "about", "terms", "privacy", "refund", "delivery"].includes(activePage) && (
        <footer className="site-footer">
          <div className="site-footer-brand">
            <strong>LOKHVIHAR</strong>
            <span>Explore the world. Plan your journey. Travel better.</span>
          </div>
          <div className="site-footer-links" aria-label="Legal and information links">
            <button type="button" onClick={() => navigate("pricing")}>Plans &amp; Pricing</button>
            <button type="button" onClick={() => navigate("about")}>About LOKHVIHAR</button>
            <button type="button" onClick={() => navigate("terms")}>Terms &amp; Conditions</button>
            <button type="button" onClick={() => navigate("privacy")}>Privacy Policy</button>
            <button type="button" onClick={() => navigate("refund")}>Refund Policy</button>
            <button type="button" onClick={() => navigate("delivery")}>Digital Delivery</button>
          </div>
          <p className="site-footer-copy">© {currentYear} LOKHVIHAR. All rights reserved.</p>
        </footer>
      )}

      <InstallAppBanner />

      {toast && (
        <div
          className={`toast-banner ${toast.type} no-print`}
          role="status"
          aria-live="polite"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      <ChatWidget />
    </div>
  );
}

export default App;