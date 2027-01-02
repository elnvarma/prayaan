import { useState } from "react";
import { trackEvent } from "../utils/analytics";

const SPONSOR_STORAGE_KEY = "lokhvihar-sponsor-inquiries-v1";
const SUPPORT_EMAIL = "support.lokhvihar@gmail.com";

const LIVE_PARTNER_DEALS = [
  {
    name: "Klook",
    tag: "Experiences & Dining",
    url: "https://www.klook.com/",
    desc: "Book local attractions, food tours & weekend passes.",
  },
  {
    name: "Agoda",
    tag: "Stays & Hotels",
    url: "https://www.agoda.com/",
    desc: "Weekend staycations, resorts & budget rooms worldwide.",
  },
  {
    name: "Skyscanner",
    tag: "Flights",
    url: "https://www.skyscanner.co.in/",
    desc: "Compare cheap weekend & holiday flights instantly.",
  },
  {
    name: "Trip.com",
    tag: "Flights & Hotels",
    url: "https://www.trip.com/",
    desc: "All-in-one global travel & getaway deals.",
  },
];

function MonetizationStrip({ city = "", country = "", page = "tools", onNavigate }) {
  const locationLabel = [city, country].filter(Boolean).join(", ") || "your area";
  const [modalOpen, setModalOpen] = useState(false);
  const [shopName, setShopName] = useState("");
  const [shopCity, setShopCity] = useState(locationLabel);
  const [shopType, setShopType] = useState("Cafe / Tea Stall");
  const [shopPhone, setShopPhone] = useState("");
  const [shopPlan, setShopPlan] = useState("₹999 / month — Featured Top Spot");
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const openModal = () => {
    setShopCity(locationLabel);
    setSubmitted(false);
    setCopied(false);
    setModalOpen(true);
    trackEvent("sponsor_inquiry_clicked", { page, city });
  };

  const buildMessage = () => {
    return [
      `Hi LOKHVIHAR Team,`,
      ``,
      `I would like to feature my business on LOKHVIHAR (${page === "quick" ? "Quick Apps" : "Weekend Chill"}).`,
      ``,
      `Business Name: ${shopName.trim() || "(Enter business name)"}`,
      `Category: ${shopType}`,
      `City / Town / Area: ${shopCity.trim() || locationLabel}`,
      `Phone / WhatsApp: ${shopPhone.trim() || "(Enter phone number)"}`,
      `Preferred Plan: ${shopPlan}`,
    ].join("\n");
  };

  const subjectText = `Featured Local Spot — ${shopName.trim() || locationLabel} (LOKHVIHAR)`;
  const gmailWebUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    SUPPORT_EMAIL
  )}&su=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(buildMessage())}`;
  const mailtoUrl = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    subjectText
  )}&body=${encodeURIComponent(buildMessage())}`;

  const saveAndSendGmail = (e) => {
    e.preventDefault();
    try {
      const existing = JSON.parse(localStorage.getItem(SPONSOR_STORAGE_KEY) || "[]");
      const entry = {
        shopName: shopName.trim(),
        shopType,
        shopCity: shopCity.trim(),
        shopPhone: shopPhone.trim(),
        shopPlan,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(
        SPONSOR_STORAGE_KEY,
        JSON.stringify([entry, ...(Array.isArray(existing) ? existing : [])].slice(0, 20))
      );
    } catch {
      // ignore storage quota errors
    }
    setSubmitted(true);
    trackEvent("sponsor_inquiry_submitted", { page, plan: shopPlan });
    window.open(gmailWebUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${SUPPORT_EMAIL}\nSubject: ${subjectText}\n\n${buildMessage()}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const shareText = encodeURIComponent(
    `Check out LOKHVIHAR — FREE Weekend Chill hangout plans with real photos, Rapido/Uber/Ola rides, Zepto/Blinkit/Instamart quick apps & 109 travel booking portals for ${locationLabel}!\n\nTry free: https://prayaan-chi.vercel.app/#${page}`
  );

  return (
    <div className="tools-panel chill-apps-panel promo-hub-panel">
      {/* 1. Live Partner Travel Deals */}
      <div className="tools-panel-head">
        <div>
          <p className="booking-eyebrow">VERIFIED TRAVEL &amp; EXPERIENCE PARTNERS</p>
          <h2>Weekend Getaways &amp; Deals</h2>
        </div>
        <button
          type="button"
          className="tools-small-btn gold"
          onClick={() => onNavigate?.("bookings")}
        >
          All 109 Portals →
        </button>
      </div>

      <div className="promo-deals-grid">
        {LIVE_PARTNER_DEALS.map((deal) => (
          <a
            key={deal.name}
            href={deal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="promo-deal-card"
            onClick={() =>
              trackEvent("partner_deal_clicked", { partner: deal.name, page })
            }
          >
            <div className="promo-deal-top">
              <strong>{deal.name}</strong>
              <span className="tools-badge">{deal.tag}</span>
            </div>
            <small>{deal.desc}</small>
            <span className="promo-deal-cta">Explore Deals ↗</span>
          </a>
        ))}
      </div>

      {/* 2. Local Sponsor Slot + Viral Share */}
      <div className="promo-bottom-grid">
        <div className="promo-sponsor-card">
          <div>
            <span className="smart-kicker">FEATURED LOCAL SPOT · DIRECT SPONSORSHIP</span>
            <h3>Own a Cafe, Bakery or Shop in {city || "Your Town"}?</h3>
            <p>
              Feature your business at the top of LOKHVIHAR Weekend Chill &amp; Quick Apps
              for local visitors. Simple monthly plans — zero commission.
            </p>
          </div>
          <button
            type="button"
            className="smart-cta-btn"
            onClick={openModal}
          >
            Feature Your Shop →
          </button>
        </div>

        <div className="promo-share-card">
          <div>
            <span className="smart-kicker">100% FREE FOREVER</span>
            <h3>Share With Friends</h3>
            <p>
              Help friends discover free hangout plans, local rides &amp; instant apps
              in {locationLabel}.
            </p>
          </div>
          <a
            href={`https://wa.me/?text=${shareText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="results-action-btn whatsapp"
            onClick={() => trackEvent("hub_whatsapp_share", { page, city })}
          >
            Share on WhatsApp ↗
          </a>
        </div>
      </div>

      <p className="promo-disclosure">
        Partner disclosure: Some travel links above are affiliate partner links that help keep
        Weekend Chill &amp; Quick Apps 100% free at zero extra cost to you.
      </p>

      {/* Instant In-App Sponsor Modal (works everywhere, unlike raw mailto:) */}
      {modalOpen && (
        <div
          className="sponsor-modal-backdrop"
          role="presentation"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="sponsor-modal-card"
            role="dialog"
            aria-modal="true"
            aria-label="Feature Your Shop on LOKHVIHAR"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sponsor-modal-head">
              <div>
                <span className="smart-kicker">DIRECT LOCAL ADVERTISING</span>
                <h3>Feature Your Shop on LOKHVIHAR</h3>
              </div>
              <button
                type="button"
                className="chill-popover-close"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form className="sponsor-modal-form" onSubmit={saveAndSendGmail}>
              <div className="tools-grid-2">
                <div className="booking-field">
                  <label htmlFor="sp-name">Business / Shop Name</label>
                  <input
                    id="sp-name"
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. Chai Point, Sri Lakshmi Bakery"
                  />
                </div>
                <div className="booking-field">
                  <label htmlFor="sp-type">Category</label>
                  <select
                    id="sp-type"
                    value={shopType}
                    onChange={(e) => setShopType(e.target.value)}
                  >
                    <option>Cafe / Tea Stall</option>
                    <option>Restaurant / Tiffin Center</option>
                    <option>Bakery / Sweets</option>
                    <option>Grocery / Supermarket</option>
                    <option>Hotel / Resort / Hostel</option>
                    <option>Movies / Events / Gaming</option>
                    <option>Other Local Business</option>
                  </select>
                </div>
                <div className="booking-field">
                  <label htmlFor="sp-city">City / Town / Village</label>
                  <input
                    id="sp-city"
                    required
                    value={shopCity}
                    onChange={(e) => setShopCity(e.target.value)}
                    placeholder="e.g. Vijayawada, Kapra, Gannavaram"
                  />
                </div>
                <div className="booking-field">
                  <label htmlFor="sp-phone">Phone / WhatsApp Number</label>
                  <input
                    id="sp-phone"
                    required
                    value={shopPhone}
                    onChange={(e) => setShopPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                  />
                </div>
              </div>

              <div className="booking-field">
                <label htmlFor="sp-plan">Select Featured Plan</label>
                <select
                  id="sp-plan"
                  value={shopPlan}
                  onChange={(e) => setShopPlan(e.target.value)}
                >
                  <option>₹499 / month — Town Listing</option>
                  <option>₹999 / month — Featured Top Spot</option>
                  <option>₹1,999 / month — City Banner + Quick Apps</option>
                </select>
              </div>

              {submitted && (
                <div className="smart-tip-callout">
                  <span aria-hidden="true">✅</span>
                  <div>
                    Inquiry ready! Click Send inside the opened Gmail tab (or email{" "}
                    <strong>{SUPPORT_EMAIL}</strong> directly).
                  </div>
                </div>
              )}

              <div className="sponsor-modal-actions">
                <button type="submit" className="smart-cta-btn">
                  Send via Gmail ↗
                </button>
                <button
                  type="button"
                  className="tools-small-btn"
                  onClick={handleCopy}
                >
                  {copied ? "Copied ✓" : "Copy Details"}
                </button>
                <a href={mailtoUrl} className="tools-small-btn" style={{ textDecoration: "none" }}>
                  Mail App
                </a>
              </div>

              <p className="sponsor-modal-note">
                Direct contact: <strong>{SUPPORT_EMAIL}</strong>
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MonetizationStrip;
