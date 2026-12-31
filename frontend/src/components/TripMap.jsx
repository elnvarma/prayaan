import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const GEO_CACHE_KEY = "lokhvihar-geo-cache";

const readGeoCache = () => {
  try {
    return JSON.parse(sessionStorage.getItem(GEO_CACHE_KEY) || "{}");
  } catch {
    return {};
  }
};

const writeGeoCache = (cache) => {
  try {
    sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* ignore storage quota */
  }
};

const buildPopupElement = (stop, destination) => {
  const wrap = document.createElement("div");
  wrap.className = "trip-map-popup";

  const meta = document.createElement("span");
  meta.className = "trip-map-popup-meta";
  meta.textContent = `Day ${stop.dayNumber} · Stop ${stop.stopIndex + 1}${stop.time ? ` · ${stop.time}` : ""}`;
  wrap.appendChild(meta);

  const title = document.createElement("strong");
  title.className = "trip-map-popup-title";
  title.textContent = stop.name;
  wrap.appendChild(title);

  if (stop.duration) {
    const dur = document.createElement("span");
    dur.className = "trip-map-popup-dur";
    dur.textContent = stop.duration;
    wrap.appendChild(dur);
  }

  const link = document.createElement("a");
  link.className = "trip-map-popup-link";
  link.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${stop.name} ${destination}`)}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Navigate in Google Maps ↗";
  wrap.appendChild(link);

  return wrap;
};

const buildDirectionsUrl = (stops, destination) => {
  if (stops.length === 0) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;
  }
  if (stops.length === 1) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${stops[0].name}, ${destination}`)}`;
  }
  const origin = encodeURIComponent(`${stops[0].name}, ${destination}`);
  const dest = encodeURIComponent(`${stops[stops.length - 1].name}, ${destination}`);
  const middle = stops.slice(1, -1).slice(0, 8);
  let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}`;
  if (middle.length > 0) {
    url += `&waypoints=${middle.map((s) => encodeURIComponent(`${s.name}, ${destination}`)).join("%7C")}`;
  }
  return url;
};

