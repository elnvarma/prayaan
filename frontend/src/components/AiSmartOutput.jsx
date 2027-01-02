import { useEffect, useMemo, useState } from "react";
import { parseAiMarkdown, parseHangoutPlan, stripMarkdown } from "../utils/aiMarkdown";
import PlaceImage from "./PlaceImage";

const VISITED_STORAGE_KEY = "lokhvihar-chill-visited-v1";

function inferStopCategory(title = "", tryItems = []) {
  const txt = `${title} ${tryItems.join(" ")}`.toLowerCase();
  if (/(tea|chai|coffee|cafe|café|bakery|latte|espresso)/.test(txt)) return "cafe food";
  if (/(lake|park|river|garden|breeze|sunset|beach|viewpoint|pond)/.test(txt)) return "lake park nature";
  if (/(temple|shrine|church|mosque|masjid|durga|mandir|heritage|fort)/.test(txt)) return "temple heritage";
  if (/(market|bazaar|street-food|street food|corner|stall|tiffin|biryani|snack|chaat)/.test(txt)) return "food market restaurant";
  if (/(mall|cinema|movie|theatre|gaming|bowling)/.test(txt)) return "market mall";
  if (/(bus|station|train|auto)/.test(txt)) return "bus station";
  return "cafe food";
}

function cleanPhotoQuery(title = "") {
  return String(title || "")
    .replace(/\([^)]*\)/g, "")
    .replace(/\bward\s*\d+\b/gi, "")
    .replace(/\s*[-–—·].*$/, "")
    .trim();
}

