import { isOwnerEmail } from "../data/plans";

const BACKEND_API_BASE = (
  import.meta.env.VITE_OWNER_SESSION_API_BASE ||
  "https://prayaan-v6yg.onrender.com/api"
).replace(/\/+$/, "");

export const OWNER_ACTIVE_SESSIONS_KEY = "lokhvihar-owner-active-sessions";
const CLAIM_TIMEOUT_MS = 12000;

const pendingClaims = new Map();
const needsRemoteClaim = new Set();

const normalizeEmail = (email = "") => String(email || "").trim().toLowerCase();

const readLocalOwnerSessions = () => {
  try {
    const parsed = JSON.parse(
      localStorage.getItem(OWNER_ACTIVE_SESSIONS_KEY) || "{}"
    );
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
};

const writeLocalOwnerSessions = (map) => {
  try {
    localStorage.setItem(OWNER_ACTIVE_SESSIONS_KEY, JSON.stringify(map));
  } catch {
    /* storage unavailable */
  }
};

export function recordLocalOwnerSession(email, sessionToken) {
  const cleanEmail = normalizeEmail(email);
  if (!isOwnerEmail(cleanEmail) || !sessionToken) return;
  const map = readLocalOwnerSessions();
  map[cleanEmail] = sessionToken;
  writeLocalOwnerSessions(map);
}

export function isLocalOwnerSessionActive(email, sessionToken) {
  const cleanEmail = normalizeEmail(email);
  if (!isOwnerEmail(cleanEmail) || !sessionToken) return true;
  const map = readLocalOwnerSessions();
  const activeToken = map[cleanEmail];
  if (!activeToken) return true;
  return activeToken === sessionToken;
}

export function clearLocalOwnerSessionIfMatch(email, sessionToken) {
  const cleanEmail = normalizeEmail(email);
  if (!isOwnerEmail(cleanEmail) || !sessionToken) return;
  const map = readLocalOwnerSessions();
  if (map[cleanEmail] === sessionToken) {
    delete map[cleanEmail];
    writeLocalOwnerSessions(map);
  }
}

async function postOwnerSession(path, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLAIM_TIMEOUT_MS);
  try {
    const response = await fetch(`${BACKEND_API_BASE}/owner-session/${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function claimOwnerSession(email, sessionToken) {
  const cleanEmail = normalizeEmail(email);
  if (!isOwnerEmail(cleanEmail) || !sessionToken) {
    return Promise.resolve({ enforced: false, active: true });
  }

  recordLocalOwnerSession(cleanEmail, sessionToken);
  needsRemoteClaim.add(`${cleanEmail}:${sessionToken}`);

  const promise = postOwnerSession("claim", {
    email: cleanEmail,
    session_token: sessionToken,
  }).then((result) => {
    pendingClaims.delete(cleanEmail);
    if (result && result.active) {
      needsRemoteClaim.delete(`${cleanEmail}:${sessionToken}`);
      return result;
    }
    return { enforced: true, active: true, deferred: true };
  });

  pendingClaims.set(cleanEmail, promise);
  return promise;
}

export async function verifyOwnerSession(email, sessionToken) {
  const cleanEmail = normalizeEmail(email);
  if (!isOwnerEmail(cleanEmail) || !sessionToken) {
    return { enforced: false, active: true };
  }

  // Instant same-browser check across tabs
  if (!isLocalOwnerSessionActive(cleanEmail, sessionToken)) {
    return {
      enforced: true,
      active: false,
      reason: "logged_in_elsewhere",
    };
  }

  const inFlight = pendingClaims.get(cleanEmail);
  if (inFlight) {
    await inFlight;
  }

  // If this tab just logged in while the backend was waking up / unreachable,
  // retry claiming instead of verifying until the first claim lands.
  const claimKey = `${cleanEmail}:${sessionToken}`;
  if (needsRemoteClaim.has(claimKey)) {
    const claimed = await claimOwnerSession(cleanEmail, sessionToken);
    if (claimed?.deferred) {
      return { enforced: true, active: true, unreachable: true };
    }
    return claimed;
  }

  const result = await postOwnerSession("verify", {
    email: cleanEmail,
    session_token: sessionToken,
  });

  if (!result) {
    // Do not falsely kick out the user on temporary network errors or cold starts.
    return { enforced: true, active: true, unreachable: true };
  }

  return result;
}

export async function releaseOwnerSession(email, sessionToken) {
  const cleanEmail = normalizeEmail(email);
  if (!isOwnerEmail(cleanEmail) || !sessionToken) return;

  needsRemoteClaim.delete(`${cleanEmail}:${sessionToken}`);
  clearLocalOwnerSessionIfMatch(cleanEmail, sessionToken);

  await postOwnerSession("release", {
    email: cleanEmail,
    session_token: sessionToken,
  });
}
