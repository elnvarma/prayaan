
import { useState } from "react";

const categories = [
  { id: "flights", name: "Flights", icon: "✈️", description: "Domestic and international flights", image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=80" },
  { id: "hotels", name: "Hotels & Resorts", icon: "🏨", description: "Hotels, resorts, villas and stays", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80" },
  { id: "trains", name: "Trains", icon: "🚆", description: "Explore train journeys worldwide", image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80" },
  { id: "buses", name: "Buses", icon: "🚌", description: "Find and compare bus services", image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=900&q=80" },
  { id: "cruises", name: "Cruises", icon: "🛳️", description: "Luxury cruise holidays", image: "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=900&q=80" },
  { id: "ferries", name: "Ferries & Ships", icon: "⛴️", description: "Book sea and island transfers", image: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=900&q=80" },
  { id: "cabs", name: "Cabs & Transfers", icon: "🚕", description: "Airport transfers and local rides", image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80" },
  { id: "cars", name: "Car Rentals", icon: "🚘", description: "Rent cars around the world", image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80" },
  { id: "bikes", name: "Bike Rentals", icon: "🏍️", description: "Motorcycles and scooters", image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80" },
  { id: "activities", name: "Tours & Activities", icon: "🎡", description: "Experiences, attractions and adventures", image: "https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=900&q=80" },
  { id: "restaurants", name: "Restaurants", icon: "🍽️", description: "Discover dining and table reservations", image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80" },
  { id: "guides", name: "Local Guides", icon: "🧭", description: "Discover places with local experts", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80" },
  { id: "packages", name: "Tour Packages", icon: "🌍", description: "Complete holiday packages", image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=80" },
];

const demoResults = {
  flights: [
    { name: "SkyWay Airways", type: "International Flight", departure: "06:30 AM", arrival: "10:45 AM", duration: "4h 15m", price: 450, currency: "USD", seats: 18 },
    { name: "Global Wings", type: "Economy Flight", departure: "11:20 AM", arrival: "03:40 PM", duration: "4h 20m", price: 520, currency: "USD", seats: 24 },
    { name: "Air Connect", type: "Business Class", departure: "06:00 PM", arrival: "10:10 PM", duration: "4h 10m", price: 980, currency: "USD", seats: 8 },
  ],
  hotels: [
    { name: "Grand Horizon Hotel", type: "5 Star Hotel", departure: "Check-in: 2 PM", arrival: "Check-out: 11 AM", duration: "Luxury stay", price: 150, currency: "USD", seats: 12 },
    { name: "Ocean View Resort", type: "Beach Resort", departure: "Check-in: 3 PM", arrival: "Check-out: 12 PM", duration: "Sea view room", price: 210, currency: "USD", seats: 7 },
    { name: "City Comfort Suites", type: "4 Star Hotel", departure: "Check-in: 1 PM", arrival: "Check-out: 11 AM", duration: "City centre", price: 95, currency: "USD", seats: 15 },
  ],
  trains: [
    { name: "Express Rail", type: "Express Train", departure: "07:00 AM", arrival: "11:30 AM", duration: "4h 30m", price: 35, currency: "USD", seats: 42 },
    { name: "Intercity Express", type: "AC / First Class", departure: "12:15 PM", arrival: "05:00 PM", duration: "4h 45m", price: 55, currency: "USD", seats: 26 },
    { name: "Night Explorer", type: "Sleeper Train", departure: "09:00 PM", arrival: "06:00 AM", duration: "9h", price: 48, currency: "USD", seats: 31 },
  ],
  buses: [
    { name: "GreenLine Travels", type: "AC Sleeper", departure: "06:00 AM", arrival: "11:30 AM", duration: "5h 30m", price: 22, currency: "USD", seats: 18 },
    { name: "Royal Express", type: "Luxury Seater", departure: "08:30 AM", arrival: "02:00 PM", duration: "5h 30m", price: 18, currency: "USD", seats: 24 },
    { name: "Global Coach", type: "Volvo Multi-Axle", departure: "10:00 AM", arrival: "03:15 PM", duration: "5h 15m", price: 25, currency: "USD", seats: 12 },
    { name: "City Connect", type: "Standard AC", departure: "01:30 PM", arrival: "07:30 PM", duration: "6h", price: 15, currency: "USD", seats: 30 },
    { name: "Night Rider", type: "AC Sleeper", departure: "09:00 PM", arrival: "04:00 AM", duration: "7h", price: 20, currency: "USD", seats: 16 },
    { name: "Comfort Travels", type: "Premium Seater", departure: "11:00 PM", arrival: "05:30 AM", duration: "6h 30m", price: 28, currency: "USD", seats: 9 },
  ],
  cruises: [
    { name: "Ocean Dream Cruises", type: "Luxury Cruise", departure: "10:00 AM", arrival: "Next Day", duration: "3 Nights", price: 650, currency: "USD", seats: 20 },
    { name: "Royal Sea Journey", type: "Premium Cruise", departure: "02:00 PM", arrival: "After 5 Days", duration: "5 Nights", price: 1200, currency: "USD", seats: 12 },
  ],
  ferries: [
    { name: "Island Ferry Express", type: "Passenger Ferry", departure: "08:00 AM", arrival: "09:30 AM", duration: "1h 30m", price: 15, currency: "USD", seats: 60 },
    { name: "SeaLink Passenger", type: "Fast Ferry", departure: "11:00 AM", arrival: "12:00 PM", duration: "1h", price: 22, currency: "USD", seats: 35 },
  ],
  cabs: [
    { name: "City Taxi", type: "Sedan", departure: "Available on request", arrival: "Your destination", duration: "Private ride", price: 25, currency: "USD", seats: 4 },
    { name: "Premium Transfers", type: "Luxury SUV", departure: "Available on request", arrival: "Your destination", duration: "Private ride", price: 65, currency: "USD", seats: 6 },
  ],
  cars: [
    { name: "Economy Car Rental", type: "Compact Car", departure: "Pick-up: 9 AM", arrival: "Drop-off: 9 AM", duration: "Per day", price: 35, currency: "USD", seats: 4 },
    { name: "Premium Drive", type: "Luxury Sedan", departure: "Pick-up: 9 AM", arrival: "Drop-off: 9 AM", duration: "Per day", price: 95, currency: "USD", seats: 4 },
  ],
  bikes: [
    { name: "City Scooter Hire", type: "Scooter", departure: "Pick-up: 9 AM", arrival: "Drop-off: 9 AM", duration: "Per day", price: 12, currency: "USD", seats: 2 },
    { name: "Adventure Motorcycles", type: "Motorcycle", departure: "Pick-up: 9 AM", arrival: "Drop-off: 9 AM", duration: "Per day", price: 30, currency: "USD", seats: 2 },
  ],
  activities: [
    { name: "City Discovery Tour", type: "Guided Sightseeing", departure: "09:00 AM", arrival: "01:00 PM", duration: "4 hours", price: 40, currency: "USD", seats: 15 },
    { name: "Adventure Experience", type: "Outdoor Adventure", departure: "10:00 AM", arrival: "03:00 PM", duration: "5 hours", price: 75, currency: "USD", seats: 8 },
  ],
  restaurants: [
    { name: "The Garden Table", type: "Fine Dining", departure: "12:00 PM", arrival: "02:00 PM", duration: "Lunch reservation", price: 0, currency: "USD", seats: 10 },
    { name: "Ocean Bistro", type: "Seafood Restaurant", departure: "07:00 PM", arrival: "09:00 PM", duration: "Dinner reservation", price: 0, currency: "USD", seats: 6 },
  ],
  guides: [
    { name: "Explore With Alex", type: "Private City Guide", departure: "09:00 AM", arrival: "01:00 PM", duration: "4 hours", price: 60, currency: "USD", seats: 5 },
    { name: "Local Heritage Walk", type: "Cultural Guide", departure: "10:00 AM", arrival: "01:00 PM", duration: "3 hours", price: 35, currency: "USD", seats: 8 },
  ],
  packages: [
    { name: "Discover the World", type: "International Holiday Package", departure: "Flexible", arrival: "Flexible", duration: "5 Nights", price: 950, currency: "USD", seats: 10 },
    { name: "Relax & Explore", type: "Premium Holiday Package", departure: "Flexible", arrival: "Flexible", duration: "7 Nights", price: 1400, currency: "USD", seats: 6 },
  ],
};

const fieldConfig = {
  flights: { from: "From airport / city", to: "Destination airport / city", date: "Departure date", returnDate: true },
  hotels: { to: "City, hotel or destination", date: "Check-in date", returnDate: true },
  trains: { from: "Departure station", to: "Arrival station", date: "Journey date" },
  buses: { from: "Boarding city / location", to: "Destination city / location", date: "Journey date" },
  cruises: { from: "Departure port", to: "Cruise destination", date: "Departure date", returnDate: true },
  ferries: { from: "Departure port", to: "Arrival port / island", date: "Journey date" },
  cabs: { from: "Pickup location", to: "Drop-off location", date: "Pickup date" },
  cars: { to: "Rental city / location", date: "Pickup date", returnDate: true },
  bikes: { to: "Rental city / location", date: "Pickup date", returnDate: true },
  activities: { to: "City / attraction / destination", date: "Activity date" },
  restaurants: { to: "City / restaurant name", date: "Reservation date" },
  guides: { to: "City / destination", date: "Tour date" },
  packages: { from: "Starting city / country", to: "Holiday destination", date: "Departure date", returnDate: true },
};

function BookingsPage() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchData, setSearchData] = useState({
    from: "",
    to: "",
    date: "",
    returnDate: "",
    travellers: "1",
    currency: "USD",
  });
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengerName, setPassengerName] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");

  const category = categories.find((item) => item.id === selectedCategory);
  const config = selectedCategory ? fieldConfig[selectedCategory] : null;

  const updateSearch = (field, value) => {
    setSearchData((previous) => ({ ...previous, [field]: value }));
  };

  const openCategory = (id) => {
    setSelectedCategory(id);
    setHasSearched(false);
    setSelectedResult(null);
    setSelectedSeats([]);
    setBookingMessage("");
    setSearchData({
      from: "",
      to: "",
      date: "",
      returnDate: "",
      travellers: "1",
      currency: "USD",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    if (bookingMessage) {
      setBookingMessage("");
      return;
    }
    if (selectedResult) {
      setSelectedResult(null);
      setSelectedSeats([]);
      return;
    }
    if (hasSearched) {
      setHasSearched(false);
      return;
    }
    setSelectedCategory(null);
  };

  const handleSearch = (event) => {
    event.preventDefault();

    if (!searchData.to.trim()) {
      alert("Please enter your destination or location.");
      return;
    }

    if (config.from && !searchData.from.trim()) {
      alert("Please enter your starting location.");
      return;
    }

    if (!searchData.date) {
      alert("Please select your travel or booking date.");
      return;
    }

    if (
      config.returnDate &&
      searchData.returnDate &&
      searchData.returnDate < searchData.date
    ) {
      alert("Return date cannot be earlier than departure date.");
      return;
    }

    setHasSearched(true);
    setSelectedResult(null);
    setBookingMessage("");
  };

  const results = demoResults[selectedCategory] || [];

  const needsSeatSelection = [
    "flights", "trains", "buses", "cruises", "ferries",
  ].includes(selectedCategory);

  const handleSeatToggle = (seat) => {
    setSelectedSeats((previous) =>
      previous.includes(seat)
        ? previous.filter((item) => item !== seat)
        : previous.length < Number(searchData.travellers)
          ? [...previous, seat]
          : previous
    );
  };

  const handleBookingRequest = (event) => {
    event.preventDefault();

    if (!passengerName.trim() || !passengerEmail.trim() || !passengerPhone.trim()) {
      alert("Please complete all passenger details.");
      return;
    }

    if (needsSeatSelection && selectedSeats.length !== Number(searchData.travellers)) {
      alert(`Please select ${searchData.travellers} seat(s).`);
      return;
    }

    setBookingMessage(
      "Demo booking request completed. This is not a confirmed reservation or payment. Connect a booking provider to make real bookings."
    );
  };

  return (
    <main className="booking-page">
      <section className="booking-hero">
        <p className="booking-eyebrow">YOUR WORLD. YOUR JOURNEY.</p>
        <h1>Where would you like to go?</h1>
        <p>Discover, compare and organise travel services across the world.</p>
      </section>

      {!selectedCategory && (
        <section className="booking-content">
          <div className="booking-section-heading">
            <p className="booking-eyebrow">EXPLORE OUR SERVICES</p>
            <h2>Everything you need to travel</h2>
            <p>Choose a booking category to start your search.</p>
          </div>

          <div className="booking-category-grid">
            {categories.map((item) => (
              <button
                type="button"
                className="booking-category-card"
                key={item.id}
                onClick={() => openCategory(item.id)}
              >
                <img src={item.image} alt="" loading="lazy" />
                <span className="booking-category-icon">{item.icon}</span>
                <div className="booking-category-info">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <span className="booking-card-link">Explore options →</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {selectedCategory && (
        <section className="booking-content booking-workspace">
          <button type="button" className="booking-back" onClick={goBack}>
            ← Back
          </button>

          <div className="booking-section-heading">
            <span className="booking-category-icon large">{category.icon}</span>
            <p className="booking-eyebrow">LOKHVIHAR BOOKINGS</p>
            <h2>{category.name}</h2>
            <p>{category.description}. Search for options around the world.</p>
          </div>

          {!selectedResult && (
            <form className="booking-search-card" onSubmit={handleSearch}>
              <h3>Search {category.name}</h3>

              <div className="booking-form-grid">
                {config.from && (
                  <div className="booking-field">
                    <label>{config.from}</label>
                    <input
                      value={searchData.from}
                      onChange={(e) => updateSearch("from", e.target.value)}
                      placeholder="Enter starting location"
                    />
                  </div>
                )}

                <div className="booking-field">
                  <label>{config.to}</label>
                  <input
                    value={searchData.to}
                    onChange={(e) => updateSearch("to", e.target.value)}
                    placeholder="Enter destination or location"
                  />
                </div>

                <div className="booking-field">
                  <label>{config.date}</label>
                  <input
                    type="date"
                    value={searchData.date}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => updateSearch("date", e.target.value)}
                  />
                </div>

                {config.returnDate && (
                  <div className="booking-field">
                    <label>
                      {selectedCategory === "hotels" ? "Check-out date" : "Return date"}
                    </label>
                    <input
                      type="date"
                      value={searchData.returnDate}
                      min={searchData.date || new Date().toISOString().split("T")[0]}
                      onChange={(e) => updateSearch("returnDate", e.target.value)}
                    />
                  </div>
                )}

                <div className="booking-field">
                  <label>
                    {selectedCategory === "restaurants" ? "Number of guests" : "Travellers / Guests"}
                  </label>
                  <select
                    value={searchData.travellers}
                    onChange={(e) => updateSearch("travellers", e.target.value)}
                  >
                    {Array.from({ length: 20 }, (_, index) => (
                      <option key={index + 1} value={String(index + 1)}>
                        {index + 1}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="booking-field">
                  <label>Display currency</label>
                  <select
                    value={searchData.currency}
                    onChange={(e) => updateSearch("currency", e.target.value)}
                  >
                    <option value="USD">USD — US Dollar</option>
                    <option value="INR">INR — Indian Rupee</option>
                    <option value="EUR">EUR — Euro</option>
                    <option value="GBP">GBP — British Pound</option>
                    <option value="AED">AED — UAE Dirham</option>
                    <option value="JPY">JPY — Japanese Yen</option>
                    <option value="SGD">SGD — Singapore Dollar</option>
                    <option value="AUD">AUD — Australian Dollar</option>
                    <option value="CAD">CAD — Canadian Dollar</option>
                  </select>
                </div>
              </div>

              <button className="booking-search-button" type="submit">
                Search {category.name} →
              </button>
            </form>
          )}

          {hasSearched && !selectedResult && (
            <div className="booking-results">
              <div className="booking-results-heading">
                <div>
                  <p className="booking-eyebrow">SEARCH RESULTS</p>
                  <h3>Available demo options</h3>
                  <p>
                    {searchData.from && `${searchData.from} → `}
                    {searchData.to} · {searchData.date}
                  </p>
                </div>
                <span className="demo-label">DEMO RESULTS</span>
              </div>

              <div className="booking-demo-notice">
                These are illustrative sample listings, not live provider inventory.
                Actual schedules, availability and prices must be verified through
                connected booking partners.
              </div>

              {results.map((item, index) => (
                <article className="booking-result-card" key={item.name}>
                  <div className="booking-result-main">
                    <div className="booking-result-number">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                    <div className="booking-result-info">
                      <h3>{item.name}</h3>
                      <span className="booking-result-type">{item.type}</span>
                      <div className="booking-result-times">
                        <div>
                          <strong>{item.departure}</strong>
                          <span>Departure / Start</span>
                        </div>
                        <div className="booking-duration">
                          <span>────────</span>
                          <small>{item.duration}</small>
                        </div>
                        <div>
                          <strong>{item.arrival}</strong>
                          <span>Arrival / End</span>
                        </div>
                      </div>
                      <p className="booking-seat-info">
                        {item.seats} sample places / rooms shown
                      </p>
                    </div>
                  </div>

                  <div className="booking-result-action">
                    <span className="booking-price">
                      {item.price === 0
                        ? "Reservation"
                        : `${item.currency} ${item.price.toLocaleString()}`}
                    </span>
                    <small>
                      {item.price === 0 ? "Price at venue" : "Illustrative price"}
                    </small>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedResult(item);
                        setSelectedSeats([]);
                      }}
                    >
                      View Details →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {selectedResult && !bookingMessage && (
            <div className="booking-detail-card">
              <p className="booking-eyebrow">OPTION DETAILS</p>
              <h3>{selectedResult.name}</h3>
              <p>{selectedResult.type}</p>

              <div className="booking-detail-grid">
                <div><span>Starting time</span><strong>{selectedResult.departure}</strong></div>
                <div><span>Ending time</span><strong>{selectedResult.arrival}</strong></div>
                <div><span>Duration</span><strong>{selectedResult.duration}</strong></div>
                <div><span>Sample price</span><strong>{selectedResult.currency} {selectedResult.price}</strong></div>
                <div><span>From</span><strong>{searchData.from || "As selected"}</strong></div>
                <div><span>Destination</span><strong>{searchData.to}</strong></div>
              </div>

              {needsSeatSelection && (
                <div className="booking-seat-section">
                  <h4>Select your seats</h4>
                  <p>Select {searchData.travellers} seat(s). Green indicates a sample selectable seat.</p>
                  <div className="booking-seat-grid">
                    {Array.from({ length: 32 }, (_, index) => {
                      const seat = `S${index + 1}`;
                      const occupied = [3, 8, 13, 19, 25].includes(index);
                      const selected = selectedSeats.includes(seat);

                      return (
                        <button
                          type="button"
                          key={seat}
                          disabled={occupied}
                          className={`booking-seat ${occupied ? "occupied" : ""} ${selected ? "selected" : ""}`}
                          onClick={() => handleSeatToggle(seat)}
                        >
                          {seat}
                        </button>
                      );
                    })}
                  </div>
                  <p className="booking-selected-count">
                    Selected: {selectedSeats.length} / {searchData.travellers}
                  </p>
                </div>
              )}

              <form className="booking-passenger-form" onSubmit={handleBookingRequest}>
                <h4>Passenger / Guest Details</h4>
                <div className="booking-form-grid">
                  <div className="booking-field">
                    <label>Full name</label>
                    <input required value={passengerName} onChange={(e) => setPassengerName(e.target.value)} placeholder="Enter full name" />
                  </div>
                  <div className="booking-field">
                    <label>Email address</label>
                    <input required type="email" value={passengerEmail} onChange={(e) => setPassengerEmail(e.target.value)} placeholder="Enter email" />
                  </div>
                  <div className="booking-field">
                    <label>Phone number</label>
                    <input required type="tel" value={passengerPhone} onChange={(e) => setPassengerPhone(e.target.value)} placeholder="Include country code" />
                  </div>
                </div>

                <div className="booking-demo-notice">
                  Demo only: submitting this form will not charge you or create a real reservation.
                </div>

                <button className="booking-search-button" type="submit">
                  Continue with Demo Booking →
                </button>
              </form>
            </div>
          )}

          {bookingMessage && (
            <div className="booking-confirmation">
              <span>✓</span>
              <h3>Demo booking flow completed</h3>
              <p>{bookingMessage}</p>
              <button
                type="button"
                className="booking-search-button"
                onClick={() => {
                  setBookingMessage("");
                  setSelectedResult(null);
                  setSelectedSeats([]);
                  setPassengerName("");
                  setPassengerEmail("");
                  setPassengerPhone("");
                }}
              >
                Back to Results
              </button>
            </div>
          )}
        </section>
      )}

      <footer className="booking-footer">
        <p>LOKHVIHAR · Explore the world, your way.</p>
        <span>Prices and availability are subject to provider confirmation.</span>
      </footer>
    </main>
  );
}

export default BookingsPage;