function renderInlineMarkdown(text = "") {
  const tokens = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const raw = match[0];
    if (raw.startsWith("**") && raw.endsWith("**")) {
      tokens.push(<strong key={key++}>{raw.slice(2, -2)}</strong>);
    } else if (raw.startsWith("`") && raw.endsWith("`")) {
      tokens.push(<code key={key++}>{raw.slice(1, -1)}</code>);
    } else {
      tokens.push(<em key={key++}>{raw.slice(1, -1)}</em>);
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

export function SmartChecklistBoard({
  markdown,
  country,
  checkedMap,
  onToggleItem,
  onResetChecks,
  onCopy,
  onShareWhatsApp,
  onPlanTrip,
  filter,
  onFilterChange,
}) {
  const parsed = useMemo(() => parseAiMarkdown(markdown), [markdown]);

  const allKeys = useMemo(() => {
    const keys = [];
    parsed.sections.forEach((sec) => {
      sec.items.forEach((item, idx) => {
        keys.push(`${country}::${sec.id}::${idx}::${stripMarkdown(item).slice(0, 28)}`);
      });
    });
    return keys;
  }, [parsed, country]);

  const completedCount = allKeys.filter((k) => Boolean(checkedMap[k])).length;
  const totalCount = allKeys.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const readinessLabel =
    progressPct === 100 && totalCount > 0
      ? "Airport Ready!"
      : progressPct >= 60
      ? "Almost Ready"
      : progressPct >= 25
      ? "Making Progress"
      : "Just Started";

  return (
    <div className="smart-board">
      {/* Header Hero Strip */}
      <div className="smart-hero">
        <div className="smart-hero-text">
          <span className="smart-kicker">INTERACTIVE SMART CHECKLIST</span>
          <h3>{parsed.headline || `${country} Trip Readiness Guide`}</h3>
          <p>Tap any item to tick it off — your progress saves automatically on this device.</p>
        </div>

        <div className="smart-readiness-ring" aria-label={`Readiness ${progressPct}%`}>
          <div
            className="smart-ring-visual"
            style={{ "--pct": `${progressPct}%` }}
          >
            <div className="smart-ring-inner">
              <strong>{progressPct}%</strong>
              <span>Ready</span>
            </div>
          </div>
          <div className="smart-ring-meta">
            <strong>{readinessLabel}</strong>
            <span>{completedCount} of {totalCount} done</span>
          </div>
        </div>
      </div>

      {/* Progress bar + controls */}
      <div className="smart-toolbar">
        <div className="smart-filters" role="group" aria-label="Filter checklist items">
          {[
            { id: "all", label: `All (${totalCount})` },
            { id: "pending", label: `Pending (${Math.max(0, totalCount - completedCount)})` },
            { id: "done", label: `Done (${completedCount})` },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              className={`smart-filter-btn ${filter === btn.id ? "active" : ""}`}
              onClick={() => onFilterChange(btn.id)}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="smart-actions">
          <button type="button" className="smart-icon-btn" onClick={onCopy}>
            Copy
          </button>
          <button type="button" className="smart-icon-btn whatsapp" onClick={onShareWhatsApp}>
            WhatsApp ↗
          </button>
          {completedCount > 0 && (
            <button type="button" className="smart-icon-btn danger" onClick={onResetChecks}>
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="smart-progress-track" aria-hidden="true">
        <div className="smart-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Interactive Section Cards */}
      <div className="smart-sections-grid">
        {parsed.sections.map((sec) => {
          const secItemsWithKeys = sec.items.map((item, idx) => ({
            text: item,
            key: `${country}::${sec.id}::${idx}::${stripMarkdown(item).slice(0, 28)}`,
          }));
          const secDone = secItemsWithKeys.filter((it) => checkedMap[it.key]).length;
          const visibleItems = secItemsWithKeys.filter((it) => {
            if (filter === "pending") return !checkedMap[it.key];
            if (filter === "done") return Boolean(checkedMap[it.key]);
            return true;
          });

          if (filter !== "all" && visibleItems.length === 0) return null;

          return (
            <article key={sec.id} className={`smart-section-card accent-${sec.accent}`}>
              <div className="smart-sec-head">
                <div className="smart-sec-title">
                  <span className="smart-sec-icon" aria-hidden="true">{sec.icon}</span>
                  <h4>{sec.title}</h4>
                </div>
                {sec.items.length > 0 && (
                  <span className={`smart-sec-count ${secDone === sec.items.length ? "complete" : ""}`}>
                    {secDone}/{sec.items.length}
                  </span>
                )}
              </div>

              {sec.paragraphs.map((p, i) => (
                <p key={i} className="smart-para">{renderInlineMarkdown(p)}</p>
              ))}

              {visibleItems.length > 0 && (
                <ul className="smart-check-items">
                  {visibleItems.map((it) => {
                    const checked = Boolean(checkedMap[it.key]);
                    return (
                      <li key={it.key} className={checked ? "checked" : ""}>
                        <button
                          type="button"
                          className="smart-check-row"
                          onClick={() => onToggleItem(it.key)}
                          aria-pressed={checked}
                        >
                          <span className={`smart-checkbox ${checked ? "checked" : ""}`} aria-hidden="true">
                            {checked ? "✓" : ""}
                          </span>
                          <span className="smart-check-text">
                            {renderInlineMarkdown(it.text)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {sec.tips.map((tip, i) => (
                <div key={i} className="smart-tip-callout">
                  <span aria-hidden="true">💡</span>
                  <div>{renderInlineMarkdown(tip)}</div>
                </div>
              ))}
            </article>
          );
        })}
      </div>

      {/* Footer Note & Trip Action */}
      <div className="smart-footer-cta">
        <div>
          <strong>
            {parsed.footerNotes.length > 0
              ? stripMarkdown(parsed.footerNotes[0])
              : `Ready to plan your ${country} trip?`}
          </strong>
          <span>Generate a complete day-by-day itinerary with hotels, flights &amp; budget breakdown.</span>
        </div>
        <button
          type="button"
          className="smart-cta-btn"
          onClick={onPlanTrip}
        >
          Plan {country} Itinerary →
        </button>
      </div>
    </div>
  );
}

export function SmartPlanCards({ markdown, title, city, budget, slot, vibe, quickLinks, onPlanFullTrip }) {
  const hangout = useMemo(() => parseHangoutPlan(markdown), [markdown]);
  const fallback = useMemo(() => parseAiMarkdown(markdown), [markdown]);
  const planKey = useMemo(() => `${city || ""}::${title || ""}`.toLowerCase(), [city, title]);
  const [visitedIds, setVisitedIds] = useState(() => {
    try {
      const all = JSON.parse(localStorage.getItem(VISITED_STORAGE_KEY) || "{}");
      return all?.[planKey] && typeof all[planKey] === "object" ? all[planKey] : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const all = JSON.parse(localStorage.getItem(VISITED_STORAGE_KEY) || "{}");
      all[planKey] = visitedIds;
      localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(all));
    } catch {
      // ignore storage errors
    }
  }, [planKey, visitedIds]);

  const toggleVisited = (id) => {
    setVisitedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Use rich Hangout Timeline Board when time-stops are detected
  if (hangout.stops.length > 0) {
    const visitedCount = hangout.stops.filter((s) => visitedIds[s.id]).length;
    const costShort = hangout.totalCost
      ? hangout.totalCost.replace(/\(.*\)/g, "").trim()
      : budget
      ? /^[0-9]/.test(String(budget))
        ? `~₹${budget}`
        : `~${budget}`
      : "Estimate";
    const mapsQueryBase = city ? ` ${city}` : "";

    return (
      <div className="smart-board hangout-board">
        {/* Hero Overview */}
        <div className="smart-hero hangout-hero">
          <div className="smart-hero-text">
            <span className="smart-kicker">
              {vibe ? vibe.toUpperCase() : "CURATED HANGOUT TIMELINE"}
            </span>
            <h3>{hangout.headline || title}</h3>
            {hangout.disclaimer && <p>{hangout.disclaimer}</p>}
          </div>

          <div className="hangout-stats-strip">
            <div className="hangout-stat-pill">
              <span>Stops</span>
              <strong>{hangout.stops.length} Places</strong>
            </div>
            <div className="hangout-stat-pill gold">
              <span>Est. Total</span>
              <strong>{costShort}</strong>
            </div>
            {slot && (
              <div className="hangout-stat-pill">
                <span>Slot</span>
                <strong>{slot.split("(")[0].trim()}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Stop Visit Progress */}
        <div className="hangout-progress-row">
          <span className="hangout-progress-label">
            Tap stops to mark visited as you go — <strong>{visitedCount}/{hangout.stops.length}</strong> done
          </span>
          <div className="smart-progress-track">
            <div
              className="smart-progress-fill"
              style={{ width: `${Math.round((visitedCount / hangout.stops.length) * 100)}%` }}
            />
          </div>
        </div>

        {/* Vertical Timeline of Stops */}
        <div className="hangout-timeline">
          {hangout.stops.map((stop, idx) => {
            const done = Boolean(visitedIds[stop.id]);
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${stop.title}${mapsQueryBase}`
            )}`;
            return (
              <article
                key={stop.id}
                className={`hangout-stop-card ${done ? "visited" : ""}`}
              >
                <div className="hangout-rail" aria-hidden="true">
                  <button
                    type="button"
                    className={`hangout-pin ${done ? "done" : ""}`}
                    onClick={() => toggleVisited(stop.id)}
                    aria-label={done ? `Mark ${stop.title} not visited` : `Mark ${stop.title} visited`}
                  >
                    {done ? "✓" : idx + 1}
                  </button>
                  {idx < hangout.stops.length - 1 && <span className="hangout-connector" />}
                </div>

                <div className="hangout-stop-body hangout-stop-with-media">
                  <div className="hangout-stop-media">
                    <PlaceImage
                      stop={{
                        name: cleanPhotoQuery(stop.title) || stop.title,
                        category: inferStopCategory(stop.title, stop.tryItems),
                        search_query: cleanPhotoQuery(stop.title),
                        description: stop.tryItems.join(" "),
                      }}
                      destination={city}
                      index={idx}
                    />
                  </div>

                  <div className="hangout-stop-content">
                    <div className="hangout-stop-top">
                      <span className="hangout-time-chip">🕒 {stop.time}</span>
                      {stop.cost && <span className="hangout-cost-chip">💰 {stop.cost}</span>}
                    </div>

                    <h4>{stop.title}</h4>

                    {stop.notes.map((n, i) => (
                      <p key={i} className="smart-para">{renderInlineMarkdown(n)}</p>
                    ))}

                    {stop.tryItems.length > 0 && (
                      <div className="hangout-try-block">
                        <span className="hangout-try-label">What to try</span>
                        <ul className="hangout-try-list">
                          {stop.tryItems.map((it, i) => (
                            <li key={i}>{renderInlineMarkdown(it)}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="hangout-stop-actions">
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hangout-map-link"
                      >
                        Open in Maps ↗
                      </a>
                      <button
                        type="button"
                        className={`hangout-done-btn ${done ? "done" : ""}`}
                        onClick={() => toggleVisited(stop.id)}
                      >
                        {done ? "Visited ✓" : "Mark Visited"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Budget Summary Callout */}
        {hangout.totalCost && (
          <div className="hangout-total-banner">
            <div>
              <span className="smart-kicker" style={{ marginBottom: 2 }}>ESTIMATED BUDGET BREAKDOWN</span>
              <strong>Total Approx. Cost: {hangout.totalCost}</strong>
            </div>
            {onPlanFullTrip && city && (
              <button
                type="button"
                className="smart-cta-btn"
                onClick={onPlanFullTrip}
              >
                Plan Full {city} Trip →
              </button>
            )}
          </div>
        )}

        {/* Quick Tips Deck */}
        {hangout.tips.length > 0 && (
          <div className="hangout-tips-deck">
            <h4>💡 Quick Outing Tips</h4>
            <div className="hangout-tips-grid">
              {hangout.tips.map((tip, idx) => (
                <div key={idx} className="hangout-tip-card">
                  <span aria-hidden="true">
                    {idx === 0 ? "💧" : idx === 1 ? "👟" : idx === 2 ? "🥗" : "✨"}
                  </span>
                  <div>{renderInlineMarkdown(tip)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {hangout.footerNotes.length > 0 && (
          <div className="smart-tip-callout">
            <span aria-hidden="true">🗺️</span>
            <div>{renderInlineMarkdown(hangout.footerNotes.join(" "))} Verify exact place names &amp; hours on Google Maps before heading out.</div>
          </div>
        )}

        {quickLinks}
      </div>
    );
  }

  // Fallback for generic AI section output
  return (
    <div className="smart-board">
      <div className="smart-hero compact">
        <div className="smart-hero-text">
          <span className="smart-kicker">AI CURATED PLAN</span>
          <h3>{fallback.headline || title}</h3>
        </div>
      </div>

      <div className="smart-timeline">
        {fallback.sections.map((sec, idx) => (
          <article key={sec.id} className="smart-timeline-card">
            <div className="smart-timeline-step" aria-hidden="true">
              {idx + 1}
            </div>
            <div className="smart-timeline-body">
              <div className="smart-sec-head">
                <div className="smart-sec-title">
                  <span className="smart-sec-icon" aria-hidden="true">{sec.icon}</span>
                  <h4>{sec.title}</h4>
                </div>
              </div>
              {sec.paragraphs.map((p, i) => (
                <p key={i} className="smart-para">{renderInlineMarkdown(p)}</p>
              ))}
              {sec.items.length > 0 && (
                <ul className="smart-bullet-list">
                  {sec.items.map((item, i) => (
                    <li key={i}>{renderInlineMarkdown(item)}</li>
                  ))}
                </ul>
              )}
              {sec.tips.map((tip, i) => (
                <div key={i} className="smart-tip-callout">
                  <span aria-hidden="true">💡</span>
                  <div>{renderInlineMarkdown(tip)}</div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      {fallback.footerNotes.length > 0 && (
        <div className="smart-tip-callout">
          <span aria-hidden="true">ℹ️</span>
          <div>{renderInlineMarkdown(fallback.footerNotes.join(" "))}</div>
        </div>
      )}

      {quickLinks}
    </div>
  );
}
