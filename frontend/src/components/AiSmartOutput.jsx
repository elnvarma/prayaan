import { useMemo } from "react";
import { parseAiMarkdown, stripMarkdown } from "../utils/aiMarkdown";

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

export function SmartPlanCards({ markdown, title, quickLinks }) {
  const parsed = useMemo(() => parseAiMarkdown(markdown), [markdown]);

  return (
    <div className="smart-board">
      <div className="smart-hero compact">
        <div className="smart-hero-text">
          <span className="smart-kicker">AI CURATED PLAN</span>
          <h3>{parsed.headline || title}</h3>
        </div>
      </div>

      <div className="smart-timeline">
        {parsed.sections.map((sec, idx) => (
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

      {parsed.footerNotes.length > 0 && (
        <div className="smart-tip-callout">
          <span aria-hidden="true">ℹ️</span>
          <div>{renderInlineMarkdown(parsed.footerNotes.join(" "))}</div>
        </div>
      )}

      {quickLinks}
    </div>
  );
}
