import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const QUICK_CATEGORIES = [
  { id: "bike rental", label: "Bike Rentals", icon: "🏍️" },
  { id: "car rental", label: "Car Rentals", icon: "🚗" },
  { id: "tourist attractions", label: "Attractions", icon: "📍" },
  { id: "restaurants", label: "Restaurants", icon: "🍽️" },
  { id: "hotels", label: "Hotels", icon: "🏨" },
  { id: "hospitals", label: "Hospitals", icon: "🏥" },
  { id: "atm", label: "ATMs", icon: "🏧" },
  { id: "petrol pump", label: "Fuel", icon: "⛽" },
  { id: "railway station", label: "Stations", icon: "🚆" },
];

const buildPopupNode = (titleText, subtitleText, mapsUrl) => {
  const wrap = document.createElement("div");
  wrap.className = "trip-map-popup";

  const title = document.createElement("strong");
  title.className = "trip-map-popup-title";
  title.textContent = titleText;
  wrap.appendChild(title);

  if (subtitleText) {
    const sub = document.createElement("span");
    sub.className = "trip-map-popup-dur";
    sub.textContent = subtitleText;
    wrap.appendChild(sub);
  }

  const link = document.createElement("a");
  link.className = "trip-map-popup-link";
  link.href = mapsUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Open in Google Maps ↗";
  wrap.appendChild(link);

  return wrap;
};

const geocodePlaces = async (query, limit = 6, nearCoords = null) => {
  let url = `https://nominatim.openstreetmap.org/search?format=json&limit=${limit}&q=${encodeURIComponent(query)}`;
  if (nearCoords) {
    // ~18km bounding box around user GPS coordinates
    const delta = 0.16;
    const left = nearCoords.lon - delta;
    const right = nearCoords.lon + delta;
    const top = nearCoords.lat + delta;
    const bottom = nearCoords.lat - delta;
    url += `&viewbox=${left},${top},${right},${bottom}&bounded=1`;
  }
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("Unable to search location right now.");
  const list = await res.json();
  return (list || []).map((item, idx) => ({
    id: `${item.place_id || idx}-${item.lat}-${item.lon}`,
    name: item.name || item.display_name?.split(",")[0] || query,
    address: item.display_name || "",
    lat: Number(item.lat),
    lon: Number(item.lon),
  }));
};

