import { useEffect, useMemo, useState } from "react";
import { postAiApi } from "../utils/api";
import { trackEvent } from "../utils/analytics";
import { SmartChecklistBoard, SmartPlanCards } from "./AiSmartOutput";
import { stripMarkdown } from "../utils/aiMarkdown";

const SPLIT_STORAGE_KEY = "lokhvihar-standalone-bills-v1";
const VISA_CHECKS_STORAGE_KEY = "lokhvihar-visa-checks-v1";

const TOOL_TABS = [
  { id: "split", icon: "💸", label: "Split Bills" },
  { id: "hangout", icon: "☕", label: "Hangout & Cafes" },
  { id: "weekends", icon: "📅", label: "2027 Weekends" },
  { id: "visa", icon: "🛂", label: "Visa & eSIM" },
  { id: "currency", icon: "💱", label: "Currency & Claims" },
  { id: "guides", icon: "📖", label: "Travel Guides" },
];

const LONG_WEEKENDS_2027 = [
  {
    title: "Republic Day Weekend",
    dates: "Jan 23 – Jan 26, 2027",
    days: 4,
    start: "2027-01-23",
    end: "2027-01-26",
    tip: "Take Monday Jan 25 off → 4-day trip!",
    dest: "Goa",
    ideas: "Goa · Gokarna · Hampi · Pondicherry",
  },
  {
    title: "Maha Shivaratri Weekend",
    dates: "Mar 6 – Mar 8, 2027",
    days: 3,
    start: "2027-03-06",
    end: "2027-03-08",
    tip: "Direct 3-day weekend (no leave needed).",
    dest: "Tirupati",
    ideas: "Srisailam · Tirupati · Araku · Munnar",
  },
  {
    title: "Holi & Good Friday Break",
    dates: "Mar 26 – Mar 28, 2027",
    days: 3,
    start: "2027-03-26",
    end: "2027-03-28",
    tip: "Direct 3-day weekend (Good Friday Mar 26).",
    dest: "Ooty",
    ideas: "Ooty · Coorg · Vizag · Jaipur",
  },
  {
    title: "Ugadi Spring Escape",
    dates: "Apr 7 – Apr 11, 2027",
    days: 5,
    start: "2027-04-07",
    end: "2027-04-11",
    tip: "Take Apr 8–9 off → 5-day summer kick-off!",
    dest: "Kodaikanal",
    ideas: "Kodaikanal · Munnar · Wayanad · Shimla",
  },
  {
    title: "Independence Day Weekend",
    dates: "Aug 14 – Aug 16, 2027",
    days: 3,
    start: "2027-08-14",
    end: "2027-08-16",
    tip: "Monsoon long weekend — lush green views!",
    dest: "Araku",
    ideas: "Araku Valley · Lonavala · Coorg · Cherrapunji",
  },
  {
    title: "Ganesh Chaturthi Break",
    dates: "Sep 4 – Sep 6, 2027",
    days: 3,
    start: "2027-09-04",
    end: "2027-09-06",
    tip: "Festive 3-day trip with family or friends.",
    dest: "Hyderabad",
    ideas: "Hyderabad · Mumbai · Vijayawada · Mysuru",
  },
  {
    title: "Gandhi Jayanti Weekend",
    dates: "Oct 2 – Oct 4, 2027",
    days: 3,
    start: "2027-10-02",
    end: "2027-10-04",
    tip: "Perfect pleasant weather across India!",
    dest: "Jaipur",
    ideas: "Jaipur · Udaipur · Rishikesh · Alleppey",
  },
  {
    title: "Dussehra Holiday Week",
    dates: "Oct 9 – Oct 12, 2027",
    days: 4,
    start: "2027-10-09",
    end: "2027-10-12",
    tip: "Take 1 day off → 4-day festive getaway!",
    dest: "Mysuru",
    ideas: "Mysuru · Kolkata · Manali · Goa",
  },
  {
    title: "Diwali Festival Escape",
    dates: "Oct 29 – Nov 1, 2027",
    days: 4,
    start: "2027-10-29",
    end: "2027-11-01",
    tip: "Peak holiday — book flights & stays early!",
    dest: "Dubai",
    ideas: "Dubai · Thailand · Goa · Udaipur",
  },
  {
    title: "Christmas & New Year 2028",
    dates: "Dec 24 – Dec 26, 2027",
    days: 3,
    start: "2027-12-24",
    end: "2027-12-26",
    tip: "Book early for Goa, Manali, or Kerala!",
    dest: "Kerala",
    ideas: "Kerala · Goa · Manali · Singapore",
  },
];

