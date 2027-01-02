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
