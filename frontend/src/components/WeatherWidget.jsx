import { useEffect, useState } from "react";

const WEATHER_LABELS = {
  0: { label: "Clear sky", icon: "☀️" },
  1: { label: "Mainly clear", icon: "🌤️" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Foggy", icon: "🌫️" },
  48: { label: "Rime fog", icon: "🌫️" },
  51: { label: "Light drizzle", icon: "🌦️" },
  53: { label: "Drizzle", icon: "🌦️" },
  55: { label: "Heavy drizzle", icon: "🌧️" },
  61: { label: "Light rain", icon: "🌧️" },
  63: { label: "Rain", icon: "🌧️" },
  65: { label: "Heavy rain", icon: "🌧️" },
  71: { label: "Light snow", icon: "❄️" },
  73: { label: "Snow", icon: "❄️" },
  75: { label: "Heavy snow", icon: "❄️" },
  80: { label: "Rain showers", icon: "🌦️" },
  81: { label: "Moderate showers", icon: "🌧️" },
  82: { label: "Heavy showers", icon: "⛈️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
  96: { label: "Thunderstorm", icon: "⛈️" },
  99: { label: "Heavy storm", icon: "⛈️" },
};

const getWeatherMeta = (code) =>
  WEATHER_LABELS[code] || { label: "Fair", icon: "🌤️" };

const formatShortDay = (isoDate) => {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
  });
};

function WeatherWidget({ destination }) {
  const [state, setState] = useState({ status: "idle", data: null });

  useEffect(() => {
    const query = String(destination || "").split(",")[0].trim();
    if (query.length < 2) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function fetchWeather() {
      setState({ status: "loading", data: null });
      try {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`,
          { signal: controller.signal }
        );
        if (!geoRes.ok) throw new Error("Geocoding failed");
        const geoJson = await geoRes.json();
        const place = geoJson.results?.[0];
        if (!place) {
          if (!cancelled) setState({ status: "empty", data: null });
          return;
        }

        const forecastRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`,
          { signal: controller.signal }
        );
        if (!forecastRes.ok) throw new Error("Forecast failed");
        const forecast = await forecastRes.json();

        if (!cancelled) {
          setState({
            status: "ready",
            data: {
              placeName: `${place.name}${place.country_code ? `, ${place.country_code}` : ""}`,
              current: forecast.current,
              daily: forecast.daily,
            },
          });
        }
      } catch (err) {
        if (!cancelled && err.name !== "AbortError") {
          setState({ status: "error", data: null });
        }
      }
    }

    fetchWeather();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [destination]);

  if (state.status === "idle" || state.status === "empty" || state.status === "error") {
    return null;
  }

  if (state.status === "loading") {
    return (
      <div className="weather-widget loading">
        <p className="tagline">LIVE WEATHER</p>
        <p className="weather-status-text">Checking forecast for {destination}...</p>
      </div>
    );
  }

  const { placeName, current, daily } = state.data;
  const currentMeta = getWeatherMeta(current?.weather_code);
  const days = Array.isArray(daily?.time) ? daily.time : [];

  return (
    <div className="weather-widget">
      <div className="weather-header">
        <div>
          <p className="tagline">LIVE WEATHER · {placeName.toUpperCase()}</p>
          <div className="weather-current">
            <span className="weather-big-icon" aria-hidden="true">
              {currentMeta.icon}
            </span>
            <div>
              <strong>{Math.round(current.temperature_2m)}°C</strong>
              <span>{currentMeta.label}</span>
            </div>
          </div>
        </div>

        <div className="weather-stats">
          <div>
            <span>Humidity</span>
            <strong>{Math.round(current.relative_humidity_2m)}%</strong>
          </div>
          <div>
            <span>Wind</span>
            <strong>{Math.round(current.wind_speed_10m)} km/h</strong>
          </div>
        </div>
      </div>

      {days.length > 0 && (
        <div className="weather-forecast-grid">
          {days.map((dateStr, index) => {
            const meta = getWeatherMeta(daily.weather_code?.[index]);
            return (
              <div className="weather-day-chip" key={dateStr}>
                <span className="weather-day-name">{formatShortDay(dateStr)}</span>
                <span className="weather-day-icon" aria-hidden="true">
                  {meta.icon}
                </span>
                <span className="weather-day-temp">
                  <strong>{Math.round(daily.temperature_2m_max?.[index] ?? 0)}°</strong>
                  {" / "}
                  {Math.round(daily.temperature_2m_min?.[index] ?? 0)}°
                </span>
              </div>
            );
          })}
        </div>
      )}

      <p className="weather-note">
        Current 5-day forecast via Open-Meteo (for trips further ahead, re-check closer to departure).
      </p>
    </div>
  );
}

export default WeatherWidget;
