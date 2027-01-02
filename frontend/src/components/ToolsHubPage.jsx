import { useEffect, useMemo, useRef, useState } from "react";
import { postAiApi } from "../utils/api";
import { trackEvent } from "../utils/analytics";
import { SmartPlanCards } from "./AiSmartOutput";
import { stripMarkdown } from "../utils/aiMarkdown";
import { ALL_WORLD_COUNTRIES, getRideAppsForCountry } from "../data/worldCountries";
import CountryPickerPopover from "./CountryPickerPopover";
import MonetizationStrip from "./MonetizationStrip";

const CHILL_SAVE_KEY = "lokhvihar-last-chill-plan-v1";

function loadSavedChill() {
  try {
    const raw = JSON.parse(localStorage.getItem(CHILL_SAVE_KEY) || "null");
    return raw && typeof raw === "object" && raw.hangoutResult ? raw : null;
  } catch {
    return null;
  }
}

function formatPlaceType(osmValue = "") {
  const v = String(osmValue || "").toLowerCase();
  if (v.includes("village") || v.includes("hamlet")) return "Village";
  if (v.includes("town") || v.includes("suburb") || v.includes("locality")) return "Town";
  if (v.includes("city")) return "City";
  if (v.includes("district") || v.includes("county")) return "District";
  return "Place";
}

