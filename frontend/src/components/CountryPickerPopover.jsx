import { useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_WORLD_COUNTRIES,
  POPULAR_COUNTRY_CODES,
  WORLD_REGIONS,
} from "../data/worldCountries";

function CountryPickerPopover({ selectedCountry, onSelectCountry }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("All");
  const pickerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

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

  const handlePick = (country) => {
    onSelectCountry(country);
    setPickerOpen(false);
    setCountrySearch("");
  };

  return (
    <div className="chill-country-picker" ref={pickerRef}>
      <button
        type="button"
        className={`chill-country-trigger ${pickerOpen ? "open" : ""}`}
        onClick={() => setPickerOpen((prev) => !prev)}
        aria-expanded={pickerOpen}
        aria-haspopup="dialog"
      >
        <span className="chill-iso-badge">{selectedCountry.code}</span>
        <span className="chill-trigger-name">{selectedCountry.name}</span>
        <span className="chill-trigger-caret" aria-hidden="true">
          {pickerOpen ? "▴" : "▾"}
        </span>
      </button>

      {pickerOpen && (
        <div className="chill-world-popover" role="dialog" aria-label="Choose country">
          <div className="chill-popover-head">
            <strong>Select Country ({ALL_WORLD_COUNTRIES.length})</strong>
            <button
              type="button"
              className="chill-popover-close"
              onClick={() => setPickerOpen(false)}
              aria-label="Close country picker"
            >
              ×
            </button>
          </div>

          <input
            type="search"
            value={countrySearch}
            onChange={(e) => setCountrySearch(e.target.value)}
            placeholder="Search country or city..."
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

          {!countrySearch.trim() && regionFilter === "All" && (
            <div className="chill-popover-popular">
              <span className="chill-chip-label">Popular:</span>
              <div className="chill-popover-popular-list">
                {popularCountries.slice(0, 8).map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    className={`tools-pill ${selectedCountry.code === c.code ? "active" : ""}`}
                    onClick={() => handlePick(c)}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="chill-world-count">
            Showing <strong>{filteredWorldCountries.length}</strong> of{" "}
            <strong>{ALL_WORLD_COUNTRIES.length}</strong> countries
          </div>

          <div className="chill-world-grid">
            {filteredWorldCountries.length === 0 ? (
              <p className="tools-empty">No countries match "{countrySearch}".</p>
            ) : (
              filteredWorldCountries.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  className={`chill-world-item ${selectedCountry.code === c.code ? "active" : ""}`}
                  onClick={() => handlePick(c)}
                >
                  <span className="chill-iso-badge sm">{c.code}</span>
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
  );
}

export default CountryPickerPopover;
