const LOCAL_EVENTS_KEY = "lokhvihar-local-activity-v1";
const LOCAL_USERS_KEY = "lokhvihar-local-users-v1";
const MAX_LOCAL_EVENTS = 150;

const FALLBACK_SUPABASE_URL = "https://nuckiumjcuyluvkpyxgt.supabase.co";
const FALLBACK_SUPABASE_KEY = "sb_publishable_ytS2esb7jpWqUvBluIObvA_aWqx6CeM";

const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL)
  .trim()
  .replace(/\/+$/, "");
const SUPABASE_ANON_KEY = String(
  import.meta.env.VITE_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_KEY
).trim();

function buildSupabaseHeaders(extra = {}) {
  const headers = {
    "Content-Type": "application/json",
    apikey: SUPABASE_ANON_KEY,
    ...extra,
  };
  // Legacy JWT anon keys (eyJ...) also accept Authorization Bearer; new sb_publishable_ keys only require apikey
  if (SUPABASE_ANON_KEY.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

export function getAnalyticsConfigStatus() {
  return {
    ga4: true,
    clarity: true,
    supabase: Boolean(SUPABASE_URL && SUPABASE_ANON_KEY),
    supabaseUrl: SUPABASE_URL,
  };
}

function getCurrentEmailFromStorage() {
  try {
    const raw = JSON.parse(localStorage.getItem("lokhvihar-user") || "null");
    return String(raw?.email || "").trim().toLowerCase();
  } catch {
    return "";
  }
}

function getCurrentPageHash() {
  if (typeof window === "undefined") return "home";
  return (window.location.hash || "#home").replace(/^#/, "") || "home";
}

function pushLocalEvent(entry) {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_EVENTS_KEY) || "[]");
    const list = Array.isArray(raw) ? raw : [];
    localStorage.setItem(
      LOCAL_EVENTS_KEY,
      JSON.stringify([entry, ...list].slice(0, MAX_LOCAL_EVENTS))
    );
  } catch {
    // ignore storage errors
  }
}

function upsertLocalUser({ email, name, provider }) {
  if (!email) return;
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || "[]");
    const list = Array.isArray(raw) ? raw : [];
    const now = new Date().toISOString();
    const clean = String(email).trim().toLowerCase();
    const idx = list.findIndex((u) => u.email === clean);
    if (idx >= 0) {
      list[idx] = {
        ...list[idx],
        name: name || list[idx].name,
        provider: provider || list[idx].provider,
        last_active: now,
        login_count: (list[idx].login_count || 1) + 1,
      };
    } else {
      list.unshift({
        email: clean,
        name: name || "",
        provider: provider || "email",
        first_seen: now,
        last_active: now,
        login_count: 1,
      });
    }
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(list.slice(0, 100)));
  } catch {
    // ignore storage errors
  }
}

export function getLocalPreviewData() {
  try {
    const events = JSON.parse(localStorage.getItem(LOCAL_EVENTS_KEY) || "[]");
    const users = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || "[]");
    return {
      total_users: Array.isArray(users) ? users.length : 0,
      total_events: Array.isArray(events) ? events.length : 0,
      users: Array.isArray(users) ? users : [],
      events: Array.isArray(events) ? events : [],
    };
  } catch {
    return { total_users: 0, total_events: 0, users: [], events: [] };
  }
}

export function clearLocalPreviewData() {
  try {
    localStorage.removeItem(LOCAL_EVENTS_KEY);
    localStorage.removeItem(LOCAL_USERS_KEY);
  } catch {
    // ignore
  }
}

export function recordActivityEvent(eventName, meta = {}, pageOverride = "") {
  if (typeof window === "undefined") return;
  const page = pageOverride || getCurrentPageHash();
  const userEmail = getCurrentEmailFromStorage();
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    event_name: String(eventName || "event"),
    page,
    user_email: userEmail,
    meta: meta && typeof meta === "object" ? meta : {},
    created_at: new Date().toISOString(),
  };

  pushLocalEvent(entry);

  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    fetch(`${SUPABASE_URL}/rest/v1/user_events`, {
      method: "POST",
      headers: buildSupabaseHeaders({ Prefer: "return=minimal" }),
      body: JSON.stringify({
        event_name: entry.event_name,
        page: entry.page,
        user_email: entry.user_email,
        meta: entry.meta,
      }),
    }).catch(() => {
      // keep non-blocking
    });
  }
}

export function recordUserLogin({ email, name = "", provider = "email" }) {
  if (!email) return;
  upsertLocalUser({ email, name, provider });
  recordActivityEvent("user_signed_in", { provider }, "auth");

  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    fetch(`${SUPABASE_URL}/rest/v1/rpc/record_user_login`, {
      method: "POST",
      headers: buildSupabaseHeaders(),
      body: JSON.stringify({
        p_email: String(email).trim().toLowerCase(),
        p_name: String(name || "").trim(),
        p_provider: String(provider || "email").trim(),
      }),
    }).catch(() => {
      // keep non-blocking
    });
  }
}

export async function fetchCloudAdminDashboard(passcode, limit = 150) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Supabase environment variables are not configured yet.");
  }
  const cleanCode = String(passcode || "").trim();
  if (!cleanCode) {
    throw new Error("Enter your Supabase admin passcode.");
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_admin_dashboard`, {
    method: "POST",
    headers: buildSupabaseHeaders(),
    body: JSON.stringify({ p_passcode: cleanCode, p_limit: limit }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.message || "Invalid admin passcode or Supabase RPC not set up yet.");
  }

  return res.json();
}
