import { useMemo, useState } from "react";
import { postAiApi } from "../utils/api";
import { trackEvent } from "../utils/analytics";
import { SmartPlanCards } from "./AiSmartOutput";
import { stripMarkdown } from "../utils/aiMarkdown";
import { APP_FILTERS } from "../data/weekendCountries";
import {
  ALL_WORLD_COUNTRIES,
  POPULAR_COUNTRY_CODES,
  WORLD_REGIONS,
} from "../data/worldCountries";

function ToolsHubPage({ onPlanPreset, onNavigate, onToast }) {
  const [countryCode, setCountryCode] = useState("IN");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("All");

  const selectedCountry = useMemo(
    () => ALL_WORLD_COUNTRIES.find((c) => c.code === countryCode) || ALL_WORLD_COUNTRIES[0],
    [countryCode]
  );

  const popularCountries = useMemo(
    () =>
      POPULAR_COUNTRY_CODES.map((code) =>
        ALL_WORLD_COUNTRIES.find((c) => c.code === code)
      ).filter(Boolean),
    []
  );

  const filteredWorldCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    return ALL_WORLD_COUNTRIES.filter((c) => {
      if (regionFilter !== "All" && c.region !== regionFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.defaultCity.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.code.toLowerCase() === q
      );
    });
  }, [countrySearch, regionFilter]);

  const [hangoutCity, setHangoutCity] = useState(
    () => ALL_WORLD_COUNTRIES.find((c) => c.code === "IN")?.defaultCity || "Vijayawada"
  );
  const [hangoutBudget, setHangoutBudget] = useState(
    () => ALL_WORLD_COUNTRIES.find((c) => c.code === "IN")?.defaultBudget || "500"
  );
  const [hangoutSlot, setHangoutSlot] = useState("Evening (4 PM – 9 PM)");
  const [hangoutVibe, setHangoutVibe] = useState("Cafes & Street Food");
  const [hangoutResult, setHangoutResult] = useState("");
  const [hangoutLoading, setHangoutLoading] = useState(false);
  const [appFilter, setAppFilter] = useState("all");

  const handleSelectCountry = (country) => {
    setCountryCode(country.code);
    setHangoutCity(country.defaultCity);
    setHangoutBudget(country.defaultBudget);
    setHangoutResult("");
    setAppFilter("all");
    setPickerOpen(false);
    setCountrySearch("");
    trackEvent("weekend_chill_country", { country: country.code });
  };

  const visibleApps = useMemo(() => {
    if (appFilter === "all") return selectedCountry.apps;
    return selectedCountry.apps.filter((app) => app.type === appFilter);
  }, [selectedCountry, appFilter]);

  const generateHangoutPlan = async (e) => {
    e.preventDefault();
    const cityClean = hangoutCity.trim();
    if (!cityClean) {
      onToast?.("Enter your city first!", "warning");
      return;
    }
    setHangoutLoading(true);
    setHangoutResult("");
    trackEvent("hangout_plan_generated", {
      country: selectedCountry.code,
      city: cityClean,
      vibe: hangoutVibe,
    });
    try {
      const budgetLabel = `${selectedCountry.currency}${hangoutBudget}`;
      const prompt = `Create a fun, realistic Weekend Chill hangout plan strictly inside ${cityClean}, ${selectedCountry.name} (do NOT mix neighborhoods from other cities or countries) for ${hangoutSlot} with a budget around ${budgetLabel} per person. Vibe: ${hangoutVibe}. Use local currency (${selectedCountry.currency}) for every cost estimate.\n\nFormat strictly as:\n**Weekend Chill Plan – ${cityClean}, ${selectedCountry.name} (${hangoutSlot})**\n*(All prices are rough estimates)*\n\nFor each of 4 to 5 stops:\n- **START TIME – END TIME | Real Spot Name (Neighborhood inside ${cityClean})**\n  - *What to try:* concise local food/cafe/activity items\n  - *Cost:* ${selectedCountry.currency}XXX\n\nThen include:\n**Total Approx. Cost:** ${selectedCountry.currency}XXX – ${selectedCountry.currency}XXX\n**Quick tips:**\n- 3 concise practical local tips (including a vegetarian/budget option tip if relevant).`;
      const data = await postAiApi("chat", { message: prompt, history: [] }, { timeoutMs: 45000 });
      setHangoutResult(data?.reply || "Unable to generate Weekend Chill plan right now.");
    } catch (err) {
      onToast?.(err?.message || "Unable to generate Weekend Chill plan.", "error");
    } finally {
      setHangoutLoading(false);
    }
  };

  const copyPlainText = async (raw, label) => {
    try {
      await navigator.clipboard.writeText(stripMarkdown(raw));
      onToast?.(`${label} copied!`, "success");
    } catch {
      onToast?.("Unable to copy automatically.", "warning");
    }
  };

  return (
    <section className="booking-page tools-hub-page">
      <div className="booking-hero">
        <p className="booking-eyebrow">
          GLOBAL HANGOUT &amp; INSTANT DELIVERY HUB · {ALL_WORLD_COUNTRIES.length} COUNTRIES
        </p>
        <h1>Weekend Chill</h1>
        <p>
          Choose any country in the world to plan smart evening cafe hangouts, street-food
          walks, and jump straight into local instant-grocery, food delivery &amp; dining apps.
        </p>
      </div>

      <div className="booking-content tools-hub-content">
        {/* WORLDWIDE COUNTRY PICKER */}
        <div className="chill-country-bar-wrap">
          <div className="chill-country-bar" role="tablist" aria-label="Popular countries">
            {popularCountries.map((country) => (
              <button
                key={country.code}
                type="button"
                role="tab"
                aria-selected={countryCode === country.code}
                className={`chill-country-pill ${countryCode === country.code ? "active" : ""}`}
                onClick={() => handleSelectCountry(country)}
              >
                <span aria-hidden="true">{country.flag}</span>
                <span>{country.name}</span>
              </button>
            ))}

            <button
              type="button"
              className={`chill-country-pill all-btn ${pickerOpen ? "active" : ""}`}
              onClick={() => setPickerOpen((prev) => !prev)}
            >
              <span aria-hidden="true">🌍</span>
              <span>
                {pickerOpen
                  ? "Close Countries ▴"
                  : `All ${ALL_WORLD_COUNTRIES.length} Countries ▾`}
              </span>
            </button>
          </div>

          {pickerOpen && (
            <div className="chill-world-drawer">
              <div className="chill-world-controls">
                <input
                  type="search"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder="Search any country or city (e.g. Nepal, Brazil, Qatar, Italy, Kenya...)"
                  aria-label="Search world countries"
                  autoFocus
                />
                <div className="smart-filters" role="group" aria-label="Filter by region">
                  {WORLD_REGIONS.map((region) => (
                    <button
                      key={region}
                      type="button"
                      className={`smart-filter-btn ${regionFilter === region ? "active" : ""}`}
                      onClick={() => setRegionFilter(region)}
                    >
                      {region}
                    </button>
                  ))}
                </div>
              </div>

              <div className="chill-world-count">
                Showing <strong>{filteredWorldCountries.length}</strong> of{" "}
                <strong>{ALL_WORLD_COUNTRIES.length}</strong> countries worldwide
              </div>

              <div className="chill-world-grid">
                {filteredWorldCountries.length === 0 ? (
                  <p className="tools-empty">No countries match "{countrySearch}".</p>
                ) : (
                  filteredWorldCountries.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      className={`chill-world-item ${countryCode === c.code ? "active" : ""}`}
                      onClick={() => handleSelectCountry(c)}
                    >
                      <span className="chill-world-flag" aria-hidden="true">{c.flag}</span>
                      <span className="chill-world-meta">
                        <strong>{c.name}</strong>
                        <small>{c.region} · {c.currencyCode}</small>
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* MAIN WEEKEND CHILL PLANNER PANEL */}
        <div className="tools-panel">
          <div className="tools-panel-head">
            <div>
              <p className="booking-eyebrow">
                {selectedCountry.flag} {selectedCountry.name.toUpperCase()} · {selectedCountry.currency.trim()} BUDGET
              </p>
              <h2>Plan Your Weekend Chill</h2>
            </div>
            <button
              type="button"
              className="tools-small-btn gold"
              onClick={() =>
                onPlanPreset?.({
                  destination: `${hangoutCity.trim() || selectedCountry.defaultCity}, ${selectedCountry.name}`,
                })
              }
            >
              Plan Multi-Day Trip →
            </button>
          </div>

          {/* Popular City Quick-Chips */}
          <div className="chill-city-chips" aria-label="Popular cities">
            <span className="chill-chip-label">Popular cities:</span>
            {selectedCountry.cities.map((c) => (
              <button
                key={c}
                type="button"
                className={`tools-pill ${hangoutCity.toLowerCase() === c.toLowerCase() ? "active" : ""}`}
                onClick={() => setHangoutCity(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <form className="tools-hangout-form" onSubmit={generateHangoutPlan} style={{ marginTop: 14 }}>
            <div className="tools-grid-2">
              <div className="booking-field">
                <label htmlFor="hangout-city">City in {selectedCountry.name}</label>
                <input
                  id="hangout-city"
                  value={hangoutCity}
                  onChange={(e) => setHangoutCity(e.target.value)}
                  placeholder={`e.g. ${selectedCountry.cities.slice(0, 3).join(", ")}`}
                />
              </div>
              <div className="booking-field">
                <label htmlFor="hangout-budget">
                  Budget Per Person ({selectedCountry.currency.trim()})
                </label>
                <select
                  id="hangout-budget"
                  value={hangoutBudget}
                  onChange={(e) => setHangoutBudget(e.target.value)}
                >
                  {selectedCountry.budgets.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="booking-field">
                <label htmlFor="hangout-slot">Time Slot</label>
                <select
                  id="hangout-slot"
                  value={hangoutSlot}
                  onChange={(e) => setHangoutSlot(e.target.value)}
                >
                  <option>Evening (4 PM – 9 PM)</option>
                  <option>Half-Day Morning (8 AM – 1 PM)</option>
                  <option>Full Day Chill (10 AM – 8 PM)</option>
                  <option>Late Night Food &amp; Drive (7 PM – 11:30 PM)</option>
                </select>
              </div>
              <div className="booking-field">
                <label htmlFor="hangout-vibe">Chill Vibe</label>
                <select
                  id="hangout-vibe"
                  value={hangoutVibe}
                  onChange={(e) => setHangoutVibe(e.target.value)}
                >
                  <option>Cafes &amp; Street Food</option>
                  <option>Friends Fun, Movies &amp; Mall</option>
                  <option>Sunset Views, Lake &amp; Walk</option>
                  <option>Couple Date Evening</option>
                  <option>Local Markets &amp; Desserts</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="booking-search-button"
              disabled={hangoutLoading}
            >
              {hangoutLoading
                ? `Planning ${hangoutCity || selectedCountry.defaultCity} Weekend Chill...`
                : `Generate ${hangoutCity || selectedCountry.defaultCity} Weekend Chill →`}
            </button>
          </form>

          {hangoutResult && (
            <SmartPlanCards
              markdown={hangoutResult}
              title={`${hangoutCity}, ${selectedCountry.name} — ${hangoutVibe}`}
              city={`${hangoutCity.trim()}, ${selectedCountry.name}`}
              budget={`${selectedCountry.currency}${hangoutBudget}`}
              slot={hangoutSlot}
              vibe={hangoutVibe}
              onPlanFullTrip={() =>
                onPlanPreset?.({
                  destination: `${hangoutCity.trim()}, ${selectedCountry.name}`,
                })
              }
              quickLinks={
                <div className="tools-quick-links">
                  {selectedCountry.apps.slice(0, 3).map((app) => (
                    <a
                      key={app.name}
                      href={app.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {app.name} ↗
                    </a>
                  ))}
                  <button
                    type="button"
                    className="smart-icon-btn"
                    onClick={() => copyPlainText(hangoutResult, "Weekend Chill plan")}
                  >
                    Copy Plan
                  </button>
                  <button
                    type="button"
                    className="results-action-btn whatsapp"
                    onClick={() =>
                      window.open(
                        `https://wa.me/?text=${encodeURIComponent(
                          `${selectedCountry.flag} ${hangoutCity} Weekend Chill Plan (${hangoutVibe}):\n\n${stripMarkdown(hangoutResult)}\n\nPlan yours on LOKHVIHAR: https://prayaan-chi.vercel.app/#tools`
                        )}`,
                        "_blank",
                        "noopener,noreferrer"
                      )
                    }
                  >
                    Share on WhatsApp ↗
                  </button>
                </div>
              }
            />
          )}
        </div>

        {/* COUNTRY-SPECIFIC INSTANT DELIVERY, GROCERY & DINING APPS */}
        <div className="tools-panel chill-apps-panel">
          <div className="tools-panel-head">
            <div>
              <p className="booking-eyebrow">
                {selectedCountry.flag} LOCAL ESSENTIALS IN {selectedCountry.name.toUpperCase()}
              </p>
              <h2>Instant Grocery, Food &amp; Outing Apps</h2>
            </div>
            <div className="smart-filters" role="group" aria-label="Filter local apps">
              {APP_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`smart-filter-btn ${appFilter === f.id ? "active" : ""}`}
                  onClick={() => setAppFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="chill-apps-grid">
            {visibleApps.map((app) => (
              <article key={app.name} className="chill-app-card">
                <div className="chill-app-top">
                  <div
                    className="chill-app-avatar"
                    style={{ background: app.color }}
                    aria-hidden="true"
                  >
                    {app.name
                      .split(/\s+/)
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="chill-app-title">
                    <h3>{app.name}</h3>
                    <span className="tools-badge">{app.badge}</span>
                  </div>
                </div>
                <p className="tools-ideas">{app.desc}</p>
                <a
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="booking-portal-cta"
                  onClick={() =>
                    trackEvent("weekend_app_clicked", {
                      country: selectedCountry.code,
                      app: app.name,
                    })
                  }
                >
                  Open {app.name} ↗
                </a>
              </article>
            ))}
          </div>

          <div className="tools-guide-footer">
            <button
              type="button"
              className="booking-search-button"
              onClick={() => onNavigate?.("bookings")}
            >
              Need Flights, Hotels or Cabs? Explore 109 Booking Portals →
            </button>
          </div>
        </div>
      </div>

      <div className="booking-footer">
        <p>LOKHVIHAR</p>
        <span>Explore the world. Chill locally. Travel better.</span>
      </div>
    </section>
  );
}

export default ToolsHubPage;