const VISA_GUIDES = [
  {
    country: "Thailand",
    visa: "Visa-free / e-VOA (check latest rules before travel)",
    bestTime: "Nov – Apr",
    docs: [
      "Passport valid for 6+ months",
      "Confirmed return flight ticket",
      "Hotel / stay confirmation",
      "Proof of funds (approx. THB 10,000–20,000/person)",
      "Travel insurance & TDAC arrival card if required",
    ],
  },
  {
    country: "Dubai (UAE)",
    visa: "e-Visa / Visa on Arrival (if eligible US/UK/Schengen visa)",
    bestTime: "Nov – Mar",
    docs: [
      "Passport valid for 6+ months",
      "Passport-size photo (white background)",
      "Confirmed return flights & hotel booking",
      "Travel medical insurance",
      "Bank statement (sometimes requested)",
    ],
  },
  {
    country: "Singapore",
    visa: "e-Visa required (apply via authorized agent)",
    bestTime: "Feb – Apr",
    docs: [
      "Passport valid for 6+ months",
      "Visa Form 14A + recent photo",
      "Return flight & hotel confirmations",
      "Last 3 months bank statements",
      "SG Arrival Card (submit 3 days before arrival)",
    ],
  },
  {
    country: "Bali (Indonesia)",
    visa: "e-VOA / Visa on Arrival (approx. IDR 500,000)",
    bestTime: "Apr – Oct",
    docs: [
      "Passport valid for 6+ months",
      "Return / onward flight ticket",
      "Hotel booking confirmation",
      "Bali tourist levy receipt & customs QR",
      "Travel insurance (recommended for scooter rentals)",
    ],
  },
  {
    country: "Vietnam",
    visa: "e-Visa (apply online on official portal)",
    bestTime: "Feb – Apr / Sep – Nov",
    docs: [
      "Passport valid for 6+ months",
      "Approved e-Visa printout",
      "Digital passport photo",
      "Confirmed stay & onward ticket",
      "International eSIM for Grab rides & maps",
    ],
  },
  {
    country: "Malaysia",
    visa: "Visa-free entry (check latest MDAC policy)",
    bestTime: "Dec – Feb / May – Sep",
    docs: [
      "Passport valid for 6+ months",
      "Malaysia Digital Arrival Card (MDAC)",
      "Confirmed return flight ticket",
      "Accommodation booking & funds proof",
    ],
  },
  {
    country: "Europe (Schengen)",
    visa: "Sticker Schengen Visa (VFS appointment required)",
    bestTime: "May – Sep",
    docs: [
      "Passport valid 3+ months past return",
      "Travel medical insurance (€30,000 min)",
      "Cover letter + detailed day-by-day itinerary",
      "Flight reservations, hotel bookings & ITR/bank statements",
    ],
  },
  {
    country: "Maldives",
    visa: "Free Visa on Arrival (30 days)",
    bestTime: "Nov – Apr",
    docs: [
      "Passport valid for 6+ months",
      "IMUGA Traveler Declaration form",
      "Confirmed resort / guesthouse booking",
      "Return flight ticket & sufficient funds",
    ],
  },
];

const ESIM_PARTNERS = [
  { name: "GigSky", badge: "Global Data", url: "https://app.gigsky.com/", desc: "Instant travel eSIM in 190+ countries — no physical SIM swap." },
  { name: "Yesim", badge: "180+ Destinations", url: "https://yesim.tech/", desc: "Pay-as-you-go & unlimited international data plans." },
  { name: "Saily", badge: "By NordVPN", url: "https://saily.com/", desc: "Affordable regional eSIM packs with simple 1-tap setup." },
  { name: "Airalo", badge: "Most Popular", url: "https://www.airalo.com/", desc: "Trusted local & global eSIMs for Asia, Europe & Middle East." },
];

const TRAVEL_GUIDES = [
  {
    id: "goa-budget",
    dest: "Goa",
    tag: "STUDENT BUDGET",
    title: "Goa Under ₹5,000 for Students & Friends",
    summary: "Complete 3-day budget breakdown using sleeper trains/buses, hostels, rented scooters & local beach shacks.",
    readTime: "3 min guide",
    points: [
      "Stay near Anjuna, Vagator, or Calangute hostels (₹500–₹800/night per bed in off-season).",
      "Split a scooter (₹350–₹500/day) between 2 friends — verify helmet & fuel before leaving.",
      "Eat authentic Goan fish/veg thalis at local eateries (₹120–₹180) instead of pricey beach shacks.",
      "Free must-dos: Chapora Fort sunset, Basilica of Bom Jesus, Fontainhas Latin Quarter walk, Palolem Beach.",
    ],
  },
  {
    id: "araku-weekend",
    dest: "Araku",
    tag: "WEEKEND ESCAPE",
    title: "Araku Valley 2-Day Weekend Guide (from Vizag / Vijayawada)",
    summary: "Vistadome train tips, Borra Caves, Coffee Museum, waterfalls & best sunrise viewpoints.",
    readTime: "3 min guide",
    points: [
      "Book the early morning train from Visakhapatnam (VSKP) for 58 tunnels & stunning valley views.",
      "Day 1: Borra Caves → Galikonda Viewpoint → Padmapuram Gardens → Araku Coffee Museum.",
      "Day 2: Chaparai Waterfalls → Tribal Museum → return via Ananthagiri coffee plantations.",
      "Try Bamboo Chicken & fresh Araku filter coffee; carry a light jacket during Nov–Feb.",
    ],
  },
  {
    id: "tirupati-guide",
    dest: "Tirupati",
    tag: "SPIRITUAL TRIP",
    title: "Tirupati & Tirumala Darshan Complete Guide",
    summary: "Smooth planning tips for ₹300 Special Entry Darshan, accommodation, dress code & nearby temples.",
    readTime: "4 min guide",
    points: [
      "Book ₹300 Special Entry Darshan strictly on the official TTD website well in advance.",
      "Traditional attire is mandatory for Special Entry Darshan; keep original Aadhaar/ID handy.",
      "Plan Sri Padmavathi Ammavari Temple & Sri Kalahasti on Day 2 (easy local cab/bus).",
      "Arrive early morning to beat peak weekend queues and store phones safely at lockers.",
    ],
  },
  {
    id: "vizag-guide",
    dest: "Visakhapatnam",
    tag: "COASTAL CITY",
    title: "Vizag Beaches, Cafes & 2-Day Itinerary",
    summary: "From RK Beach sunrise & Kailasagiri to Rushikonda water sports and top seafood spots.",
    readTime: "3 min guide",
    points: [
      "Morning: RK Beach walk + INS Kursura Submarine Museum + TU 142 Aircraft Museum.",
      "Afternoon: Kailasagiri hilltop ropeway + Rushikonda Beach golden hour.",
      "Day 2 option: Simhachalam Temple + Yarada Beach (peaceful & less crowded).",
      "Best budget commute: local city buses & auto apps for short coastal hops.",
    ],
  },
  {
    id: "hyderabad-hangout",
    dest: "Hyderabad",
    tag: "CITY & FOOD",
    title: "Hyderabad Evening Hangouts, Cafes & Biryani Trail",
    summary: "Perfect 1-day weekend plan mixing Old City heritage, Hussain Sagar & Jubilee Hills cafes.",
    readTime: "3 min guide",
    points: [
      "Morning: Charminar + Irani Chai & Osmania biscuits + Laad Bazaar.",
      "Lunch: Authentic Dum Biryani + Salan & Double ka Meetha in Old City or Jubilee Hills.",
      "Evening: Durgam Cheruvu Cable Bridge sunset or Tank Bund / Necklace Road breeze.",
      "Use Hyderabad Metro to skip evening peak traffic cleanly.",
    ],
  },
  {
    id: "manali-group",
    dest: "Manali",
    tag: "MOUNTAINS",
    title: "Manali Budget Group Trip Guide (First-Timers)",
    summary: "How to reach from Delhi/Hyderabad, Solang Valley, Atal Tunnel, Old Manali cafes & packing checklist.",
    readTime: "4 min guide",
    points: [
      "Reach Delhi by train/flight, then take an overnight Volvo bus to Manali (saves 1 hotel night!).",
      "Base yourself in Old Manali for scenic river cafes, walkable vibes & budget hostels.",
      "Cover Hadimba Temple, Solang Valley, Sissu via Atal Tunnel & Mall Road in 3 relaxed days.",
      "Pack thermals, waterproof shoes, sunglasses & moisturizer — weather shifts fast at altitude.",
    ],
  },
];