function MapsPage({ defaultFrom = "", defaultTo = "", onToast }) {
  const [mode, setMode] = useState("explore"); // "explore" | "directions"
  const [searchQuery, setSearchQuery] = useState(defaultTo || "Hyderabad");
  const [activePlace, setActivePlace] = useState(defaultTo || "Hyderabad");
  const [userCoords, setUserCoords] = useState(null);
  const [activeNearbyLabel, setActiveNearbyLabel] = useState("");
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [routeFrom, setRouteFrom] = useState(defaultFrom || "");
  const [routeTo, setRouteTo] = useState(defaultTo || "");
  const [routePoints, setRoutePoints] = useState(null);
  const [isRouting, setIsRouting] = useState(false);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const markersRef = useRef({});

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: [17.385, 78.4867], // Hyderabad default
      zoom: 11,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  const plotResultsOnMap = (items) => {
    const map = mapInstanceRef.current;
    const layer = layerGroupRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markersRef.current = {};

    const valid = items.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon));
    if (valid.length === 0) return;

    valid.forEach((place, idx) => {
      const icon = L.divIcon({
        className: "trip-map-pin-wrap",
        html: `<div class="trip-map-pin">${idx + 1}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -14],
      });
      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.lat},${place.lon}`)}`;
      const marker = L.marker([place.lat, place.lon], { icon })
        .bindPopup(buildPopupNode(place.name, place.address, mapsUrl))
        .addTo(layer);
      markersRef.current[place.id] = marker;
    });

    if (valid.length === 1) {
      map.setView([valid[0].lat, valid[0].lon], 13, { animate: true });
      markersRef.current[valid[0].id]?.openPopup();
    } else {
      const bounds = L.latLngBounds(valid.map((p) => [p.lat, p.lon]));
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 14 });
    }
  };

  // Load initial place once
  useEffect(() => {
    let cancelled = false;
    async function loadInitial() {
      const initial = (defaultTo || "Hyderabad").trim();
      setIsSearching(true);
      try {
        const items = await geocodePlaces(initial, 5);
        if (!cancelled) {
          setResults(items);
          plotResultsOnMap(items);
        }
      } catch {
        /* fail silently on initial load */
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }
    loadInitial();
    return () => {
      cancelled = true;
    };
  }, [defaultTo]);

  const handleExploreSearch = async (event, overrideQuery, nearCoords = null) => {
    if (event) event.preventDefault();
    const query = (overrideQuery ?? searchQuery).trim();
    if (!query) {
      onToast?.("Please enter a city, place or attraction.");
      return;
    }

    setIsSearching(true);
    setRoutePoints(null);
    try {
      const items = await geocodePlaces(query, 8, nearCoords);
      if (items.length === 0) {
        setResults([]);
        onToast?.(
          nearCoords
            ? `No nearby OpenStreetMap results for "${query}". Try the Google Maps nearby button below.`
            : `No map results found for "${query}".`,
          "error"
        );
        return;
      }
      setResults(items);
      if (!overrideQuery) {
        setActivePlace(query);
        setActiveNearbyLabel("");
      }
      plotResultsOnMap(items);
    } catch {
      onToast?.("Map search failed. Please try again.", "error");
    } finally {
      setIsSearching(false);
    }
  };

  const handleCategoryClick = (categoryQuery) => {
    if (userCoords) {
      setActiveNearbyLabel(categoryQuery);
      handleExploreSearch(null, categoryQuery, userCoords);
      return;
    }
    const city = (activePlace || searchQuery || "Hyderabad").split(",")[0].trim();
    setActiveNearbyLabel(categoryQuery);
    handleExploreSearch(null, `${categoryQuery} in ${city}`);
  };

  const runWithGps = (onCoords) => {
    if (userCoords) {
      onCoords(userCoords);
      return;
    }
    if (!navigator.geolocation) {
      onToast?.("GPS location is not supported on this browser.", "error");
      return;
    }
    onToast?.("Getting your GPS location...", "info");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        setUserCoords(coords);
        onCoords(coords);
      },
      () => {
        onToast?.("Location permission denied. Please allow GPS or search any city above.", "error");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleMyLocation = () => {
    runWithGps((coords) => {
      const me = {
        id: "my-location",
        name: "Your Current Location",
        address: `${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}`,
        lat: coords.lat,
        lon: coords.lon,
      };
      setResults([me]);
      setRoutePoints(null);
      setActiveNearbyLabel("");
      plotResultsOnMap([me]);
      onToast?.("GPS locked! Tap Nearby Bikes or Cars to search around you.", "success");
    });
  };

  const handleNearbyRentalGps = (rentalType) => {
    const query = rentalType === "bike" ? "bike rental" : "car rental";
    runWithGps((coords) => {
      setActiveNearbyLabel(query);
      handleExploreSearch(null, query, coords);
    });
  };

  const handleFocusResult = (place) => {
    const map = mapInstanceRef.current;
    const marker = markersRef.current[place.id];
    if (map && marker) {
      map.setView([place.lat, place.lon], 15, { animate: true });
      marker.openPopup();
    }
  };

  const handleRouteSearch = async (event) => {
    event.preventDefault();
    if (!routeFrom.trim() || !routeTo.trim()) {
      onToast?.("Please enter both starting location and destination.");
      return;
    }

    setIsRouting(true);
    try {
      const [fromList, toList] = await Promise.all([
        geocodePlaces(routeFrom.trim(), 1),
        geocodePlaces(routeTo.trim(), 1),
      ]);
      const start = fromList[0];
      const end = toList[0];
      if (!start || !end) {
        onToast?.("Could not locate one of those places. Try adding city/country.", "error");
        return;
      }

      setRoutePoints({ start, end });
      const map = mapInstanceRef.current;
      const layer = layerGroupRef.current;
      if (!map || !layer) return;

      layer.clearLayers();
      markersRef.current = {};

      const startIcon = L.divIcon({
        className: "trip-map-pin-wrap",
        html: `<div class="trip-map-pin">A</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });
      const endIcon = L.divIcon({
        className: "trip-map-pin-wrap",
        html: `<div class="trip-map-pin city">B</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      L.polyline(
        [
          [start.lat, start.lon],
          [end.lat, end.lon],
        ],
        { color: "#c49a62", weight: 4, dashArray: "8 8" }
      ).addTo(layer);

      L.marker([start.lat, start.lon], { icon: startIcon })
        .bindPopup(
          buildPopupNode(
            `Start: ${start.name}`,
            start.address,
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${start.lat},${start.lon}`)}`
          )
        )
        .addTo(layer);

      L.marker([end.lat, end.lon], { icon: endIcon })
        .bindPopup(
          buildPopupNode(
            `Destination: ${end.name}`,
            end.address,
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${end.lat},${end.lon}`)}`
          )
        )
        .addTo(layer);

      map.fitBounds(
        L.latLngBounds([
          [start.lat, start.lon],
          [end.lat, end.lon],
        ]),
        { padding: [52, 52], maxZoom: 13 }
      );
    } catch {
      onToast?.("Unable to calculate map route right now.", "error");
    } finally {
      setIsRouting(false);
    }
  };

  const distanceKm = routePoints
    ? (() => {
        const R = 6371;
        const dLat = ((routePoints.end.lat - routePoints.start.lat) * Math.PI) / 180;
        const dLon = ((routePoints.end.lon - routePoints.start.lon) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos((routePoints.start.lat * Math.PI) / 180) *
            Math.cos((routePoints.end.lat * Math.PI) / 180) *
            Math.sin(dLon / 2) ** 2;
        return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
      })()
    : null;

  const googleDirectionsUrl =
    routeFrom.trim() && routeTo.trim()
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(routeFrom.trim())}&destination=${encodeURIComponent(routeTo.trim())}`
      : null;

  return (
    <section className="booking-page maps-page">
      <div className="booking-hero">
        <p className="booking-eyebrow">EXPLORE THE WORLD</p>
        <h1>Interactive Maps</h1>
        <p>Search destinations, nearby places, hotels, restaurants and routes directly inside LOKHVIHAR.</p>
      </div>

      <div className="maps-workspace">
        <div className="maps-sidebar">
          <div className="maps-mode-tabs" role="tablist">
            <button
              type="button"
              className={mode === "explore" ? "active" : ""}
              onClick={() => setMode("explore")}
            >
              Explore Places
            </button>
            <button
              type="button"
              className={mode === "directions" ? "active" : ""}
              onClick={() => setMode("directions")}
            >
              Route Directions
            </button>
          </div>

          {mode === "explore" && (
            <>
              <form className="maps-search-form" onSubmit={handleExploreSearch}>
                <input
                  type="text"
                  placeholder="Search city, temple, beach, hotel..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" disabled={isSearching}>
                  {isSearching ? "..." : "Search"}
                </button>
              </form>

              <button
                type="button"
                className="maps-locate-btn"
                onClick={handleMyLocation}
              >
                {userCoords
                  ? `✓ GPS Active (${userCoords.lat.toFixed(2)}, ${userCoords.lon.toFixed(2)})`
                  : "◎ Use My Current Location (GPS)"}
              </button>

              <div className="maps-nearby-rentals">
                <button
                  type="button"
                  onClick={() => handleNearbyRentalGps("bike")}
                >
                  🏍️ Nearby Bike Rentals
                </button>
                <button
                  type="button"
                  onClick={() => handleNearbyRentalGps("car")}
                >
                  🚗 Nearby Car Rentals
                </button>
              </div>

              {activeNearbyLabel && (
                <a
                  href={
                    userCoords
                      ? `https://www.google.com/maps/search/${encodeURIComponent(activeNearbyLabel)}/@${userCoords.lat},${userCoords.lon},13z`
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activeNearbyLabel} in ${activePlace}`)}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="maps-gmaps-nearby-link"
                >
                  See all {activeNearbyLabel} in Google Maps ↗
                </a>
              )}

              <div className="maps-quick-cats">
                {QUICK_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryClick(cat.id)}
                  >
                    <span>{cat.icon}</span> {cat.label}
                  </button>
                ))}
              </div>

              <div className="maps-results-list">
                {isSearching && (
                  <p className="maps-empty-note">Searching places on OpenStreetMap...</p>
                )}
                {!isSearching && results.length === 0 && (
                  <p className="maps-empty-note">Search any place above to drop pins on the map.</p>
                )}
                {!isSearching &&
                  results.map((place, idx) => (
                    <article className="maps-result-item" key={place.id}>
                      <button
                        type="button"
                        className="maps-result-main"
                        onClick={() => handleFocusResult(place)}
                      >
                        <span className="maps-result-num">{idx + 1}</span>
                        <div>
                          <strong>{place.name}</strong>
                          <small>{place.address}</small>
                        </div>
                      </button>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.lat},${place.lon}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="maps-result-gmaps"
                        title="Open in Google Maps"
                      >
                        ↗
                      </a>
                    </article>
                  ))}
              </div>
            </>
          )}

          {mode === "directions" && (
            <form className="maps-route-form" onSubmit={handleRouteSearch}>
              <div className="auth-field">
                <label htmlFor="map-from">Starting Location (A)</label>
                <input
                  id="map-from"
                  type="text"
                  placeholder="e.g. Hyderabad"
                  value={routeFrom}
                  onChange={(e) => setRouteFrom(e.target.value)}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="map-to">Destination (B)</label>
                <input
                  id="map-to"
                  type="text"
                  placeholder="e.g. Goa"
                  value={routeTo}
                  onChange={(e) => setRouteTo(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="booking-search-button" style={{ marginTop: 4 }} disabled={isRouting}>
                {isRouting ? "Finding Route..." : "Show Route on Map →"}
              </button>

              {routePoints && (
                <div className="maps-route-summary">
                  <strong>
                    {routePoints.start.name} → {routePoints.end.name}
                  </strong>
                  <span>Approx. straight-line distance: ~{distanceKm} km</span>
                  {googleDirectionsUrl && (
                    <a
                      href={googleDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="trip-map-gmaps-btn"
                      style={{ marginTop: 10, justifyContent: "center" }}
                    >
                      Turn-by-Turn in Google Maps ↗
                    </a>
                  )}
                </div>
              )}
            </form>
          )}
        </div>

        <div className="maps-main-view">
          <div className="maps-full-canvas" ref={mapContainerRef} />
          <p className="maps-attribution-note">
            Free interactive maps powered by OpenStreetMap &amp; Leaflet. Use the Google Maps link on any pin for live traffic &amp; turn-by-turn navigation.
          </p>
        </div>
      </div>
    </section>
  );
}

export default MapsPage;