function TripMap({ destination, days }) {
  const [selectedDay, setSelectedDay] = useState("all");
  const [cityCenter, setCityCenter] = useState(null);
  const [coordsMap, setCoordsMap] = useState({});
  const [isGeocoding, setIsGeocoding] = useState(false);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const markersByIdRef = useRef({});

  const allStops = useMemo(() => {
    const list = [];
    (days || []).forEach((day, dIdx) => {
      const dayNumber = day.day_number || dIdx + 1;
      (day.stops || []).forEach((stop, sIdx) => {
        if (!stop?.name) return;
        list.push({
          id: `d${dayNumber}-s${sIdx}-${stop.name}`,
          dayNumber,
          stopIndex: sIdx,
          orderNumber: list.length + 1,
          name: stop.name,
          searchQuery: stop.search_query || "",
          time: stop.time || "",
          duration: stop.duration || "",
        });
      });
    });
    return list;
  }, [days]);

  const visibleStops = useMemo(() => {
    if (selectedDay === "all") return allStops;
    return allStops.filter((stop) => String(stop.dayNumber) === String(selectedDay));
  }, [allStops, selectedDay]);

  const visibleStopsKey = visibleStops.map((s) => s.id).join("|");

  // Geocode destination city & visible stops (cached in sessionStorage)
  useEffect(() => {
    if (!destination) return undefined;

    let cancelled = false;
    const controller = new AbortController();
    const cache = readGeoCache();
    const destQuery = String(destination).split(",")[0].trim();

    async function geocodeStops() {
      setIsGeocoding(true);
      let baseCoords = cache[`city:${destQuery.toLowerCase()}`] || null;

      if (!baseCoords && destQuery.length >= 2) {
        try {
          const res = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destQuery)}&count=1&language=en&format=json`,
            { signal: controller.signal }
          );
          if (res.ok) {
            const json = await res.json();
            const place = json.results?.[0];
            if (place) {
              baseCoords = [place.latitude, place.longitude];
              cache[`city:${destQuery.toLowerCase()}`] = baseCoords;
              writeGeoCache(cache);
            }
          }
        } catch (err) {
          if (err.name === "AbortError") return;
        }
      }

      if (!cancelled && baseCoords) {
        setCityCenter(baseCoords);
      }

      // Limit Nominatim requests to max 12 stops per view to stay polite & responsive
      const targets = visibleStops.slice(0, 12);
      const updates = {};

      for (const stop of targets) {
        if (cancelled) break;
        const lookupText = (stop.searchQuery || stop.name || "").trim();
        const cacheKey = `stop:${destQuery.toLowerCase()}:${lookupText.toLowerCase()}`;
        if (cache[cacheKey] !== undefined) {
          if (cache[cacheKey]) updates[stop.id] = cache[cacheKey];
          continue;
        }

        try {
          const query = `${lookupText}, ${destQuery}`;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
            {
              signal: controller.signal,
              headers: { Accept: "application/json" },
            }
          );
          if (res.ok) {
            const json = await res.json();
            const item = json?.[0];
            if (item) {
              const pair = [Number(item.lat), Number(item.lon)];
              if (Number.isFinite(pair[0]) && Number.isFinite(pair[1])) {
                cache[cacheKey] = pair;
                updates[stop.id] = pair;
              } else {
                cache[cacheKey] = null;
              }
            } else {
              cache[cacheKey] = null;
            }
            writeGeoCache(cache);
          }
        } catch (err) {
          if (err.name === "AbortError") return;
        }

        if (!cancelled && Object.keys(updates).length > 0) {
          setCoordsMap((prev) => ({ ...prev, ...updates }));
        }
      }

      if (!cancelled) {
        if (Object.keys(updates).length > 0) {
          setCoordsMap((prev) => ({ ...prev, ...updates }));
        }
        setIsGeocoding(false);
      }
    }

    geocodeStops();

    return () => {
      cancelled = true;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destination, visibleStopsKey]);

  // Initialize Leaflet map instance once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: [20.5937, 78.9629], // India fallback until geocoded
      zoom: 5,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Draw markers and dashed route line whenever coords or filter changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    markersByIdRef.current = {};

    const plotted = visibleStops
      .map((stop) => ({ stop, coords: coordsMap[stop.id] }))
      .filter((entry) => Array.isArray(entry.coords));

    if (plotted.length > 0) {
      const latLngs = plotted.map((entry) => entry.coords);

      if (latLngs.length >= 2) {
        L.polyline(latLngs, {
          color: "#c49a62",
          weight: 3.5,
          opacity: 0.9,
          dashArray: "7 7",
        }).addTo(layerGroup);
      }

      plotted.forEach(({ stop, coords }, idx) => {
        const badgeNum = selectedDay === "all" ? idx + 1 : stop.stopIndex + 1;
        const icon = L.divIcon({
          className: "trip-map-pin-wrap",
          html: `<div class="trip-map-pin">${badgeNum}</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -14],
        });

        const marker = L.marker(coords, { icon })
          .bindPopup(buildPopupElement(stop, destination))
          .addTo(layerGroup);

        markersByIdRef.current[stop.id] = marker;
      });

      const bounds = L.latLngBounds(latLngs);
      if (plotted.length === 1) {
        map.setView(latLngs[0], 13, { animate: true });
      } else {
        map.fitBounds(bounds, { padding: [42, 42], maxZoom: 14 });
      }
    } else if (cityCenter) {
      const cityIcon = L.divIcon({
        className: "trip-map-pin-wrap",
        html: `<div class="trip-map-pin city">★</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      L.marker(cityCenter, { icon: cityIcon })
        .bindPopup(`<strong>${destination}</strong>`)
        .addTo(layerGroup);
      map.setView(cityCenter, 11, { animate: true });
    }
  }, [visibleStops, coordsMap, cityCenter, selectedDay, destination]);

  const handleFocusStop = (stop) => {
    const map = mapInstanceRef.current;
    const marker = markersByIdRef.current[stop.id];
    const coords = coordsMap[stop.id];
    if (map && marker && coords) {
      map.setView(coords, 14, { animate: true });
      marker.openPopup();
    } else {
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${stop.name} ${destination}`)}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
  };

  if (!destination || allStops.length === 0) return null;

  const plottedCount = visibleStops.filter((stop) => coordsMap[stop.id]).length;
  const directionsUrl = buildDirectionsUrl(visibleStops, destination);

  return (
    <div className="trip-map-card no-print">
      <div className="trip-map-header">
        <div>
          <p className="tagline">INTERACTIVE ROUTE MAP</p>
          <h3>Explore {destination} on Map</h3>
          <p className="trip-map-sub">
            {isGeocoding
              ? `Locating stops on map (${plottedCount}/${visibleStops.length})...`
              : plottedCount > 0
                ? `${plottedCount} of ${visibleStops.length} stops pinned · Tap any pin for Google Maps directions`
                : `Showing ${destination} area · Tap any stop below to open in Google Maps`}
          </p>
        </div>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="trip-map-gmaps-btn"
        >
          Full Route in Google Maps ↗
        </a>
      </div>

      {days.length > 1 && (
        <div className="trip-map-tabs" role="tablist" aria-label="Filter map by day">
          <button
            type="button"
            className={selectedDay === "all" ? "active" : ""}
            onClick={() => setSelectedDay("all")}
          >
            All Days ({allStops.length})
          </button>
          {days.map((day, idx) => {
            const num = day.day_number || idx + 1;
            return (
              <button
                key={num}
                type="button"
                className={String(selectedDay) === String(num) ? "active" : ""}
                onClick={() => setSelectedDay(String(num))}
              >
                Day {num}
              </button>
            );
          })}
        </div>
      )}

      <div className="trip-map-canvas" ref={mapContainerRef} />

      <div className="trip-map-stop-chips">
        {visibleStops.map((stop, idx) => {
          const isPinned = Boolean(coordsMap[stop.id]);
          const num = selectedDay === "all" ? idx + 1 : stop.stopIndex + 1;
          return (
            <button
              key={stop.id}
              type="button"
              className={`trip-map-chip ${isPinned ? "pinned" : ""}`}
              onClick={() => handleFocusStop(stop)}
              title={isPinned ? "Focus on map" : "Open in Google Maps"}
            >
              <span className="trip-map-chip-num">{num}</span>
              <span className="trip-map-chip-name">{stop.name}</span>
              {!isPinned && <span className="trip-map-chip-ext">↗</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default TripMap;