const FALLBACK_RATES_FROM_INR = {
  INR: 1,
  USD: 0.0119,
  EUR: 0.011,
  GBP: 0.0094,
  AED: 0.0437,
  THB: 0.41,
  SGD: 0.016,
  MYR: 0.053,
  JPY: 1.82,
  AUD: 0.0185,
  CAD: 0.0165,
  CHF: 0.0105,
};

const CURRENCY_LIST = Object.keys(FALLBACK_RATES_FROM_INR);

function computeSettlements(members, expenses) {
  const balances = {};
  members.forEach((m) => {
    balances[m] = 0;
  });

  expenses.forEach((exp) => {
    const amt = Number(exp.amount) || 0;
    if (amt <= 0 || members.length === 0) return;
    const share = amt / members.length;
    if (balances[exp.paidBy] !== undefined) {
      balances[exp.paidBy] += amt;
    }
    members.forEach((m) => {
      balances[m] -= share;
    });
  });

  const debtors = [];
  const creditors = [];
  Object.entries(balances).forEach(([name, bal]) => {
    if (bal < -0.5) debtors.push({ name, amount: -bal });
    else if (bal > 0.5) creditors.push({ name, amount: bal });
  });

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    if (pay > 0.5) {
      transfers.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: Math.round(pay),
      });
    }
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount <= 0.5) i += 1;
    if (creditors[j].amount <= 0.5) j += 1;
  }

  return { balances, transfers };
}

