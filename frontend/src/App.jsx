import { useState } from "react";
import "./App.css";

const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (dateString) => {
  if (!dateString) return "";

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getTripDuration = (startDate, endDate) => {
  if (!startDate || !endDate) return 1;

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  const difference = Math.round(
    (end - start) / (1000 * 60 * 60 * 24)
  );

  return Math.max(1, difference + 1);
};

// Reusable Calendar Component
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
  const calendarStyles = {
    position: "absolute",
    top: "calc(100% + 8px)",
    left: 0,
    width: "min(320px, 90vw)",
    padding: "18px",
    background: "#fff",
    border: "1px solid #e4e0d7",
    borderRadius: "16px",
    boxShadow: "0 12px 35px rgba(0,0,0,0.16)",
    zIndex: 20,
  };

  const calendarButtonStyle = {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    color: "#25352c",
    fontSize: "21px",
    padding: "5px 10px",
  };

  const dayButtonStyle = {
    width: "36px",
    height: "36px",
    border: "none",
    borderRadius: "50%",
    background: "transparent",
    color: "#25352c",
    cursor: "pointer",
    fontSize: "13px",
  };

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startingDay = (firstDay.getDay() + 6) % 7;

  const calendarDays = [];

  for (let i = 0; i < startingDay; i++) {
    calendarDays.push(null);
  }

  for (let day = 1; day <= lastDay.getDate(); day++) {
    calendarDays.push(new Date(year, month, day));
  }

  const selectedValue =
    calendarType === "departure" ? startDate : endDate;

  return (
    <div className="form-group" style={{ position: "relative" }}>
      <label>
        {calendarType === "departure"
          ? "Departure Date"
          : "Return Date"}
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
        <div style={calendarStyles}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <button
              type="button"
              style={calendarButtonStyle}
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              ‹
            </button>

            <strong style={{ color: "#25352c" }}>
              {visibleMonth.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </strong>

            <button
              type="button"
              style={calendarButtonStyle}
              onClick={() => changeMonth(1)}
              aria-label="Next month"
            >
              ›
            </button>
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
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(
              (day) => (
                <span
                  key={day}
                  style={{
                    fontSize: "11px",
                    color: "#888",
                    fontWeight: "600",
                  }}
                >
                  {day}
                </span>
              )
            )}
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
              if (!date) {
                return <span key={`empty-${index}`} />;
              }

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
                    ...dayButtonStyle,
                    background: isSelected
                      ? "#234d38"
                      : "transparent",
                    color: isSelected
                      ? "#fff"
                      : isDisabled
                        ? "#c8c8c8"
                        : "#25352c",
                    cursor: isDisabled ? "not-allowed" : "pointer",
                  }}
                  onMouseEnter={(e) => {
                    if (!isDisabled && !isSelected) {
                      e.currentTarget.style.background = "#edf2ed";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = "transparent";
                    }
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
  // Step 1 - Journey Details
  const [fromLocation, setFromLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("");

  // Custom Calendar
  const [activeCalendar, setActiveCalendar] = useState("");
  const [visibleMonth, setVisibleMonth] = useState(new Date());

  // Step navigation
  const [step, setStep] = useState(1);
  const [showResults, setShowResults] = useState(false);

  // Step 2 - Traveller Details
  const [travellers, setTravellers] = useState("1");
  const [exactTravellers, setExactTravellers] = useState("");
  const [tripType, setTripType] = useState("");
  const [travelStyle, setTravelStyle] = useState("");

  // Step 3 - Stay and Transport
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

  // Open calendar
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

      if (endDate && endDate < selectedDate) {
        setEndDate("");
      }

      setActiveCalendar("return");

      setVisibleMonth(
        new Date(date.getFullYear(), date.getMonth(), 1)
      );
    } else if (activeCalendar === "return") {
      setEndDate(selectedDate);
      setActiveCalendar("");
    }
  };

  // Step 1 Validation
  const handleStartPlanning = () => {
    if (!fromLocation.trim()) {
      alert("Please enter your starting location (FROM).");
      return;
    }

    if (!destination.trim()) {
      alert("Please enter your destination (TO).");
      return;
    }

    if (
      fromLocation.trim().toLowerCase() ===
      destination.trim().toLowerCase()
    ) {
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

    setStep(2);
    setActiveCalendar("");
    scrollToPlanner();
  };

  const handleBackToJourney = () => {
    setStep(1);
    scrollToPlanner();
  };

  // Step 2 Validation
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

  // Step 3 Validation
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

  // Demo itinerary content based on selected travel style
  const getActivitySuggestions = () => {
    const suggestions = {
      Relaxing: [
        "Enjoy a relaxed breakfast and explore the local surroundings.",
        "Spend time at a peaceful scenic location.",
        "Enjoy a leisurely evening and local atmosphere.",
      ],
      Adventure: [
        "Start the day with an outdoor adventure activity.",
        "Explore an exciting nature or adventure experience.",
        "Enjoy an evening walk and discover the surroundings.",
      ],
      Sightseeing: [
        "Explore popular attractions and local landmarks.",
        "Discover the destination's famous sights and viewpoints.",
        "Spend the evening exploring local streets and attractions.",
      ],
      Spiritual: [
        "Visit an important spiritual or peaceful location.",
        "Explore local heritage and places of spiritual interest.",
        "Spend some quiet time and enjoy the peaceful surroundings.",
      ],
      "Nature & Wildlife": [
        "Explore a natural landscape or nearby green space.",
        "Discover local nature and wildlife experiences.",
        "Enjoy a scenic outdoor experience.",
      ],
    };

    return suggestions[travelStyle] || suggestions.Sightseeing;
  };

  const getItinerary = () => {
    const activities = getActivitySuggestions();

    return Array.from({ length: tripDuration }, (_, index) => ({
      day: index + 1,
      title:
        index === 0
          ? "Arrival & Exploration"
          : index === tripDuration - 1
            ? "Final Day & Departure"
            : `Explore ${destination}`,
      morning: activities[index % activities.length],
      afternoon:
        index === tripDuration - 1
          ? "Enjoy your remaining time and prepare for your return journey."
          : "Take a break for lunch and continue exploring the destination.",
      evening:
        index === tripDuration - 1
          ? "Complete your checkout and begin your return journey."
          : activities[(index + 1) % activities.length],
    }));
  };

  // Demo budget distribution
  const getBudgetBreakdown = () => {
    const total = Number(budget) || 0;

    return [
      { label: "Stay", percentage: 35, amount: total * 0.35 },
      { label: "Transport", percentage: 25, amount: total * 0.25 },
      { label: "Food", percentage: 25, amount: total * 0.25 },
      { label: "Activities", percentage: 15, amount: total * 0.15 },
    ];
  };

  const formatCurrency = (amount) =>
    `₹${Math.round(amount).toLocaleString("en-IN")}`;

  const handleGenerateTrip = () => {
    setShowResults(true);
    scrollToPlanner();
  };

  const handleBackToSummary = () => {
    setShowResults(false);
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

    scrollToPlanner();
  };

  const itinerary = getItinerary();
  const budgetBreakdown = getBudgetBreakdown();

  const resultCardStyle = {
    background: "rgba(255,255,255,0.78)",
    border: "1px solid rgba(255,255,255,0.9)",
    borderRadius: "18px",
    padding: "24px",
    marginBottom: "20px",
    boxShadow: "0 8px 25px rgba(30,50,35,0.08)",
  };

  const resultHeadingStyle = {
    color: "#234d38",
    marginBottom: "8px",
  };

  const resultTextStyle = {
    color: "#536257",
    lineHeight: 1.7,
    fontSize: "14px",
  };

  return (
    <div className="app">
      {/* Navigation Bar */}
      <nav className="navbar">
        <h2 className="logo">PRAYAAN</h2>

        <div className="nav-links">
          <a href="#">Home</a>
          <a href="#trip-planner">Explore</a>
          <a href="#trip-planner">My Trips</a>
        </div>

        <button className="login-btn">Sign In</button>
      </nav>

      {/* Hero Section */}
      <main className="hero">
        <div className="hero-slideshow" aria-hidden="true">
          <div className="hero-slide slide-one"></div>
          <div className="hero-slide slide-two"></div>
          <div className="hero-slide slide-three"></div>
        </div>

        <p className="tagline">
          TRAVEL SMARTER. TRAVEL BETTER.
        </p>

        <h1>
          Every journey
          <br />
          begins with a <span>dream.</span>
        </h1>

        <p className="description">
          Discover beautiful destinations, plan your perfect trip
          and make every moment unforgettable.
        </p>

        <a href="#trip-planner" className="plan-btn">
          Plan Your Trip →
        </a>

        <a href="#trip-planner" className="section-preview">
          <div className="preview-content">
            <span className="preview-label">COMING UP NEXT</span>
            <h3>Plan Your Next Adventure</h3>
            <p>Choose your starting point, destination, dates and budget</p>
          </div>

          <span className="preview-arrow">↓</span>
        </a>
      </main>

      {/* Trip Planner */}
      <section className="trip-planner" id="trip-planner">
        {!showResults && (
          <div
            style={{
              width: "min(850px, 92%)",
              margin: "0 auto 40px",
              padding: "22px 18px",
              borderRadius: "16px",
              background: "rgba(255,255,255,0.30)",
              border: "1px solid rgba(255,255,255,0.75)",
              backdropFilter: "blur(10px)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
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
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        width: "100%",
                      }}
                    >
                      <div
                        style={{
                          width: "34px",
                          height: "34px",
                          minWidth: "34px",
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          margin: "0 auto",
                          background: isReached ? "#234d38" : "#e4e2dc",
                          color: isReached ? "#fff" : "#777",
                          border: isActive
                            ? "3px solid #c49a62"
                            : "2px solid transparent",
                          fontSize: "13px",
                          fontWeight: "700",
                          transition: "all 0.3s ease",
                          boxShadow: isActive
                            ? "0 0 0 4px rgba(196,154,98,0.15)"
                            : "none",
                        }}
                      >
                        {isCompleted ? "✓" : item.number}
                      </div>

                      {index !== progressSteps.length - 1 && (
                        <div
                          style={{
                            flex: 1,
                            height: "3px",
                            background:
                              step > item.number ? "#234d38" : "#d9d7d0",
                            margin: "0 5px",
                            borderRadius: "5px",
                          }}
                        />
                      )}
                    </div>

                    <span
                      style={{
                        marginTop: "10px",
                        fontSize: "clamp(9px, 1.5vw, 12px)",
                        fontWeight: isActive ? "700" : "500",
                        color: isReached ? "#234d38" : "#888",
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

        {/* STEP 1 - JOURNEY DETAILS */}
        {!showResults && step === 1 && (
          <>
            <div className="section-heading">
              <p className="tagline">YOUR NEXT ADVENTURE STARTS HERE</p>
              <h2>Where do you want to go?</h2>
              <p>
                Tell us a little about your trip.
                We'll help you plan the rest.
              </p>
            </div>

            <div className="planner-card">
              <div className="planner-card-heading">
                <span className="planner-icon">✈</span>
                <div>
                  <h3>Plan your journey</h3>
                  <p>Let's create something unforgettable.</p>
                </div>
              </div>

              {/* FROM AND TO */}
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="from-location">FROM</label>
                  <input
                    type="text"
                    id="from-location"
                    placeholder="Enter your starting location"
                    value={fromLocation}
                    onChange={(e) => setFromLocation(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="destination">TO</label>
                  <input
                    type="text"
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

              <button
                className="planner-submit"
                onClick={handleStartPlanning}
              >
                Start Planning <span>→</span>
              </button>

              <p className="planner-note">
                Your journey begins with a single step.
              </p>
            </div>
          </>
        )}

        {/* STEP 2 - TRAVELLER DETAILS */}
        {!showResults && step === 2 && (
          <>
            <div className="section-heading">
              <p className="tagline">STEP 02 — PERSONALISE YOUR TRIP</p>
              <h2>Who's going with you?</h2>
              <p>
                Tell us about your travel group and
                the experience you're looking for.
              </p>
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
                  <option value="1">1 Traveller</option>
                  <option value="2">2 Travellers</option>
                  <option value="3">3 Travellers</option>
                  <option value="4">4 Travellers</option>
                  <option value="5">5 Travellers</option>
                  <option value="6">6 Travellers</option>
                  <option value="7">7 Travellers</option>
                  <option value="8">8 Travellers</option>
                  <option value="9">9 Travellers</option>
                  <option value="10">10 Travellers</option>
                  <option value="10+">10+ Travellers</option>
                </select>
              </div>

              {travellers === "10+" && (
                <div className="form-group">
                  <label htmlFor="exact-travellers">
                    Enter Exact Number of Travellers
                  </label>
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
                <label htmlFor="trip-type">
                  Who are you travelling with?
                </label>
                <select
                  id="trip-type"
                  value={tripType}
                  onChange={(e) => setTripType(e.target.value)}
                >
                  <option value="">Select your trip type</option>
                  <option value="Solo">Solo</option>
                  <option value="Couple">Couple</option>
                  <option value="Family">Family</option>
                  <option value="Friends">Friends</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="travel-style">
                  What kind of experience do you prefer?
                </label>
                <select
                  id="travel-style"
                  value={travelStyle}
                  onChange={(e) => setTravelStyle(e.target.value)}
                >
                  <option value="">Select your travel style</option>
                  <option value="Relaxing">Relaxing</option>
                  <option value="Adventure">Adventure</option>
                  <option value="Sightseeing">Sightseeing</option>
                  <option value="Spiritual">Spiritual</option>
                  <option value="Nature & Wildlife">Nature & Wildlife</option>
                </select>
              </div>

              <button className="planner-submit" onClick={handleContinue}>
                Continue <span>→</span>
              </button>

              <button
                type="button"
                className="plan-btn"
                style={{
                  width: "100%",
                  marginTop: "15px",
                  textAlign: "center",
                  background: "rgba(255,255,255,0.35)",
                  color: "#25352c",
                  border: "1px solid rgba(255,255,255,0.85)",
                }}
                onClick={handleBackToJourney}
              >
                ← Back
              </button>

              <p className="planner-note">
                Every great journey starts with the right people.
              </p>
            </div>
          </>
        )}

        {/* STEP 3 - STAY AND TRANSPORT */}
        {!showResults && step === 3 && (
          <>
            <div className="section-heading">
              <p className="tagline">STEP 03 — YOUR TRAVEL PREFERENCES</p>
              <h2>Where would you like to stay?</h2>
              <p>
                Choose your preferred accommodation and
                transportation for this journey.
              </p>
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
                <label htmlFor="stay-preference">
                  Where would you like to stay?
                </label>
                <select
                  id="stay-preference"
                  value={stayPreference}
                  onChange={(e) => setStayPreference(e.target.value)}
                >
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
                <label htmlFor="transport-preference">
                  How would you like to travel?
                </label>
                <select
                  id="transport-preference"
                  value={transportPreference}
                  onChange={(e) => setTransportPreference(e.target.value)}
                >
                  <option value="">Select your transport</option>
                  <option value="Flight">Flight</option>
                  <option value="Train">Train</option>
                  <option value="Bus">Bus</option>
                  <option value="Car">Car</option>
                  <option value="Bike">Bike</option>
                  <option value="No Preference">No Preference</option>
                </select>
              </div>

              <button className="planner-submit" onClick={handleFinish}>
                Finish <span>→</span>
              </button>

              <button
                type="button"
                className="plan-btn"
                style={{
                  width: "100%",
                  marginTop: "15px",
                  textAlign: "center",
                  background: "rgba(255,255,255,0.35)",
                  color: "#25352c",
                  border: "1px solid rgba(255,255,255,0.85)",
                }}
                onClick={handleBackToTravellerDetails}
              >
                ← Back
              </button>

              <p className="planner-note">
                The right choices make every journey special.
              </p>
            </div>
          </>
        )}

        {/* STEP 4 - REVIEW YOUR TRIP */}
        {!showResults && step === 4 && (
          <>
            <div className="section-heading">
              <p className="tagline">STEP 04 — REVIEW YOUR JOURNEY</p>
              <h2>Your Trip Summary</h2>
              <p>
                Take a moment to review your choices
                before creating your travel plan.
              </p>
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

              <div className="form-group">
                <label>Total Trip Budget</label>
                <p>
                  {budget
                    ? `₹${Number(budget).toLocaleString("en-IN")}`
                    : "Not entered"}
                </p>
              </div>

              <div className="form-group">
                <label>Number of Travellers</label>
                <p>{totalTravellers}</p>
              </div>

              <div className="form-group">
                <label>Travelling With</label>
                <p>{tripType || "Not selected"}</p>
              </div>

              <div className="form-group">
                <label>Travel Style</label>
                <p>{travelStyle || "Not selected"}</p>
              </div>

              <div className="form-group">
                <label>Stay Preference</label>
                <p>{stayPreference || "Not selected"}</p>
              </div>

              <div className="form-group">
                <label>Transport Preference</label>
                <p>{transportPreference || "Not selected"}</p>
              </div>

              <button
                className="planner-submit"
                onClick={handleGenerateTrip}
              >
                Generate My Trip <span>→</span>
              </button>

              <button
                type="button"
                className="plan-btn"
                style={{
                  width: "100%",
                  marginTop: "15px",
                  textAlign: "center",
                  background: "rgba(255,255,255,0.35)",
                  color: "#25352c",
                  border: "1px solid rgba(255,255,255,0.85)",
                }}
                onClick={handleBackToPreferences}
              >
                ← Back
              </button>

              <p className="planner-note">
                Your next adventure is just a step away.
              </p>
            </div>
          </>
        )}

        {/* TRIP PLAN RESULTS PAGE */}
        {showResults && (
          <div
            style={{
              width: "min(850px, 92%)",
              margin: "0 auto",
            }}
          >
            <div className="section-heading">
              <p className="tagline">YOUR JOURNEY STARTS HERE</p>
              <h2>Your Trip Plan</h2>
              <p>
                Here's a demo travel plan based on your preferences.
              </p>
            </div>

            {/* Demo Notice */}
            <div
              style={{
                ...resultCardStyle,
                borderLeft: "4px solid #c49a62",
              }}
            >
              <p style={{ ...resultTextStyle, fontWeight: "600" }}>
                Demo itinerary
              </p>
              <p style={resultTextStyle}>
                This is a sample plan. Specific attractions, bookings,
                routes and live prices will be added when we connect
                the travel data and AI services.
              </p>
            </div>

            {/* Trip Overview */}
            <div style={resultCardStyle}>
              <p className="tagline">TRIP OVERVIEW</p>

              <h2
                style={{
                  color: "#234d38",
                  fontSize: "30px",
                  margin: "10px 0",
                }}
              >
                {fromLocation} → {destination}
              </h2>

              <p style={resultTextStyle}>
                {formatDate(startDate)} – {formatDate(endDate)}
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                  gap: "14px",
                  marginTop: "22px",
                }}
              >
                {[
                  { label: "Duration", value: `${tripDuration} Days` },
                  {
                    label: "Travellers",
                    value: `${totalTravellers} People`,
                  },
                  {
                    label: "Total Budget",
                    value: formatCurrency(Number(budget)),
                  },
                  { label: "Travel Style", value: travelStyle },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      background: "rgba(35,77,56,0.07)",
                      borderRadius: "12px",
                      padding: "14px",
                    }}
                  >
                    <p
                      style={{
                        color: "#718075",
                        fontSize: "12px",
                        marginBottom: "7px",
                      }}
                    >
                      {item.label}
                    </p>
                    <strong
                      style={{
                        color: "#234d38",
                        fontSize: "15px",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {item.value}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Preferences */}
            <div style={resultCardStyle}>
              <h3 style={resultHeadingStyle}>Your Preferences</h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "14px",
                }}
              >
                <p style={resultTextStyle}>
                  <strong>Travelling with:</strong> {tripType}
                </p>
                <p style={resultTextStyle}>
                  <strong>Stay:</strong> {stayPreference}
                </p>
                <p style={resultTextStyle}>
                  <strong>Transport:</strong> {transportPreference}
                </p>
              </div>
            </div>

            {/* Day-wise Itinerary */}
            <div style={resultCardStyle}>
              <h3 style={resultHeadingStyle}>Your Day-wise Itinerary</h3>

              <p style={{ ...resultTextStyle, marginBottom: "20px" }}>
                A sample daily structure for your journey from {fromLocation} to {destination}.
              </p>

              {itinerary.map((day) => (
                <div
                  key={day.day}
                  style={{
                    padding: "18px",
                    marginBottom: "14px",
                    background: "rgba(35,77,56,0.06)",
                    borderRadius: "14px",
                    borderLeft: "3px solid #c49a62",
                  }}
                >
                  <p
                    style={{
                      color: "#a47b46",
                      fontSize: "12px",
                      fontWeight: "700",
                      marginBottom: "6px",
                    }}
                  >
                    DAY {day.day}
                  </p>

                  <h4
                    style={{
                      color: "#234d38",
                      fontSize: "18px",
                      marginBottom: "14px",
                    }}
                  >
                    {day.title}
                  </h4>

                  <div style={{ display: "grid", gap: "12px" }}>
                    <p style={resultTextStyle}>
                      <strong>☀ Morning</strong>
                      <br />
                      {day.morning}
                    </p>

                    <p style={resultTextStyle}>
                      <strong>🌤 Afternoon</strong>
                      <br />
                      {day.afternoon}
                    </p>

                    <p style={resultTextStyle}>
                      <strong>🌙 Evening</strong>
                      <br />
                      {day.evening}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Budget Breakdown */}
            <div style={resultCardStyle}>
              <h3 style={resultHeadingStyle}>Estimated Budget Breakdown</h3>

              <p style={{ ...resultTextStyle, marginBottom: "18px" }}>
                Sample allocation of your total trip budget.
              </p>

              {budgetBreakdown.map((item) => (
                <div key={item.label} style={{ marginBottom: "18px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "10px",
                      marginBottom: "7px",
                    }}
                  >
                    <strong style={{ color: "#34483a", fontSize: "14px" }}>
                      {item.label}
                    </strong>

                    <span style={{ color: "#536257", fontSize: "14px" }}>
                      {formatCurrency(item.amount)} ({item.percentage}%)
                    </span>
                  </div>

                  <div
                    style={{
                      height: "9px",
                      background: "#e8e9e3",
                      borderRadius: "20px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${item.percentage}%`,
                        height: "100%",
                        background: "#52765d",
                        borderRadius: "20px",
                      }}
                    />
                  </div>
                </div>
              ))}

              <div
                style={{
                  borderTop: "1px solid #e4e5df",
                  paddingTop: "16px",
                  marginTop: "8px",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "10px",
                }}
              >
                <strong style={{ color: "#234d38" }}>Total Budget</strong>
                <strong style={{ color: "#234d38" }}>
                  {formatCurrency(Number(budget))}
                </strong>
              </div>

              <p
                style={{
                  ...resultTextStyle,
                  fontSize: "12px",
                  marginTop: "14px",
                }}
              >
                These are illustrative percentages, not actual quotes
                or confirmed travel costs.
              </p>
            </div>

            {/* Actions */}
            <button
              type="button"
              className="planner-submit"
              onClick={handleStartNewTrip}
            >
              Plan Another Trip <span>→</span>
            </button>

            <button
              type="button"
              className="plan-btn"
              style={{
                width: "100%",
                marginTop: "15px",
                textAlign: "center",
                background: "rgba(255,255,255,0.35)",
                color: "#25352c",
                border: "1px solid rgba(255,255,255,0.85)",
              }}
              onClick={handleBackToSummary}
            >
              ← Back to Summary
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default App;