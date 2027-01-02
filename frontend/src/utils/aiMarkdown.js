export function stripMarkdown(text = "") {
  return String(text || "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

const SECTION_META = [
  { match: /visa|rule|entry|policy|permit/i, icon: "🛂", accent: "gold" },
  { match: /document|paper|passport|id|proof/i, icon: "📄", accent: "blue" },
  { match: /pack|cloth|luggage|essential|bring|gear/i, icon: "🎒", accent: "amber" },
  { match: /money|sim|esim|currency|cash|card|budget|cost|atm/i, icon: "💳", accent: "emerald" },
  { match: /safety|health|tip|reminder|alert|warning|care/i, icon: "🛡️", accent: "rose" },
  { match: /stop|morning|afternoon|evening|night|itinerary|plan|schedule|spot|cafe|food|eat/i, icon: "📍", accent: "gold" },
];

function getSectionMeta(title = "") {
  const found = SECTION_META.find((m) => m.match.test(title));
  return found || { icon: "✨", accent: "gold" };
}

function cleanTitle(raw = "") {
  return String(raw || "")
    .replace(/^#{1,6}\s*/, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\u20E3/g, "")
    .replace(/\uFE0F/g, "")
    .replace(/\*\*/g, "")
    .replace(/^\d+[\s.):-]+/, "")
    .replace(/^[•\-*]\s*/, "")
    .trim();
}

export function parseAiMarkdown(markdown = "") {
  const lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  let headline = "";
  const sections = [];
  const footerNotes = [];
  let current = null;

  const ensureSection = (title = "Overview") => {
    const cleaned = cleanTitle(title) || "Key Highlights";
    const meta = getSectionMeta(cleaned);
    current = {
      id: `sec-${sections.length}-${cleaned.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24)}`,
      title: cleaned,
      icon: meta.icon,
      accent: meta.accent,
      items: [],
      tips: [],
      paragraphs: [],
    };
    sections.push(current);
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || /^(-{3,}|\*{3,}|_{3,})$/.test(line)) continue;

    // Heading line (### / ## / #)
    if (/^#{1,6}\s+/.test(line)) {
      const headingText = line.replace(/^#{1,6}\s+/, "").trim();
      if (!headline && sections.length === 0 && !current && /checklist|guide|plan|itinerary/i.test(headingText)) {
        headline = cleanTitle(headingText);
      } else {
        ensureSection(headingText);
      }
      continue;
    }

    // Standalone bold line as headline or section header
    if (/^\*\*[^*]+\*\*:?$/.test(line) && !line.includes(" - ")) {
      const boldText = line.replace(/^\*\*|\*\*:?$/g, "").trim();
      if (!headline && sections.length === 0 && !current) {
        headline = cleanTitle(boldText);
      } else {
        ensureSection(boldText);
      }
      continue;
    }

    // Blockquote tip
    if (/^>\s*/.test(line)) {
      const tipText = line.replace(/^>\s*/, "").trim();
      if (current) {
        current.tips.push(tipText);
      } else {
        footerNotes.push(tipText);
      }
      continue;
    }

    // Bullet or numbered list item
    const listMatch = line.match(/^(?:[-*•+]|\d+[.)])\s+(.*)$/);
    if (listMatch) {
      if (!current) ensureSection("Key Highlights");
      current.items.push(listMatch[1].trim());
      continue;
    }

    // Trailing polite sign-off or note
    if (
      /^(safe travels|anything else|have a great|enjoy your|note:|tip:)/i.test(stripMarkdown(line)) &&
      sections.length > 0
    ) {
      if (/^tip:/i.test(stripMarkdown(line)) && current) {
        current.tips.push(line);
      } else {
        footerNotes.push(line);
      }
      continue;
    }

    if (!current) {
      if (!headline && line.length < 90) {
        headline = cleanTitle(line);
      } else {
        ensureSection("Highlights");
        current.paragraphs.push(line);
      }
    } else {
      current.paragraphs.push(line);
    }
  }

  return { headline, sections, footerNotes };
}

const TIME_PATTERN = /\b\d{1,2}(?::\d{2})?\s*(?:AM|PM)\s*(?:[-–—to]+\s*\d{1,2}(?::\d{2})?\s*(?:AM|PM))?/i;

export function parseHangoutPlan(markdown = "") {
  const lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  let headline = "";
  let disclaimer = "";
  let totalCost = "";
  const stops = [];
  const tips = [];
  const footerNotes = [];
  let mode = "body"; // "body" | "tips"
  let currentStop = null;

  const pushStopFromHeader = (rawText) => {
    const clean = stripMarkdown(rawText)
      .replace(/^(?:[-*•+]\s+|\d+[.)]\s+)/, "")
      .trim();
    const pipeParts = clean.split(/\s*\|\s*/);
    let time = "";
    let title = clean;

    if (pipeParts.length >= 2) {
      if (TIME_PATTERN.test(pipeParts[0])) {
        time = pipeParts[0].trim();
        title = pipeParts.slice(1).join(" · ").trim();
      } else if (TIME_PATTERN.test(pipeParts[1])) {
        title = pipeParts[0].trim();
        time = pipeParts[1].trim();
      } else {
        title = pipeParts.join(" · ").trim();
      }
    } else {
      const m = clean.match(TIME_PATTERN);
      if (m) {
        time = m[0].trim();
        title = clean.replace(m[0], "").replace(/^[\s:–—-]+|[\s:–—-]+$/g, "").trim();
      }
    }

    currentStop = {
      id: `stop-${stops.length + 1}`,
      time: time || `Stop ${stops.length + 1}`,
      title: title || clean,
      cost: "",
      tryItems: [],
      notes: [],
    };
    stops.push(currentStop);
    mode = "body";
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || /^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) continue;
    const plain = stripMarkdown(trimmed);

    // Total approx cost summary line
    if (/^total\s+(?:approx\.?\s*)?(?:cost|budget|estimate)/i.test(plain)) {
      totalCost = plain.replace(/^total\s+(?:approx\.?\s*)?(?:cost|budget|estimate)\s*[:–—-]*\s*/i, "").trim();
      currentStop = null;
      continue;
    }

    // Quick tips header
    if (/^(?:#{1,6}\s*)?(?:quick\s*)?tips?:?$/i.test(plain) || /^quick\s*tips/i.test(plain)) {
      mode = "tips";
      currentStop = null;
      continue;
    }

    // Headline / disclaimer before stops start
    if (stops.length === 0 && mode === "body") {
      if (!headline && (/^\*\*[^*]+\*\*/.test(trimmed) || /^#{1,6}\s+/.test(trimmed)) && !TIME_PATTERN.test(plain)) {
        headline = cleanTitle(plain);
        continue;
      }
      if (/^\*[^*]+\*$/.test(trimmed) && /estimate|price|vary|approx/i.test(plain)) {
        disclaimer = plain.replace(/^\(|\)$/g, "").trim();
        continue;
      }
      if (/^\(.*estimate.*\)$/i.test(plain)) {
        disclaimer = plain.replace(/^\(|\)$/g, "").trim();
        continue;
      }
    }

    // If inside tips mode
    if (mode === "tips") {
      const tipMatch = trimmed.match(/^(?:[-*•+]|\d+[.)])\s+(.*)$/);
      if (tipMatch) {
        tips.push(tipMatch[1].trim());
        continue;
      }
      if (/\?$/.test(plain) || /^(enjoy|have fun|safe|do you prefer|want me)/i.test(plain)) {
        footerNotes.push(trimmed);
        continue;
      }
      tips.push(trimmed);
      continue;
    }

    // Detect Markdown Table rows: | Time | Spot & Type | What to try | Cost |
    if (/^\|.*\|$/.test(trimmed)) {
      const cells = trimmed
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      // Skip separator row like |---|---|---|
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
      // Skip header row like | Time | Spot & Type | What to try | Cost |
      if (
        cells.length >= 2 &&
        /time|slot|when/i.test(stripMarkdown(cells[0])) &&
        /spot|place|where|activity/i.test(stripMarkdown(cells[1]))
      ) {
        continue;
      }
      if (cells.length >= 2 && TIME_PATTERN.test(stripMarkdown(cells[0]))) {
        const timeCell = stripMarkdown(cells[0]);
        const spotCell = stripMarkdown(cells[1]);
        const tryCell = cells[2] ? cells[2].trim() : "";
        const costCell = cells[3] ? stripMarkdown(cells[3]).trim() : "";
        currentStop = {
          id: `stop-${stops.length + 1}`,
          time: timeCell,
          title: spotCell,
          cost: costCell,
          tryItems: tryCell ? [tryCell] : [],
          notes: [],
        };
        stops.push(currentStop);
        mode = "body";
        continue;
      }
    }

    // Detect a new stop header:
    // Case A: Heading line (### 4:00 PM | Spot)
    if (/^#{1,6}\s+/.test(trimmed)) {
      pushStopFromHeader(trimmed.replace(/^#{1,6}\s+/, ""));
      continue;
    }
    // Case B: Top-level bullet or numbered line with bold time/pipe OR bold title containing time
    const isTopLevelList = /^(?:[-*•+]|\d+[.)])\s+\*\*/.test(trimmed);
    const bulletBody = trimmed.replace(/^(?:[-*•+]|\d+[.)])\s+/, "").trim();
    const isStopLine =
      isTopLevelList &&
      (TIME_PATTERN.test(bulletBody) || /\|/.test(bulletBody)) &&
      !/^\*?(?:what to try|cost|price|budget)/i.test(stripMarkdown(bulletBody));

    if (isStopLine) {
      pushStopFromHeader(bulletBody);
      continue;
    }

    // Trailing question / sign-off
    if (
      stops.length > 0 &&
      (/^\*[^*]+\*$/.test(trimmed) || /\?$/.test(plain)) &&
      !/^(?:what to try|cost|note)/i.test(plain)
    ) {
      footerNotes.push(trimmed);
      continue;
    }

    // Details belonging to the current stop
    if (currentStop) {
      const itemText = trimmed.replace(/^(?:[-*•+]|\d+[.)])\s+/, "").trim();
      const itemPlain = stripMarkdown(itemText);

      // Cost line
      if (/^(?:cost|approx\.?\s*cost|budget|price)\s*:/i.test(itemPlain)) {
        currentStop.cost = itemPlain.replace(/^(?:cost|approx\.?\s*cost|budget|price)\s*:\s*/i, "").trim();
        continue;
      }

      // "What to try:" line (inline or header for nested bullets)
      if (/^what to try\s*:/i.test(itemPlain)) {
        const after = itemText.replace(/^\*?what to try\s*:\*?\s*/i, "").trim();
        if (after) currentStop.tryItems.push(after);
        continue;
      }

      // Otherwise treat as a try/activity item if it's a bullet, or a short note
      if (/^(?:[-*•+]|\d+[.)])\s+/.test(trimmed)) {
        currentStop.tryItems.push(itemText);
      } else {
        currentStop.notes.push(itemText);
      }
      continue;
    }

    // Fallback note before any stop
    if (!headline && plain.length < 100) {
      headline = cleanTitle(plain);
    } else if (/estimate|price|vary/i.test(plain) && !disclaimer) {
      disclaimer = plain.replace(/^\(|\)$/g, "").trim();
    } else {
      footerNotes.push(trimmed);
    }
  }

  return {
    headline,
    disclaimer,
    totalCost,
    stops,
    tips,
    footerNotes,
  };
}
