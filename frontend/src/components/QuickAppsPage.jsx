import { useEffect, useMemo, useRef, useState } from "react";
import { trackEvent } from "../utils/analytics";
import { APP_FILTERS } from "../data/weekendCountries";
import { ALL_WORLD_COUNTRIES } from "../data/worldCountries";
import CountryPickerPopover from "./CountryPickerPopover";

const SAVED_LOC_KEY = "lokhvihar-last-quick-location-v1";

function loadSavedLocation() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_LOC_KEY) || "null");
    return raw && typeof raw === "object" && raw.place ? raw : null;
  } catch {
    return null;
  }
}

function formatPlaceType(osmValue = "") {
  const v = String(osmValue || "").toLowerCase();
  if (v.includes("village") || v.includes("hamlet")) return "Village";
  if (v.includes("town") || v.includes("suburb") || v.includes("locality")) return "Town";
  if (v.includes("city")) return "City";
  return "Place";
}

function QuickAppsPage({ onNavigate, onToast }) {
  const [savedLoc] = useState(() => loadSavedLocation());
  const [countryCode, setCountryCode] = useState(() => savedLoc?.countryCode || "IN");
  const [appFilter, setAppFilter] = useState("all");
  const [placeInput, setPlaceInput] = useState(
    () =>
      savedLoc?.place ||
      ALL_WORLD_COUNTRIES.find((c) => c.code === "IN")?.defaultCity ||
      "Vijayawada"
  );
  const [placeContext, setPlaceContext] = useState(() => savedLoc?.state || "");
  const [pincode, setPincode] = useState(() => savedLoc?.pincode || "");
  const [pinCopied, setPinCopied] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const skipNextRef = useRef(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    try {
      if (placeInput.trim()) {
        localStorage.setItem(
          SAVED_LOC_KEY,
          JSON.stringify({
            countryCode,
            place: placeInput.trim(),
            state: placeContext,
            pincode,
          })
        );
      }
    } catch {
      // ignore storage errors
    }
  }, [countryCode, placeInput, placeContext, pincode]);

  const selectedCountry = useMemo(
    () => ALL_WORLD_COUNTRIES.find((c) => c.code === countryCode) || ALL_WORLD_COUNTRIES[0],
    [countryCode]
  );

  useEffect(() => {
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setSuggestOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  useEffect(() => {
    if (skipNextRef.current) {
      skipNextRef.current = false;
      return undefined;
    }
    const q = placeInput.trim();
    if (q.length < 2 || !suggestOpen) return undefined;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(`${q}, ${selectedCountry.name}`)}&limit=6&lang=en`,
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
            const iso = String(p.countrycode || "").toUpperCase();
            const state = p.state || p.county || "";
            const key = `${name.toLowerCase()}|${state.toLowerCase()}|${iso}`;
            if (seen.has(key)) continue;
            seen.add(key);
            mapped.push({
              name,
              type: formatPlaceType(p.osm_value || p.type),
              state,
              country: p.country || selectedCountry.name,
              countryCode: iso,
            });
          }
          mapped.sort(
            (a, b) =>
              (a.countryCode === selectedCountry.code ? 0 : 1) -
              (b.countryCode === selectedCountry.code ? 0 : 1)
          );
          setSuggestions(mapped.slice(0, 6));
        })
        .catch(() => {});
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [placeInput, suggestOpen, selectedCountry.code, selectedCountry.name]);

  const handleSelectCountry = (country) => {
    skipNextRef.current = true;
    setCountryCode(country.code);
    setPlaceInput(country.defaultCity);
    setPlaceContext("");
    setPincode("");
    setSuggestions([]);
    setSuggestOpen(false);
    setAppFilter("all");
    trackEvent("quick_apps_country", { country: country.code });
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
          const rawName =
            addr.village || addr.hamlet || addr.town || addr.suburb || addr.city || addr.county || "";
          const detectedName = rawName.replace(/^ward\s*\d+\s*[-–,]?\s*/i, "").trim();
          const detectedIso = String(addr.country_code || "").toUpperCase();
          const detectedPostcode = String(addr.postcode || "").trim();
          if (detectedIso) {
            const matched = ALL_WORLD_COUNTRIES.find((c) => c.code === detectedIso);
            if (matched) setCountryCode(matched.code);
          }
          if (detectedPostcode) {
            setPincode(detectedPostcode);
          }
          if (detectedName) {
            skipNextRef.current = true;
            setPlaceInput(detectedName);
            setPlaceContext(addr.state || addr.county || "");
            setSuggestOpen(false);
            onToast?.(
              `Saved: ${detectedName}${detectedPostcode ? ` (${detectedPostcode})` : ""}`,
              "success"
            );
          }
        } catch {
          onToast?.("Could not detect town name. Type it manually.", "warning");
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        onToast?.("Location permission denied.", "warning");
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  const visibleApps = useMemo(() => {
    if (appFilter === "all") return selectedCountry.apps;
    return selectedCountry.apps.filter((app) => app.type === appFilter);
  }, [selectedCountry, appFilter]);

  const activePlace = placeInput.trim() || selectedCountry.defaultCity;

  const nearbyEssentialLinks = useMemo(() => {
    const full = `${activePlace}, ${selectedCountry.name}`;
    const q = (term) =>
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${term} near ${full}`)}`;
    return [
      { icon: "🛒", title: "Supermarkets & Kirana", desc: `Open grocery & daily needs stores near ${activePlace}.`, url: q("supermarket grocery kirana store") },
      { icon: "💊", title: "Pharmacy & Medical", desc: `Nearest 24/7 chemist & medical shops in ${activePlace}.`, url: q("pharmacy medical store") },
      { icon: "🥐", title: "Bakery & Snacks", desc: `Fresh bakeries, sweets & snack shops around ${activePlace}.`, url: q("bakery sweets snacks") },
      { icon: "🍛", title: "Local Food & Tiffins", desc: `Open restaurants, hotels & tiffins near ${activePlace}.`, url: q("restaurant tiffin street food") },
    ];
  }, [activePlace, selectedCountry.name]);

  return (
    <section className="booking-page quick-apps-page">
      <div className="booking-hero">
        <p className="booking-eyebrow">
          100% FREE FOREVER · ALL {ALL_WORLD_COUNTRIES.length} COUNTRIES · INSTANT GROCERY, FOOD &amp; DINING
        </p>
        <h1>Quick Apps</h1>
        <p>
          Jump straight into Zepto, Blinkit, Swiggy Instamart, Zomato &amp; local instant
          delivery apps for any country — plus live nearby Google Maps stores for small towns &amp; villages.
        </p>
      </div>

      <div className="booking-content tools-hub-content">
        <div className="tools-panel">
          <div className="tools-panel-head">
            <div>
              <p className="booking-eyebrow">
                {selectedCountry.code} · {selectedCountry.name.toUpperCase()}
                {placeContext ? ` · ${placeContext.toUpperCase()}` : ""}
              </p>
              <h2>Instant Grocery, Food &amp; Outing Apps</h2>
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
                className="tools-small-btn gold"
                onClick={() => onNavigate?.("tools")}
              >
                ☕ Weekend Chill →
              </button>
            </div>
          </div>

          {/* Filter Pills + Optional Town/Village Box */}
          <div className="quick-controls-row">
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

            <div className="chill-place-field quick-place-input" ref={wrapRef}>
              <input
                value={placeInput}
                autoComplete="off"
                onFocus={() => {
                  if (placeInput.trim().length >= 2) setSuggestOpen(true);
                }}
                onChange={(e) => {
                  setPlaceInput(e.target.value);
                  setPlaceContext("");
                  setSuggestOpen(e.target.value.trim().length >= 2);
                }}
                placeholder={`Filter nearby town/village in ${selectedCountry.name}...`}
                aria-label="City, town or village for nearby stores"
              />
              {suggestOpen && suggestions.length > 0 && (
                <div className="chill-suggest-dropdown" role="listbox">
                  {suggestions.map((pl, idx) => (
                    <button
                      key={`${pl.name}-${idx}`}
                      type="button"
                      className="chill-suggest-item"
                      onClick={() => {
                        skipNextRef.current = true;
                        setPlaceInput(pl.name);
                        setPlaceContext(pl.state || "");
                        setSuggestOpen(false);
                        if (pl.countryCode && pl.countryCode !== selectedCountry.code) {
                          const matched = ALL_WORLD_COUNTRIES.find((c) => c.code === pl.countryCode);
                          if (matched) setCountryCode(matched.code);
                        }
                      }}
                    >
                      <div className="chill-suggest-main">
                        <strong>{pl.name}</strong>
                        <small>{[pl.state, pl.country].filter(Boolean).join(", ")}</small>
                      </div>
                      <span className="chill-suggest-badge">{pl.type}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="quick-saved-loc-bar">
            <span>
              📍 Active location: <strong>{activePlace}</strong>
              {pincode ? <> · Pincode: <strong>{pincode}</strong></> : null}
              <small> (auto-saved on this device)</small>
            </span>
            <button
              type="button"
              className="tools-small-btn gold"
              onClick={async () => {
                const textToCopy = pincode || `${activePlace}, ${selectedCountry.name}`;
                try {
                  await navigator.clipboard.writeText(textToCopy);
                  setPinCopied(true);
                  onToast?.(
                    pincode
                      ? `Copied pincode ${pincode} — paste inside Blinkit / Zepto!`
                      : `Copied ${activePlace}!`,
                    "success"
                  );
                  setTimeout(() => setPinCopied(false), 2200);
                } catch {
                  onToast?.("Unable to copy automatically.", "warning");
                }
              }}
            >
              {pinCopied
                ? "Copied ✓"
                : pincode
                ? `Copy Pincode (${pincode})`
                : "Copy Area"}
            </button>
          </div>

          <p className="chill-coverage-note" style={{ marginTop: 10 }}>
            Note: External apps (Blinkit, Zepto, Swiggy) only need your address set{" "}
            <strong>once inside their app</strong> (privacy blocks auto-fill from other sites).
            In smaller towns &amp; villages, the <strong>Open Local Stores Near {activePlace}</strong> Google Maps cards below already use your exact location!
          </p>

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
                    trackEvent("quick_app_clicked", {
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
        </div>

        {/* HYPER-LOCAL STORES FOR SMALL TOWNS & VILLAGES */}
        <div className="tools-panel chill-apps-panel">
          <div className="tools-panel-head">
            <div>
              <p className="booking-eyebrow">
                WORKS IN EVERY TOWN &amp; VILLAGE · LIVE GOOGLE MAPS
              </p>
              <h2>Open Local Stores Near {activePlace}</h2>
            </div>
          </div>

          <div className="chill-nearby-grid">
            {nearbyEssentialLinks.map((item) => (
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
              onClick={() => onNavigate?.("bookings")}
            >
              Explore All 109 Booking Portals →
            </button>
          </div>
        </div>
      </div>

      <div className="booking-footer">
        <p>LOKHVIHAR</p>
        <span>Explore the world. Shop &amp; chill locally. Travel better.</span>
      </div>
    </section>
  );
}

export default QuickAppsPage;