function ToolsHubPage({ onPlanPreset, onNavigate, onToast }) {
  const [savedInitial] = useState(() => loadSavedChill());
  const [countryCode, setCountryCode] = useState(() => savedInitial?.countryCode || "IN");

  const selectedCountry = useMemo(
    () => ALL_WORLD_COUNTRIES.find((c) => c.code === countryCode) || ALL_WORLD_COUNTRIES[0],
    [countryCode]
  );

  const [hangoutCity, setHangoutCity] = useState(
    () =>
      savedInitial?.hangoutCity ||
      ALL_WORLD_COUNTRIES.find((c) => c.code === "IN")?.defaultCity ||
      "Vijayawada"
  );
  const [placeContext, setPlaceContext] = useState(() => savedInitial?.placeContext || "");
  const [placeSuggestions, setPlaceSuggestions] = useState([]);
  const [placeSuggestOpen, setPlaceSuggestOpen] = useState(false);
  const [placeSuggestLoading, setPlaceSuggestLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const skipNextSuggestRef = useRef(false);
  const suggestWrapRef = useRef(null);

  const [hangoutBudget, setHangoutBudget] = useState(
    () =>
      savedInitial?.hangoutBudget ||
      ALL_WORLD_COUNTRIES.find((c) => c.code === "IN")?.defaultBudget ||
      "500"
  );
  const [hangoutSlot, setHangoutSlot] = useState(
    () => savedInitial?.hangoutSlot || "Evening (4 PM – 9 PM)"
  );
  const [hangoutVibe, setHangoutVibe] = useState(
    () => savedInitial?.hangoutVibe || "Cafes & Street Food"
  );
  const [hangoutResult, setHangoutResult] = useState(() => savedInitial?.hangoutResult || "");
  const [planSavedAt, setPlanSavedAt] = useState(() => savedInitial?.savedAt || "");
  const [hangoutLoading, setHangoutLoading] = useState(false);

  // Auto-save latest Weekend Chill plan on device so users can revisit on Saturday!
  useEffect(() => {
    try {
      if (hangoutResult) {
        const ts = planSavedAt || new Date().toISOString();
        localStorage.setItem(
          CHILL_SAVE_KEY,
          JSON.stringify({
            countryCode,
            hangoutCity,
            placeContext,
            hangoutBudget,
            hangoutSlot,
            hangoutVibe,
            hangoutResult,
            savedAt: ts,
          })
        );
      }
    } catch {
      // ignore storage errors
    }
  }, [countryCode, hangoutCity, placeContext, hangoutBudget, hangoutSlot, hangoutVibe, hangoutResult, planSavedAt]);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (suggestWrapRef.current && !suggestWrapRef.current.contains(e.target)) {
        setPlaceSuggestOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Worldwide real-time city / town / village autocomplete (OpenStreetMap Photon, free & no key)
  useEffect(() => {
    if (skipNextSuggestRef.current) {
      skipNextSuggestRef.current = false;
      return undefined;
    }
    const q = hangoutCity.trim();
    if (q.length < 2 || !placeSuggestOpen) {
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setPlaceSuggestLoading(true);
      const searchQuery = `${q}, ${selectedCountry.name}`;
      fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(searchQuery)}&limit=8&lang=en`,
        { signal: controller.signal }
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const features = Array.isArray(data?.features) ? data.features : [];
          const seen = new Set();
          const mapped = [];
          for (const f of features) {
            const p = f?.properties || {};
            const name = p.name || p.city || p.town || p.village || "";
            if (!name) continue;
            const countryIso = String(p.countrycode || "").toUpperCase();
            const state = p.state || p.county || p.district || "";
            const dedupeKey = `${name.toLowerCase()}|${state.toLowerCase()}|${countryIso}`;
            if (seen.has(dedupeKey)) continue;
            seen.add(dedupeKey);
            mapped.push({
              name,
              type: formatPlaceType(p.osm_value || p.type),
              state,
              country: p.country || selectedCountry.name,
              countryCode: countryIso,
            });
          }
          // Prefer exact matches inside the selected country first
          mapped.sort((a, b) => {
            const aMatch = a.countryCode === selectedCountry.code ? 0 : 1;
            const bMatch = b.countryCode === selectedCountry.code ? 0 : 1;
            return aMatch - bMatch;
          });
          setPlaceSuggestions(mapped.slice(0, 7));
        })
        .catch(() => {
          // Fail silently; user can still type any village/town freely
        })
        .finally(() => setPlaceSuggestLoading(false));
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [hangoutCity, placeSuggestOpen, selectedCountry.code, selectedCountry.name]);

  const handleSelectCountry = (country) => {
    skipNextSuggestRef.current = true;
    setCountryCode(country.code);
    setHangoutCity(country.defaultCity);
    setPlaceContext("");
    setPlaceSuggestions([]);
    setPlaceSuggestOpen(false);
    setHangoutBudget(country.defaultBudget);
    setHangoutResult("");
    trackEvent("weekend_chill_country", { country: country.code });
  };

  const handlePickPlace = (place) => {
    skipNextSuggestRef.current = true;
    setHangoutCity(place.name);
    setPlaceContext([place.type, place.state].filter(Boolean).join(" · "));
    setPlaceSuggestOpen(false);
    setPlaceSuggestions([]);
    if (place.countryCode && place.countryCode !== selectedCountry.code) {
      const matchedCountry = ALL_WORLD_COUNTRIES.find((c) => c.code === place.countryCode);
      if (matchedCountry) {
        setCountryCode(matchedCountry.code);
        setHangoutBudget(matchedCountry.defaultBudget);
      }
    }
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      onToast?.("GPS location is not supported on this browser.", "warning");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14&addressdetails=1`
          );
          const data = res.ok ? await res.json() : null;
          const addr = data?.address || {};
          const rawDetectedName =
            addr.village ||
            addr.hamlet ||
            addr.town ||
            addr.suburb ||
            addr.city ||
            addr.county ||
            addr.state_district ||
            "";
          const detectedName = rawDetectedName
            .replace(/^ward\s*\d+\s*[-–,]?\s*/i, "")
            .trim();
          const detectedState = addr.state || addr.county || "";
          const detectedIso = String(addr.country_code || "").toUpperCase();

          if (detectedIso) {
            const matchedCountry = ALL_WORLD_COUNTRIES.find((c) => c.code === detectedIso);
            if (matchedCountry) {
              setCountryCode(matchedCountry.code);
              setHangoutBudget(matchedCountry.defaultBudget);
            }
          }

          if (detectedName) {
            skipNextSuggestRef.current = true;
            setHangoutCity(detectedName);
            const labelType = addr.village || addr.hamlet
              ? "Village"
              : addr.town || addr.suburb
              ? "Town"
              : "City";
            setPlaceContext([labelType, detectedState].filter(Boolean).join(" · "));
            setPlaceSuggestOpen(false);
            onToast?.(`Detected: ${detectedName}${detectedState ? `, ${detectedState}` : ""}`, "success");
          } else {
            onToast?.("Location found — type your exact village/town name manually.", "info");
          }
        } catch {
          onToast?.("Could not detect town name. Please type it manually.", "warning");
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        onToast?.("Location permission denied — type any city, town or village manually.", "warning");
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  const activePlaceLabel = useMemo(() => {
    const cityClean = hangoutCity.trim() || selectedCountry.defaultCity;
    return `${cityClean}, ${selectedCountry.name}`;
  }, [hangoutCity, selectedCountry.defaultCity, selectedCountry.name]);

  const rideApps = useMemo(
    () => getRideAppsForCountry(selectedCountry, hangoutCity.trim() || selectedCountry.defaultCity),
    [selectedCountry, hangoutCity]
  );

  const hyperLocalCards = useMemo(() => {
    const place = hangoutCity.trim() || selectedCountry.defaultCity;
    const full = `${place}, ${selectedCountry.name}`;
    const q = (term) =>
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${term} near ${full}`)}`;
    return [
      { icon: "☕", title: "Cafes & Tea Stalls", desc: `Find open cafes, bakeries & chill tea spots near ${place}.`, url: q("cafes tea stalls bakery") },
      { icon: "🍛", title: "Local Food & Tiffins", desc: `Street food, family restaurants & local meals in ${place}.`, url: q("restaurants street food tiffin") },
      { icon: "🛒", title: "Grocery & Kirana Shops", desc: `Nearest supermarkets, general stores & instant snacks in ${place}.`, url: q("grocery store supermarket general store") },
      { icon: "🌅", title: "Parks, Lakes & Views", desc: `Sunset points, walking spots, lakes & hangout places near ${place}.`, url: q("park lake viewpoint tourist places") },
      { icon: "🛕", title: "Temples & Landmarks", desc: `Peaceful temples, heritage spots & evening visit places near ${place}.`, url: q("temple landmarks evening places") },
      { icon: "🎬", title: "Movies & Fun Spots", desc: `Cinema halls, malls, gaming & weekend entertainment near ${place}.`, url: q("cinema theatre movie hall mall") },
    ];
  }, [hangoutCity, selectedCountry.defaultCity, selectedCountry.name]);

  const generateHangoutPlan = async (e) => {
    e.preventDefault();
    const cityClean = hangoutCity.trim();
    if (!cityClean) {
      onToast?.("Enter any city, town or village first!", "warning");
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
      const contextLine = placeContext ? ` (${placeContext})` : "";
      const prompt = `Create a fun, realistic Weekend Chill hangout plan specifically for ${cityClean}${contextLine}, ${selectedCountry.name} for ${hangoutSlot} with a budget around ${budgetLabel} per person. Vibe: ${hangoutVibe}. Use local currency (${selectedCountry.currency}) for every cost estimate.\n\nImportant: Do NOT use markdown tables (no |---|). If ${cityClean} is a small town or village, focus on genuine local vibes — popular tea/tiffin stalls, local bakeries, temples, lakes/parks, markets, scenic spots, and if needed 1–2 realistic nearby town spots within 5–15 km (clearly label distance). Do NOT invent big metro malls or mix places from faraway cities.\n\nFormat strictly as bullet stops:\n**Weekend Chill Plan – ${cityClean}, ${selectedCountry.name} (${hangoutSlot})**\n*(All prices are rough estimates)*\n\nFor each of 4 to 5 stops:\n- **START TIME – END TIME | Real Spot or Place Type (${cityClean} / nearby area)**\n  - *What to try:* concise local food/tea/cafe/activity items\n  - *Cost:* ${selectedCountry.currency}XXX\n\nThen include:\n**Total Approx. Cost:** ${selectedCountry.currency}XXX – ${selectedCountry.currency}XXX\n**Quick tips:**\n- 3 concise practical local tips (mention verifying opening hours on Google Maps, local auto/bus/bike options, and a vegetarian/budget option).`;
      const data = await postAiApi("chat", { message: prompt, history: [] }, { timeoutMs: 45000 });
      const reply = data?.reply || "Unable to generate Weekend Chill plan right now.";
      setHangoutResult(reply);
      setPlanSavedAt(new Date().toISOString());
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
          100% FREE FOREVER · ALL {ALL_WORLD_COUNTRIES.length} COUNTRIES · CITIES, TOWNS &amp; VILLAGES
        </p>
        <h1>Weekend Chill</h1>
        <p>
          Works everywhere — big metros, small towns &amp; villages worldwide. Auto-detect
          your GPS location or search any place to get hangout plans, nearby Google Maps
          spots &amp; local instant delivery apps.
        </p>
      </div>

      <div className="booking-content tools-hub-content">
        {/* MAIN WEEKEND CHILL PLANNER PANEL */}
        <div className="tools-panel">
          <div className="tools-panel-head">
            <div>
              <p className="booking-eyebrow">
                {selectedCountry.code} · {selectedCountry.name.toUpperCase()} · {selectedCountry.currencyCode}
                {placeContext ? ` · ${placeContext.toUpperCase()}` : ""}
              </p>
              <h2>Plan Your Weekend Chill</h2>
            </div>
            <div className="chill-head-actions">
              <CountryPickerPopover
                selectedCountry={selectedCountry}
                onSelectCountry={handleSelectCountry}
              />

              <button
                type="button"
                className="tools-small-btn"
                onClick={handleUseMyLocation}
                disabled={gpsLoading}
              >
                {gpsLoading ? "Detecting GPS..." : "📍 Use My Location"}
              </button>
              <button
                type="button"
                className="tools-small-btn"
                onClick={() => onNavigate?.("quick")}
              >
                ⚡ Quick Apps
              </button>
              <button
                type="button"
                className="tools-small-btn gold"
                onClick={() =>
                  onPlanPreset?.({
                    destination: activePlaceLabel,
                  })
                }
              >
                Multi-Day Trip →
              </button>
            </div>
          </div>

          {/* Popular City Quick-Chips */}
          <div className="chill-city-chips" aria-label="Popular cities">
            <span className="chill-chip-label">Quick picks:</span>
            {selectedCountry.cities.map((c) => (
              <button
                key={c}
                type="button"
                className={`tools-pill ${hangoutCity.toLowerCase() === c.toLowerCase() ? "active" : ""}`}
                onClick={() => {
                  skipNextSuggestRef.current = true;
                  setHangoutCity(c);
                  setPlaceContext("");
                  setPlaceSuggestOpen(false);
                }}
              >
                {c}
              </button>
            ))}
          </div>

          <form className="tools-hangout-form" onSubmit={generateHangoutPlan} style={{ marginTop: 14 }}>
            <div className="tools-grid-2">
              <div className="booking-field chill-place-field" ref={suggestWrapRef}>
                <label htmlFor="hangout-city">
                  City, Town or Village in {selectedCountry.name}
                </label>
                <input
                  id="hangout-city"
                  value={hangoutCity}
                  autoComplete="off"
                  onFocus={() => {
                    if (hangoutCity.trim().length >= 2) setPlaceSuggestOpen(true);
                  }}
                  onChange={(e) => {
                    setHangoutCity(e.target.value);
                    setPlaceContext("");
                    setPlaceSuggestOpen(e.target.value.trim().length >= 2);
                  }}
                  placeholder={`Type any village, town or city in ${selectedCountry.name}...`}
                />
                {placeSuggestOpen && (placeSuggestLoading || placeSuggestions.length > 0) && (
                  <div className="chill-suggest-dropdown" role="listbox" aria-label="Matching places">
                    {placeSuggestLoading && placeSuggestions.length === 0 ? (
                      <div className="chill-suggest-empty">Searching cities, towns &amp; villages...</div>
                    ) : (
                      placeSuggestions.map((pl, i) => (
                        <button
                          key={`${pl.name}-${pl.state}-${i}`}
                          type="button"
                          className="chill-suggest-item"
                          onClick={() => handlePickPlace(pl)}
                        >
                          <div className="chill-suggest-main">
                            <strong>{pl.name}</strong>
                            <small>
                              {[pl.state, pl.country].filter(Boolean).join(", ")}
                            </small>
                          </div>
                          <span className="chill-suggest-badge">{pl.type}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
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
                  <option>Local Tea Stalls, Parks &amp; Village Vibes</option>
                  <option>Friends Fun, Movies &amp; Mall</option>
                  <option>Sunset Views, Lake &amp; Walk</option>
                  <option>Couple Date Evening</option>
                  <option>Temples, Heritage &amp; Peaceful Evening</option>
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
            <>
              <div className="chill-saved-bar">
                <span>
                  ✓ Auto-saved on your device
                  {planSavedAt
                    ? ` · ${new Date(planSavedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}`
                    : ""}
                </span>
                <button
                  type="button"
                  className="tools-link-danger"
                  onClick={() => {
                    setHangoutResult("");
                    setPlanSavedAt("");
                    try {
                      localStorage.removeItem(CHILL_SAVE_KEY);
                    } catch {
                      // ignore
                    }
                  }}
                >
                  Clear Saved Plan
                </button>
              </div>
              <SmartPlanCards
              markdown={hangoutResult}
              title={`${hangoutCity}, ${selectedCountry.name} — ${hangoutVibe}`}
              city={activePlaceLabel}
              budget={`${selectedCountry.currency}${hangoutBudget}`}
              slot={hangoutSlot}
              vibe={hangoutVibe}
              onPlanFullTrip={() => onPlanPreset?.({ destination: activePlaceLabel })}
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
            </>
          )}
        </div>

        {/* QUICK RIDES: RAPIDO, UBER, OLA & GLOBAL COUNTRY-WISE RIDES */}
        <div className="tools-panel chill-apps-panel">
          <div className="tools-panel-head">
            <div>
              <p className="booking-eyebrow">
                {selectedCountry.code} · GET AROUND {hangoutCity.trim().toUpperCase() || selectedCountry.defaultCity.toUpperCase()}
              </p>
              <h2>Quick Rides &amp; Local Transit</h2>
            </div>
          </div>

          <div className="chill-rides-grid">
            {rideApps.map((ride) => (
              <article key={ride.name} className="chill-app-card chill-ride-card">
                <div className="chill-app-top">
                  <div
                    className="chill-app-avatar"
                    style={{ background: ride.color, color: ride.text || "#ffffff" }}
                    aria-hidden="true"
                  >
                    {ride.name
                      .split(/\s+/)
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="chill-app-title">
                    <h3>{ride.name}</h3>
                    <span className="tools-badge">{ride.badge}</span>
                  </div>
                </div>
                <p className="tools-ideas">{ride.desc}</p>
                <a
                  href={ride.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="booking-portal-cta"
                  onClick={() =>
                    trackEvent("weekend_ride_clicked", {
                      country: selectedCountry.code,
                      ride: ride.name,
                    })
                  }
                >
                  {ride.name.includes("Maps")
                    ? "Find Nearby Stands ↗"
                    : `Book on ${ride.name} ↗`}
                </a>
              </article>
            ))}
          </div>
        </div>

        {/* HYPER-LOCAL NEARBY SPOTS (WORKS IN EVERY TOWN & VILLAGE WORLDWIDE!) */}
        <div className="tools-panel chill-apps-panel">
          <div className="tools-panel-head">
            <div>
              <p className="booking-eyebrow">
                LIVE ON GOOGLE MAPS · WORKS IN EVERY TOWN &amp; VILLAGE
              </p>
              <h2>Nearby Right Around {hangoutCity.trim() || selectedCountry.defaultCity}</h2>
            </div>
          </div>

          <div className="chill-nearby-grid">
            {hyperLocalCards.map((item) => (
              <a
                key={item.title}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="chill-nearby-card"
              >
                <span className="chill-nearby-icon" aria-hidden="true">{item.icon}</span>
                <div className="chill-nearby-body">
                  <strong>{item.title}</strong>
                  <small>{item.desc}</small>
                </div>
                <span className="chill-nearby-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
          <div className="tools-guide-footer">
            <button
              type="button"
              className="booking-search-button"
              onClick={() => onNavigate?.("quick")}
            >
              ⚡ Open Instant Grocery, Food &amp; Outing Apps →
            </button>
          </div>
        </div>

        <MonetizationStrip
          city={hangoutCity.trim() || selectedCountry.defaultCity}
          country={selectedCountry.name}
          page="tools"
          onNavigate={onNavigate}
        />
      </div>

      <div className="booking-footer">
        <p>LOKHVIHAR</p>
        <span>Explore the world. Chill locally. Travel better.</span>
      </div>
    </section>
  );
}

export default ToolsHubPage;
