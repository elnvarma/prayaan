/**
 * LOKHVIHAR Analytics Helper (Google Analytics 4 + Microsoft Clarity)
 *
 * Add your IDs either in Vercel Environment Variables:
 *   - VITE_GA_ID       (e.g. G-XXXXXXXXXX)
 *   - VITE_CLARITY_ID  (e.g. abc123xyz)
 * or paste them directly in FALLBACK_CONFIG below.
 *
 * Nothing is loaded or sent while the IDs are empty.
 */

import { recordActivityEvent } from "./cloudAdmin";

const FALLBACK_CONFIG = {
  gaMeasurementId: "G-QN08Q9RFE2",
  clarityProjectId: "102k7l3kizt",
};

const GA_ID = (import.meta.env.VITE_GA_ID || FALLBACK_CONFIG.gaMeasurementId).trim();
const CLARITY_ID = (import.meta.env.VITE_CLARITY_ID || FALLBACK_CONFIG.clarityProjectId).trim();

let initialized = false;

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  // Google Analytics 4
  // Reuse gtag already loaded in index.html if present (prevents duplicate script tags)
  const hasGtag = Boolean(
    document.getElementById("lokhvihar-ga4-script") ||
    document.querySelector('script[src*="googletagmanager.com/"]') ||
    typeof window.gtag === "function"
  );
  if (GA_ID && !hasGtag) {
    const script = document.createElement("script");
    script.id = "lokhvihar-ga4-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { send_page_view: false });
  }

  // Microsoft Clarity (Free heatmaps & session replays)
  // Avoid duplicate tag load if already inserted verbatim in index.html
  const hasClarityTag = Boolean(
    document.getElementById("lokhvihar-clarity-script") ||
    document.querySelector('script[src*="clarity.ms/tag/"]') ||
    typeof window.clarity === "function"
  );
  if (CLARITY_ID && !hasClarityTag) {
    window.clarity =
      window.clarity ||
      function clarity() {
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
    const script = document.createElement("script");
    script.id = "lokhvihar-clarity-script";
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`;
    document.head.appendChild(script);
  }
}

export function trackPageView(pageName) {
  if (typeof window === "undefined") return;
  recordActivityEvent("page_view", { page: pageName }, pageName);
  if (typeof window.gtag === "function" && GA_ID) {
    window.gtag("event", "page_view", {
      page_title: `LOKHVIHAR - ${pageName}`,
      page_location: `${window.location.origin}/#${pageName}`,
      page_path: `/#${pageName}`,
    });
  }
}

export function trackEvent(eventName, params = {}) {
  recordActivityEvent(eventName, params);
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function" && GA_ID) {
    window.gtag("event", eventName, params);
  }
  if (typeof window.clarity === "function" && CLARITY_ID) {
    window.clarity("event", eventName);
  }
}
