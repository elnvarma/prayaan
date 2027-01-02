import { trackEvent } from "../utils/analytics";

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
  const sponsorSubject = encodeURIComponent(
    `Featured Local Spot Inquiry — ${locationLabel} (LOKHVIHAR)`
  );
  const sponsorBody = encodeURIComponent(
    `Hi LOKHVIHAR Team,\n\nI would like to feature my cafe / shop / business on LOKHVIHAR (${page === "quick" ? "Quick Apps" : "Weekend Chill"}) for ${locationLabel}.\n\nBusiness Name:\nCity / Area:\nContact Number:\n`
  );
  const sponsorMailUrl = `mailto:support.lokhvihar@gmail.com?subject=${sponsorSubject}&body=${sponsorBody}`;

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
          <a
            href={sponsorMailUrl}
            className="smart-cta-btn"
            onClick={() => trackEvent("sponsor_inquiry_clicked", { page, city })}
          >
            Feature Your Shop →
          </a>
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
    </div>
  );
}

export default MonetizationStrip;
