import { useState } from "react";
import {
  FREE_TRIAL_LIMIT,
  PAYMENT_GATEWAY_READY,
  RAZORPAY_ME_URL,
  SUBSCRIPTION_PLANS,
  getRemainingFreeUses,
  isOwnerEmail,
  saveWaitlistRequest,
} from "../data/plans";
import { trackEvent } from "../utils/analytics";

function PricingPage({ freeUsesCount, userEmail = "", onNavigate, onOpenPlanner, onToast }) {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [waitlistEmail, setWaitlistEmail] = useState(userEmail || "");
  const [submittedPlanId, setSubmittedPlanId] = useState(null);

  const isOwner = isOwnerEmail(userEmail);
  const remaining = getRemainingFreeUses(freeUsesCount, userEmail);

  const handleChoosePlan = (plan) => {
    setSelectedPlan(plan);
    setSubmittedPlanId(null);
    trackEvent("plan_selected", { plan_id: plan.id, price: plan.price });
    if (userEmail && !waitlistEmail) setWaitlistEmail(userEmail);
  };

  const handleWaitlistSubmit = (event) => {
    event.preventDefault();
    const cleanEmail = waitlistEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      onToast?.("Please enter a valid email address.", "error");
      return;
    }
    if (!selectedPlan) return;
    saveWaitlistRequest({
      email: cleanEmail,
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      price: selectedPlan.price,
    });
    setSubmittedPlanId(selectedPlan.id);
    onToast?.(`Saved interest for ${selectedPlan.name} (₹${selectedPlan.price})!`, "success");
  };

  return (
    <section className="booking-page pricing-page">
      <div className="booking-hero">
        <p className="booking-eyebrow">SIMPLE, TRANSPARENT PRICING</p>
        <h1>Plans &amp; Pricing</h1>
        <p>
          Your first {FREE_TRIAL_LIMIT} AI trip plans are completely free. After that, pay only when you travel — one-time passes with zero auto-debit. All 109 booking portals, Weekend Chill &amp; Quick Apps stay FREE forever.
        </p>
      </div>

      <div className="booking-content pricing-content">
        {/* Free Trial Status Banner */}
        <div className="pricing-free-banner">
          <div>
            <span className="pricing-free-tag">
              {isOwner ? "OWNER ACCESS" : "FREE STARTER"}
            </span>
            <h2>
              {isOwner
                ? "Unlimited AI Trips Active (Owner Account)"
                : remaining > 0
                  ? `${remaining} of ${FREE_TRIAL_LIMIT} Free AI Trips Remaining`
                  : `You have used all ${FREE_TRIAL_LIMIT} free AI trips`}
            </h2>
            <p>
              {isOwner ? (
                <>
                  Signed in as <strong>{userEmail}</strong>. You have unlimited AI trip
                  generations with no subscription required. Other users receive{" "}
                  <strong>{FREE_TRIAL_LIMIT} free trips</strong> followed by the plans below.
                </>
              ) : (
                <>
                  All <strong>109 booking portals</strong> (flights, hotels, trains, buses,
                  bikes, cars, tours &amp; dining), <strong>Weekend Chill</strong>, <strong>Quick Apps</strong> and <strong>Maps</strong> are always free to use.
                </>
              )}
            </p>
          </div>
          <div className="pricing-free-actions">
            {isOwner ? (
              <button type="button" className="plan-btn" onClick={onOpenPlanner}>
                Plan Unlimited Trip →
              </button>
            ) : remaining > 0 ? (
              <button type="button" className="plan-btn" onClick={onOpenPlanner}>
                Use Free Trip →
              </button>
            ) : (
              <button
                type="button"
                className="plan-btn"
                style={{ background: "#C49A62", color: "var(--on-gold)" }}
                onClick={() => onNavigate("bookings")}
              >
                Explore Free Bookings →
              </button>
            )}
          </div>
        </div>

        {/* 4 Subscription Plans */}
        <div className="pricing-grid">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <article
              key={plan.id}
              className={`pricing-card ${plan.badge === "Most Popular" ? "featured" : ""}`}
            >
              {plan.badge && <span className="pricing-badge">{plan.badge}</span>}

              <div className="pricing-card-head">
                <h3>{plan.name}</h3>
                <div className="pricing-amount">
                  <span className="pricing-currency">₹</span>
                  <strong>{plan.price}</strong>
                  <span className="pricing-period">/ {plan.durationLabel}</span>
                </div>
                <div className="pricing-sub-meta">
                  <span>{plan.unitLabel}</span>
                  {plan.savings && <span className="pricing-save">{plan.savings}</span>}
                </div>
                <p>{plan.description}</p>
              </div>

              <ul className="pricing-features">
                {plan.features.map((feat) => (
                  <li key={feat}>
                    <span aria-hidden="true">✓</span> {feat}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={`pricing-cta-btn ${plan.badge === "Most Popular" ? "primary" : ""}`}
                onClick={() => handleChoosePlan(plan)}
              >
                Choose {plan.name} — ₹{plan.price}
              </button>
            </article>
          ))}
        </div>

        {/* Selected Plan Early Access / Razorpay Notice */}
        {selectedPlan && (
          <div className="pricing-checkout-card">
            <div className="pricing-checkout-top">
              <div>
                <p className="booking-eyebrow">SELECTED PLAN</p>
                <h3>
                  LOKHVIHAR Pro — {selectedPlan.name} (₹{selectedPlan.price})
                </h3>
              </div>
              <button
                type="button"
                className="pricing-close-btn"
                onClick={() => setSelectedPlan(null)}
                aria-label="Close plan box"
              >
                ×
              </button>
            </div>

            {!PAYMENT_GATEWAY_READY && (
              <>
                <div className="booking-demo-notice">
                  <strong>Pay securely via Razorpay (UPI, PhonePe, GPay, Cards):</strong>{" "}
                  {selectedPlan.paymentUrl ? (
                    <>
                      Click the button below —{" "}
                      <strong>₹{selectedPlan.price} is pre-filled &amp; locked</strong>{" "}
                      automatically on Razorpay. After completing payment, send your
                      confirmation email below so we activate your{" "}
                      <strong>{selectedPlan.name}</strong> pass quickly.
                    </>
                  ) : (
                    <>
                      Click the button below, enter{" "}
                      <strong>₹{selectedPlan.price}</strong>, and mention{" "}
                      <strong>&ldquo;{selectedPlan.name}&rdquo;</strong> plus your
                      email in the payment note. After paying, send your confirmation
                      email below so we activate your pass quickly.
                    </>
                  )}
                </div>

                <a
                  href={selectedPlan.paymentUrl || RAZORPAY_ME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="booking-search-button"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textDecoration: "none",
                    marginTop: "0",
                    marginBottom: "14px",
                  }}
                  onClick={() =>
                    trackEvent("razorpay_link_click", {
                      plan_id: selectedPlan.id,
                      price: selectedPlan.price,
                    })
                  }
                >
                  Pay ₹{selectedPlan.price} via Razorpay (UPI / Card) ↗
                </a>

                {submittedPlanId === selectedPlan.id ? (
                  <div className="auth-alert info" role="status">
                    Got it! We saved your email for{" "}
                    <strong>
                      {selectedPlan.name} (₹{selectedPlan.price})
                    </strong>{" "}
                    in this browser. After paying on Razorpay, send your payment ID below.
                  </div>
                ) : (
                  <form className="pricing-waitlist-form" onSubmit={handleWaitlistSubmit}>
                    <input
                      type="email"
                      placeholder="Enter your email address"
                      value={waitlistEmail}
                      onChange={(e) => setWaitlistEmail(e.target.value)}
                      required
                    />
                    <button type="submit">Save My Email</button>
                  </form>
                )}

                <a
                  href={`mailto:support.lokhvihar@gmail.com?subject=${encodeURIComponent(
                    `LOKHVIHAR Payment Confirmation - ${selectedPlan.name} (Rs ${selectedPlan.price})`
                  )}&body=${encodeURIComponent(
                    `Hi LOKHVIHAR team,\n\nI completed payment for the ${selectedPlan.name} plan (₹${selectedPlan.price}) via Razorpay.\n\nEmail: ${waitlistEmail || "[your email]"}\nRazorpay Payment ID: [paste payment ID here]\n`
                  )}`}
                  className="pricing-mail-btn"
                >
                  Send Payment Confirmation Email ↗
                </a>
              </>
            )}
          </div>
        )}

        {/* FAQ */}
        <div className="pricing-faq-card">
          <h3>Frequently Asked Questions</h3>
          <div className="pricing-faq-grid">
            <div>
              <h4>Are booking portals free?</h4>
              <p>
                Yes! All 109 booking portals across flights, hotels, trains, buses,
                rentals, tours and dining stay 100% free. LOKHVIHAR may earn a small
                affiliate commission from partners at no extra cost to you.
              </p>
            </div>
            <div>
              <h4>What happens after my 3 free AI trips?</h4>
              <p>
                You can still view saved trips in My Trips, use Maps, use packing
                checklists, expense splitter and all Booking Portals for free. A Pro
                plan unlocks unlimited new AI trip generations.
              </p>
            </div>
            <div>
              <h4>Which payment methods will be supported?</h4>
              <p>
                UPI (PhonePe, GPay, Paytm), Debit/Credit Cards and Netbanking will be
                enabled via Razorpay once payment verification is live.
              </p>
            </div>
            <div>
              <h4>Is there any monthly auto-debit?</h4>
              <p>
                No! All passes (₹49 Single Trip, ₹99 International, ₹149 5-Trip Pack,
                and ₹499 Annual Unlimited) are simple one-time payments — no hidden renewals.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PricingPage;