function loadSavedBills() {
  try {
    const raw = JSON.parse(localStorage.getItem(SPLIT_STORAGE_KEY) || "null");
    if (raw && Array.isArray(raw.members) && Array.isArray(raw.expenses)) {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return {
    title: "Hostel / Weekend Split",
    members: ["Varma", "Ravi", "Sai"],
    expenses: [],
  };
}

function ToolsHubPage({ onPlanPreset, onNavigate, onToast }) {
  const [activeTab, setActiveTab] = useState("split");

  // 1. Standalone Bill Splitter state
  const [billTitle, setBillTitle] = useState(() => loadSavedBills().title);
  const [members, setMembers] = useState(() => loadSavedBills().members);
  const [expenses, setExpenses] = useState(() => loadSavedBills().expenses);
  const [newMember, setNewMember] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expPaidBy, setExpPaidBy] = useState(() => loadSavedBills().members[0] || "");

  useEffect(() => {
    try {
      localStorage.setItem(
        SPLIT_STORAGE_KEY,
        JSON.stringify({ title: billTitle, members, expenses })
      );
    } catch {
      // ignore
    }
  }, [billTitle, members, expenses]);

  const totalSpent = useMemo(
    () => expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    [expenses]
  );
  const { balances, transfers } = useMemo(
    () => computeSettlements(members, expenses),
    [members, expenses]
  );

  // 2. Hangout & Cafe Planner state
  const [hangoutCity, setHangoutCity] = useState("Vijayawada");
  const [hangoutBudget, setHangoutBudget] = useState("500");
  const [hangoutSlot, setHangoutSlot] = useState("Evening (4 PM – 9 PM)");
  const [hangoutVibe, setHangoutVibe] = useState("Cafes & Street Food");
  const [hangoutResult, setHangoutResult] = useState("");
  const [hangoutLoading, setHangoutLoading] = useState(false);

  // 4. Visa & eSIM state
  const [selectedCountry, setSelectedCountry] = useState("Thailand");
  const [visaAiResult, setVisaAiResult] = useState("");
  const [visaAiLoading, setVisaAiLoading] = useState(false);
  const [visaFilter, setVisaFilter] = useState("all");
  const [checkedVisaMap, setCheckedVisaMap] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(VISA_CHECKS_STORAGE_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(VISA_CHECKS_STORAGE_KEY, JSON.stringify(checkedVisaMap));
    } catch {
      // ignore storage errors
    }
  }, [checkedVisaMap]);

  // 5. Currency Converter state
  const [amountInput, setAmountInput] = useState("1000");
  const [fromCur, setFromCur] = useState("INR");
  const [toCur, setToCur] = useState("USD");
  const [ratesFromInr, setRatesFromInr] = useState(FALLBACK_RATES_FROM_INR);
  const [rateSource, setRateSource] = useState("Cached estimate");

  // 6. Travel Guides state
  const [openGuideId, setOpenGuideId] = useState(TRAVEL_GUIDES[0].id);

  useEffect(() => {
    if (activeTab !== "currency") return undefined;
    let cancelled = false;
    fetch("https://open.er-api.com/v6/latest/INR")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.result === "success" && data?.rates) {
          setRatesFromInr((prev) => ({ ...prev, ...data.rates, INR: 1 }));
          setRateSource("Live FX rates");
        }
      })
      .catch(() => {
        // Keep safe fallback rates
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const convertedAmount = useMemo(() => {
    const val = Number(amountInput) || 0;
    const fromRate = ratesFromInr[fromCur] || 1;
    const toRate = ratesFromInr[toCur] || 1;
    return (val / fromRate) * toRate;
  }, [amountInput, fromCur, toCur, ratesFromInr]);

  const addMember = (e) => {
    e.preventDefault();
    const clean = newMember.trim();
    if (!clean) return;
    if (members.some((m) => m.toLowerCase() === clean.toLowerCase())) {
      onToast?.("Person already added!", "warning");
      return;
    }
    setMembers((prev) => [...prev, clean]);
    if (!expPaidBy) setExpPaidBy(clean);
    setNewMember("");
  };

  const removeMember = (name) => {
    if (members.length <= 1) {
      onToast?.("Keep at least 1 person in the group.", "warning");
      return;
    }
    setMembers((prev) => {
      const next = prev.filter((m) => m !== name);
      if (expPaidBy === name) setExpPaidBy(next[0] || "");
      return next;
    });
    setExpenses((prev) => prev.filter((e) => e.paidBy !== name));
  };

  const addExpense = (e) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expDesc.trim() || !Number.isFinite(amt) || amt <= 0 || !expPaidBy) {
      onToast?.("Enter description, valid amount & payer.", "error");
      return;
    }
    setExpenses((prev) => [
      { id: `${Date.now()}`, desc: expDesc.trim(), amount: amt, paidBy: expPaidBy },
      ...prev,
    ]);
    setExpDesc("");
    setExpAmount("");
  };

  const shareSettlementWhatsApp = () => {
    const lines = [
      `LOKHVIHAR Bill Split — ${billTitle}`,
      `Total Spent: ₹${Math.round(totalSpent).toLocaleString("en-IN")} (₹${Math.round(totalSpent / Math.max(1, members.length)).toLocaleString("en-IN")}/person)`,
      "",
      ...(expenses.length > 0
        ? [
            "Expenses:",
            ...expenses.map((ex) => `- ${ex.desc}: ₹${ex.amount} (Paid by ${ex.paidBy})`),
            "",
          ]
        : []),
      "Who pays whom:",
      ...(transfers.length > 0
        ? transfers.map((t) => `• ${t.from} → ${t.to}: ₹${t.amount}`)
        : ["• Everyone is settled up!"]),
      "",
      "Split bills free on LOKHVIHAR: https://prayaan-chi.vercel.app/#tools",
    ];
    window.open(
      `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const generateHangoutPlan = async (e) => {
    e.preventDefault();
    if (!hangoutCity.trim()) {
      onToast?.("Enter your city first!", "warning");
      return;
    }
    setHangoutLoading(true);
    setHangoutResult("");
    trackEvent("hangout_plan_generated", { city: hangoutCity.trim(), vibe: hangoutVibe });
    try {
      const prompt = `Create a fun, realistic local hangout plan strictly inside ${hangoutCity.trim()} (do NOT mix neighborhoods from other cities) for ${hangoutSlot} with a budget around ₹${hangoutBudget} per person. Vibe: ${hangoutVibe}. Format strictly as:\n**Evening Hangout Plan – ${hangoutCity.trim()} (${hangoutSlot})**\n*(All prices are rough estimates)*\n\nFor each of 4 to 5 stops:\n- **START TIME – END TIME | Real Spot Name (Area inside ${hangoutCity.trim()})**\n  - *What to try:* concise food/activity items\n  - *Cost:* ₹XXX\n\nThen include:\n**Total Approx. Cost:** ₹XXX – ₹XXX\n**Quick tips:**\n- 3 concise practical bullets (including a veg option tip if relevant).`;
      const data = await postAiApi("chat", { message: prompt, history: [] }, { timeoutMs: 45000 });
      setHangoutResult(data?.reply || "Unable to generate hangout plan right now.");
    } catch (err) {
      onToast?.(err?.message || "Unable to generate hangout plan.", "error");
    } finally {
      setHangoutLoading(false);
    }
  };

  const generateVisaChecklist = async () => {
    setVisaAiLoading(true);
    setVisaAiResult("");
    setVisaFilter("all");
    try {
      const prompt = `For an Indian passport holder travelling to ${selectedCountry}, create a crisp, practical trip checklist. Use exactly these ### section headings:\n### Visa Rules\n### Required Documents\n### Packing Essentials\n### Money & SIM Tips\n### Quick Safety Reminders\nKeep each item as a concise bullet point (max 1 line). For visa/fee/fund rules, remind the traveler to verify on the official embassy portal instead of guaranteeing exact numbers. Add one helpful blockquote tip starting with "> Tip:". Do not use horizontal rules (---).`;
      const data = await postAiApi("chat", { message: prompt, history: [] }, { timeoutMs: 45000 });
      setVisaAiResult(data?.reply || "Unable to load checklist right now.");
    } catch (err) {
      onToast?.(err?.message || "Unable to load checklist.", "error");
    } finally {
      setVisaAiLoading(false);
    }
  };

  const toggleVisaCheck = (key) => {
    setCheckedVisaMap((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const resetCountryVisaChecks = (countryName) => {
    setCheckedVisaMap((prev) => {
      const next = {};
      Object.entries(prev).forEach(([k, v]) => {
        if (!k.startsWith(`${countryName}::`)) next[k] = v;
      });
      return next;
    });
    onToast?.(`Cleared saved checks for ${countryName}.`, "info");
  };

  const copyPlainText = async (raw, label) => {
    try {
      await navigator.clipboard.writeText(stripMarkdown(raw));
      onToast?.(`${label} copied!`, "success");
    } catch {
      onToast?.("Unable to copy automatically.", "warning");
    }
  };

  const selectedVisa =
    VISA_GUIDES.find((v) => v.country === selectedCountry) || VISA_GUIDES[0];

  return (
    <section className="booking-page tools-hub-page">
      <div className="booking-hero">
        <p className="booking-eyebrow">EVERYDAY TRAVEL &amp; HANGOUT SUPER-APP</p>
        <h1>LOKHVIHAR Tools Hub</h1>
        <p>
          Split roommate bills, plan evening cafe hangouts, explore 2027 long weekends,
          check visa &amp; eSIM guides, convert currencies, and claim delayed flights —
          all in one separate space.
        </p>
      </div>

      <div className="booking-content tools-hub-content">
        {/* 6 Tool Tabs */}
        <div className="tools-tab-bar" role="tablist" aria-label="LOKHVIHAR tools">
          {TOOL_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tools-tab-btn ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => {
                setActiveTab(tab.id);
                trackEvent("tools_tab_opened", { tab: tab.id });
              }}
            >
              <span aria-hidden="true">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* 1. STANDALONE EXPENSE SPLITTER */}
        {activeTab === "split" && (
          <div className="tools-panel">
            <div className="tools-panel-head">
              <div>
                <p className="booking-eyebrow">DAILY &amp; TRIP BILL SPLITTER</p>
                <h2>Split Bills With Friends</h2>
              </div>
              <button
                type="button"
                className="results-action-btn whatsapp"
                onClick={shareSettlementWhatsApp}
              >
                Share on WhatsApp ↗
              </button>
            </div>

            <div className="tools-grid-2">
              <div className="tools-subcard">
                <label className="tools-label" htmlFor="bill-title">Group / Outing Name</label>
                <input
                  id="bill-title"
                  value={billTitle}
                  onChange={(e) => setBillTitle(e.target.value)}
                  placeholder="e.g. Hostel Rent, Movie Night, Goa Trip"
                />

                <h4 className="tools-subtitle">Members ({members.length})</h4>
                <div className="tools-member-chips">
                  {members.map((m) => (
                    <span key={m} className="tools-chip">
                      {m}
                      <button
                        type="button"
                        onClick={() => removeMember(m)}
                        aria-label={`Remove ${m}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <form className="tools-inline-form" onSubmit={addMember}>
                  <input
                    value={newMember}
                    onChange={(e) => setNewMember(e.target.value)}
                    placeholder="Add friend name"
                  />
                  <button type="submit" className="tools-small-btn">+ Add</button>
                </form>

                <h4 className="tools-subtitle">Add Bill / Expense</h4>
                <form className="tools-stack-form" onSubmit={addExpense}>
                  <input
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    placeholder="What was it for? (e.g. Dinner, Cab, Rent)"
                  />
                  <div className="tools-inline-form">
                    <input
                      type="number"
                      min="1"
                      step="any"
                      value={expAmount}
                      onChange={(e) => setExpAmount(e.target.value)}
                      placeholder="Amount (₹)"
                    />
                    <select value={expPaidBy} onChange={(e) => setExpPaidBy(e.target.value)}>
                      {members.map((m) => (
                        <option key={m} value={m}>
                          Paid by {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="booking-search-button" style={{ marginTop: 6 }}>
                    + Add Expense
                  </button>
                </form>
              </div>

              <div className="tools-subcard">
                <div className="tools-summary-strip">
                  <div>
                    <span>Total Spent</span>
                    <strong>₹{Math.round(totalSpent).toLocaleString("en-IN")}</strong>
                  </div>
                  <div>
                    <span>Per Person</span>
                    <strong>
                      ₹{Math.round(totalSpent / Math.max(1, members.length)).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>

                <h4 className="tools-subtitle">Optimal Settlement</h4>
                {transfers.length === 0 ? (
                  <p className="tools-empty">
                    {expenses.length === 0
                      ? "Add expenses on the left to see who owes whom."
                      : "Everyone is completely settled up!"}
                  </p>
                ) : (
                  <ul className="tools-transfer-list">
                    {transfers.map((t, idx) => (
                      <li key={idx}>
                        <span>
                          <strong>{t.from}</strong> pays <strong>{t.to}</strong>
                        </span>
                        <span className="tools-transfer-amt">₹{t.amount}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <h4 className="tools-subtitle">Balances</h4>
                <div className="tools-balance-list">
                  {members.map((m) => {
                    const b = Math.round(balances[m] || 0);
                    return (
                      <div key={m} className="tools-balance-row">
                        <span>{m}</span>
                        <strong className={b > 0 ? "pos" : b < 0 ? "neg" : ""}>
                          {b > 0 ? `+₹${b} (gets)` : b < 0 ? `-₹${Math.abs(b)} (owes)` : "₹0"}
                        </strong>
                      </div>
                    );
                  })}
                </div>

                {expenses.length > 0 && (
                  <>
                    <div className="tools-row-between">
                      <h4 className="tools-subtitle" style={{ margin: 0 }}>
                        Expenses ({expenses.length})
                      </h4>
                      <button
                        type="button"
                        className="tools-link-danger"
                        onClick={() => setExpenses([])}
                      >
                        Clear All
                      </button>
                    </div>
                    <ul className="tools-expense-list">
                      {expenses.map((ex) => (
                        <li key={ex.id}>
                          <div>
                            <strong>{ex.desc}</strong>
                            <small>Paid by {ex.paidBy}</small>
                          </div>
                          <div className="tools-exp-right">
                            <span>₹{ex.amount}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setExpenses((prev) => prev.filter((item) => item.id !== ex.id))
                              }
                              aria-label="Delete expense"
                            >
                              ×
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. LOCAL HANGOUT & CAFE PLANNER */}
        {activeTab === "hangout" && (
          <div className="tools-panel">
            <div className="tools-panel-head">
              <div>
                <p className="booking-eyebrow">1-DAY / EVENING OUTING PLANNER</p>
                <h2>Weekend Hangout &amp; Cafe Plan</h2>
              </div>
            </div>

            <form className="tools-hangout-form" onSubmit={generateHangoutPlan}>
              <div className="tools-grid-2">
                <div className="booking-field">
                  <label htmlFor="hangout-city">Your City</label>
                  <input
                    id="hangout-city"
                    value={hangoutCity}
                    onChange={(e) => setHangoutCity(e.target.value)}
                    placeholder="e.g. Vijayawada, Hyderabad, Vizag, Bengaluru"
                  />
                </div>
                <div className="booking-field">
                  <label htmlFor="hangout-budget">Budget Per Person (₹)</label>
                  <select
                    id="hangout-budget"
                    value={hangoutBudget}
                    onChange={(e) => setHangoutBudget(e.target.value)}
                  >
                    <option value="300">Under ₹300</option>
                    <option value="500">Under ₹500</option>
                    <option value="1000">Under ₹1,000</option>
                    <option value="2000">Under ₹2,000</option>
                  </select>
                </div>
                <div className="booking-field">
                  <label htmlFor="hangout-slot">Time Slot</label>
                  <select
                    id="hangout-slot"
                    value={hangoutSlot}
                    onChange={(e) => setHangoutSlot(e.target.value)}
                  >
                    <option>Evening (4 PM – 9 PM)</option>
                    <option>Half-Day Morning (8 AM – 1 PM)</option>
                    <option>Full Day Outing (9 AM – 8 PM)</option>
                    <option>Night Drive &amp; Dinner (7 PM – 11 PM)</option>
                  </select>
                </div>
                <div className="booking-field">
                  <label htmlFor="hangout-vibe">Outing Vibe</label>
                  <select
                    id="hangout-vibe"
                    value={hangoutVibe}
                    onChange={(e) => setHangoutVibe(e.target.value)}
                  >
                    <option>Cafes &amp; Street Food</option>
                    <option>Friends Fun, Movies &amp; Mall</option>
                    <option>Temples &amp; Peaceful Evening</option>
                    <option>Nature, Lake &amp; Sunset Views</option>
                    <option>Couple Date Evening</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="booking-search-button"
                disabled={hangoutLoading}
              >
                {hangoutLoading ? "Creating Your Hangout Plan..." : "Generate Hangout Plan →"}
              </button>
            </form>

            {hangoutResult && (
              <SmartPlanCards
                markdown={hangoutResult}
                title={`${hangoutCity} — ${hangoutVibe}`}
                city={hangoutCity.trim()}
                budget={hangoutBudget}
                slot={hangoutSlot}
                vibe={hangoutVibe}
                onPlanFullTrip={() => onPlanPreset?.({ destination: hangoutCity.trim() })}
                quickLinks={
                  <div className="tools-quick-links">
                    <a href="https://www.zomato.com/" target="_blank" rel="noopener noreferrer">Zomato ↗</a>
                    <a href="https://www.eazydiner.com/" target="_blank" rel="noopener noreferrer">EazyDiner ↗</a>
                    <a href="https://in.bookmyshow.com/" target="_blank" rel="noopener noreferrer">BookMyShow ↗</a>
                    <button
                      type="button"
                      className="smart-icon-btn"
                      onClick={() => copyPlainText(hangoutResult, "Hangout plan")}
                    >
                      Copy Plan
                    </button>
                    <button
                      type="button"
                      className="results-action-btn whatsapp"
                      onClick={() =>
                        window.open(
                          `https://wa.me/?text=${encodeURIComponent(
                            `${hangoutCity} Hangout Plan (${hangoutVibe}):\n\n${stripMarkdown(hangoutResult)}\n\nPlan on LOKHVIHAR: https://prayaan-chi.vercel.app/#tools`
                          )}`,
                          "_blank",
                          "noopener,noreferrer"
                        )
                      }
                    >
                      Share on WhatsApp ↗
                    </button>
                  </div>
                }
              />
            )}
          </div>
        )}

        {/* 3. 2027 LONG WEEKENDS CALENDAR */}
        {activeTab === "weekends" && (
          <div className="tools-panel">
            <div className="tools-panel-head">
              <div>
                <p className="booking-eyebrow">INDIA HOLIDAY PLANNER</p>
                <h2>2027 Long Weekends Calendar</h2>
              </div>
            </div>

            <div className="tools-cards-grid">
              {LONG_WEEKENDS_2027.map((wk) => (
                <article key={wk.title} className="tools-mini-card">
                  <div className="tools-mini-top">
                    <span className="tools-badge">{wk.days} Days</span>
                    <span className="tools-date">{wk.dates}</span>
                  </div>
                  <h3>{wk.title}</h3>
                  <p className="tools-tip">{wk.tip}</p>
                  <p className="tools-ideas">Top spots: {wk.ideas}</p>
                  <button
                    type="button"
                    className="booking-search-button"
                    style={{ marginTop: 12, padding: "12px 16px", fontSize: "14px" }}
                    onClick={() =>
                      onPlanPreset?.({
                        destination: wk.dest,
                        startDate: wk.start,
                        endDate: wk.end,
                      })
                    }
                  >
                    Plan {wk.dest} Trip →
                  </button>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 4. VISA & TRAVEL ESSENTIALS */}
        {activeTab === "visa" && (
          <div className="tools-panel">
            <div className="tools-panel-head">
              <div>
                <p className="booking-eyebrow">INDIAN PASSPORT QUICK CHECKER</p>
                <h2>Visa Checklist &amp; International eSIMs</h2>
              </div>
            </div>

            <div className="tools-visa-pills">
              {VISA_GUIDES.map((v) => (
                <button
                  key={v.country}
                  type="button"
                  className={`tools-pill ${selectedCountry === v.country ? "active" : ""}`}
                  onClick={() => {
                    setSelectedCountry(v.country);
                    setVisaAiResult("");
                  }}
                >
                  {v.country}
                </button>
              ))}
            </div>

            <div className="tools-subcard" style={{ marginTop: 16 }}>
              <div className="tools-mini-top">
                <h3 style={{ margin: 0 }}>{selectedVisa.country}</h3>
                <span className="tools-badge">Best: {selectedVisa.bestTime}</span>
              </div>
              <p className="tools-tip" style={{ marginTop: 8 }}>
                <strong>Visa rule:</strong> {selectedVisa.visa}
              </p>

              {/* Static quick checklist is also interactive right away */}
              <ul className="smart-check-items compact">
                {selectedVisa.docs.map((doc, idx) => {
                  const quickKey = `${selectedVisa.country}::quick::${idx}`;
                  const done = Boolean(checkedVisaMap[quickKey]);
                  return (
                    <li key={quickKey} className={done ? "checked" : ""}>
                      <button
                        type="button"
                        className="smart-check-row"
                        onClick={() => toggleVisaCheck(quickKey)}
                        aria-pressed={done}
                      >
                        <span className={`smart-checkbox ${done ? "checked" : ""}`} aria-hidden="true">
                          {done ? "✓" : ""}
                        </span>
                        <span className="smart-check-text">{doc}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                className="booking-search-button"
                style={{ marginTop: 12 }}
                disabled={visaAiLoading}
                onClick={generateVisaChecklist}
              >
                {visaAiLoading
                  ? "Building Interactive Smart Checklist..."
                  : `Generate Interactive AI Checklist for ${selectedVisa.country} →`}
              </button>

              {visaAiResult && (
                <SmartChecklistBoard
                  markdown={visaAiResult}
                  country={selectedVisa.country}
                  checkedMap={checkedVisaMap}
                  onToggleItem={toggleVisaCheck}
                  onResetChecks={() => resetCountryVisaChecks(selectedVisa.country)}
                  filter={visaFilter}
                  onFilterChange={setVisaFilter}
                  onCopy={() => copyPlainText(visaAiResult, `${selectedVisa.country} checklist`)}
                  onShareWhatsApp={() =>
                    window.open(
                      `https://wa.me/?text=${encodeURIComponent(
                        `LOKHVIHAR ${selectedVisa.country} Trip Checklist (Indian Passport):\n\n${stripMarkdown(visaAiResult)}\n\nInteractive checklist: https://prayaan-chi.vercel.app/#tools`
                      )}`,
                      "_blank",
                      "noopener,noreferrer"
                    )
                  }
                  onPlanTrip={() =>
                    onPlanPreset?.({
                      destination: selectedVisa.country.replace(/\s*\(.*?\)\s*/g, "").trim(),
                    })
                  }
                />
              )}

              <p className="tools-disclaimer">
                Note: Visa rules change frequently — always verify with the official embassy portal before booking.
              </p>
            </div>

            <h3 className="tools-section-title">Save on Roaming — Travel eSIMs</h3>
            <div className="tools-cards-grid">
              {ESIM_PARTNERS.map((esim) => (
                <article key={esim.name} className="tools-mini-card">
                  <div className="tools-mini-top">
                    <strong>{esim.name}</strong>
                    <span className="tools-badge">{esim.badge}</span>
                  </div>
                  <p className="tools-ideas">{esim.desc}</p>
                  <a
                    href={esim.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="booking-portal-cta"
                    style={{ marginTop: 12 }}
                  >
                    Open {esim.name} ↗
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 5. CURRENCY CONVERTER & FLIGHT DELAY CLAIMS */}
        {activeTab === "currency" && (
          <div className="tools-panel">
            <div className="tools-grid-2">
              <div className="tools-subcard">
                <p className="booking-eyebrow">TRAVEL MONEY TOOL</p>
                <h2 style={{ marginBottom: 14 }}>Currency Converter</h2>
                <div className="booking-field">
                  <label htmlFor="fx-amount">Amount</label>
                  <input
                    id="fx-amount"
                    type="number"
                    min="0"
                    step="any"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                  />
                </div>
                <div className="tools-inline-form" style={{ marginTop: 12 }}>
                  <select value={fromCur} onChange={(e) => setFromCur(e.target.value)}>
                    {CURRENCY_LIST.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="tools-small-btn"
                    onClick={() => {
                      setFromCur(toCur);
                      setToCur(fromCur);
                    }}
                    aria-label="Swap currencies"
                  >
                    ⇄
                  </button>
                  <select value={toCur} onChange={(e) => setToCur(e.target.value)}>
                    {CURRENCY_LIST.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="tools-fx-result">
                  <span>{Number(amountInput || 0).toLocaleString("en-IN")} {fromCur} =</span>
                  <strong>
                    {convertedAmount.toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}{" "}
                    {toCur}
                  </strong>
                  <small>{rateSource} · Approximate reference</small>
                </div>
              </div>

              <div className="tools-subcard">
                <p className="booking-eyebrow">FLIGHT DISRUPTION HELP</p>
                <h2 style={{ marginBottom: 10 }}>Flight Delayed or Cancelled?</h2>
                <p className="tools-ideas" style={{ marginBottom: 14 }}>
                  For international flights (especially Europe / UK routes), airlines may owe
                  up to <strong>€250 – €600</strong> for major delays, cancellations, or denied boarding.
                </p>
                <div className="tools-stack-form">
                  <a
                    href="https://www.airhelp.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="booking-portal-cta"
                  >
                    Check Claim on AirHelp ↗
                  </a>
                  <a
                    href="https://www.compensair.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="booking-portal-cta"
                  >
                    Check Claim on Compensair ↗
                  </a>
                  <a
                    href="https://radicalstorage.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tools-secondary-link"
                  >
                    Need Luggage Storage? Radical Storage ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. ORIGINAL TRAVEL & FOOD GUIDES */}
        {activeTab === "guides" && (
          <div className="tools-panel">
            <div className="tools-panel-head">
              <div>
                <p className="booking-eyebrow">ORIGINAL DESTINATION GUIDES</p>
                <h2>Travel &amp; Budget Guides</h2>
              </div>
            </div>

            <div className="tools-cards-grid">
              {TRAVEL_GUIDES.map((g) => {
                const isOpen = openGuideId === g.id;
                return (
                  <article key={g.id} className="tools-mini-card">
                    <div className="tools-mini-top">
                      <span className="tools-badge">{g.tag}</span>
                      <span className="tools-date">{g.readTime}</span>
                    </div>
                    <h3>{g.title}</h3>
                    <p className="tools-ideas">{g.summary}</p>
                    {isOpen && (
                      <ul className="tools-check-list" style={{ marginTop: 10 }}>
                        {g.points.map((pt) => (
                          <li key={pt}>• {pt}</li>
                        ))}
                      </ul>
                    )}
                    <div className="tools-guide-actions">
                      <button
                        type="button"
                        className="tools-small-btn"
                        onClick={() => setOpenGuideId(isOpen ? "" : g.id)}
                      >
                        {isOpen ? "Hide Guide" : "Read Guide"}
                      </button>
                      <button
                        type="button"
                        className="tools-small-btn gold"
                        onClick={() => onPlanPreset?.({ destination: g.dest })}
                      >
                        Plan {g.dest} →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="tools-guide-footer">
              <button
                type="button"
                className="booking-search-button"
                onClick={() => onNavigate?.("bookings")}
              >
                Explore All 109 Booking Portals →
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="booking-footer">
        <p>LOKHVIHAR</p>
        <span>Explore the world. Plan your journey. Travel better.</span>
      </div>
    </section>
  );
}

export default ToolsHubPage;
