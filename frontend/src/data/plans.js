/**
 * LOKHVIHAR Per-Trip & Pass Pricing Configuration
 *
 * First 3 AI trip generations are FREE.
 * All 109 Booking Portals remain FREE always (affiliate revenue stream).
 *
 * Note: Client-side usage counting is a preview experience only.
 * For real paid enforcement, move usage counters and Razorpay webhook
 * verification to your backend + cloud database (Supabase / Firebase).
 */

export const FREE_TRIAL_LIMIT = 3;
export const PAYMENT_GATEWAY_READY = false; // Flip to true once Razorpay API + Cloud DB auto-unlock are connected
export const RAZORPAY_ME_URL = "https://razorpay.me/@lokhvihar";

// Owner accounts receive unlimited AI trip generations.
// Note: For strict production enforcement, verify identity server-side via
// Firebase / Supabase Auth or Google ID token verification + backend OWNER_EMAILS.
export const OWNER_EMAILS = [
  "elnvarma2003@gmail.com",
  "eskepallilnvarma@gmail.com",
  "support.lokhvihar@gmail.com",
];

const USAGE_KEY = "lokhvihar-free-trip-uses";
const WAITLIST_KEY = "lokhvihar-pro-waitlist";

const normalizeEmail = (email = "") => String(email || "").trim().toLowerCase();

export function isOwnerEmail(email = "") {
  const clean = normalizeEmail(email);
  return Boolean(clean) && OWNER_EMAILS.includes(clean);
}

const getUsageKey = (userEmail = "") => {
  const clean = normalizeEmail(userEmail);
  return clean ? `${USAGE_KEY}:${clean}` : USAGE_KEY;
};

export const SUBSCRIPTION_PLANS = [
  {
    id: "single-domestic",
    name: "Single Trip Pass",
    price: 49,
    paymentUrl: "https://rzp.io/rzp/96WGMWl",
    durationLabel: "1 domestic trip",
    unitLabel: "One-time UPI payment",
    savings: null,
    badge: null,
    description: "Perfect for a single India getaway — pay once, no renewal tension.",
    features: [
      "1 complete AI day-by-day itinerary",
      "Real place photos & interactive route maps",
      "Multilingual AI Travel Assistant chatbot",
      "Printable PDF export & WhatsApp sharing",
      "Smart packing checklist & expense splitter",
      "All 109 booking portals (always free)",
    ],
  },
  {
    id: "pack-5",
    name: "5-Trip Pack",
    price: 149,
    paymentUrl: "https://rzp.io/rzp/cJ2uBhAv",
    durationLabel: "5 trips",
    unitLabel: "Only ₹30 / trip",
    savings: "Save 39%",
    badge: "Most Popular",
    description: "Best value for friends, families and weekend travellers across the year.",
    features: [
      "5 full AI trip plans (domestic or mixed)",
      "No expiry stress · No auto-debit",
      "Real place photos & route maps on every trip",
      "Printable PDF export & WhatsApp sharing",
      "Priority support via email",
    ],
  },
  {
    id: "single-intl",
    name: "International Pass",
    price: 99,
    paymentUrl: "https://rzp.io/rzp/1WDu86U",
    durationLabel: "1 international trip",
    unitLabel: "One-time payment",
    savings: null,
    badge: null,
    description: "Tailored for global trips across 49 languages & 12 currencies.",
    features: [
      "1 full international AI itinerary",
      "Global city photos, maps & weather",
      "Global flights, stays, tours & dining portals",
      "Packing & travel essentials checklist",
      "Printable PDF export & WhatsApp sharing",
    ],
  },
  {
    id: "annual-unlimited",
    name: "Annual Unlimited",
    price: 499,
    paymentUrl: "https://rzp.io/rzp/9efAP8t",
    durationLabel: "1 year",
    unitLabel: "One-time · ~₹42/month",
    savings: "Best Value",
    badge: "Frequent Traveller",
    description: "Unlimited AI trip planning for a full 365 days with no monthly billing.",
    features: [
      "Unlimited domestic & international AI trips",
      "Unlimited regenerations & custom edits",
      "Priority access to live prices & cloud sync",
      "All future Pro features included for 1 year",
    ],
  },
];

export function getFreeUsageCount(userEmail = "") {
  if (isOwnerEmail(userEmail)) return 0;
  try {
    const raw = Number(localStorage.getItem(getUsageKey(userEmail)) || "0");
    return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
  } catch {
    return 0;
  }
}

export function incrementFreeUsage(userEmail = "") {
  if (isOwnerEmail(userEmail)) return 0;
  const next = getFreeUsageCount(userEmail) + 1;
  try {
    localStorage.setItem(getUsageKey(userEmail), String(next));
  } catch {
    /* ignore */
  }
  return next;
}

export function getRemainingFreeUses(count = getFreeUsageCount(), userEmail = "") {
  if (isOwnerEmail(userEmail)) return Infinity;
  return Math.max(0, FREE_TRIAL_LIMIT - count);
}

export function saveWaitlistRequest({ email, planId, planName, price }) {
  try {
    const existing = JSON.parse(localStorage.getItem(WAITLIST_KEY) || "[]");
    const list = Array.isArray(existing) ? existing : [];
    const entry = {
      email: String(email || "").trim().toLowerCase(),
      planId,
      planName,
      price,
      requestedAt: new Date().toISOString(),
    };
    localStorage.setItem(WAITLIST_KEY, JSON.stringify([entry, ...list].slice(0, 20)));
  } catch {
    /* ignore */
  }
}
