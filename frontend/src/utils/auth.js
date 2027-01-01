/**
 * LOKHVIHAR Local Account Auth Helper
 *
 * Uses salted SHA-256 hashing via Web Crypto API for local browser accounts
 * so raw passwords are never stored in plain text.
 * Replace these functions with Firebase Auth or Supabase Auth once cloud
 * authentication is configured.
 */

const USERS_KEY = "lokhvihar-users";
const SESSION_KEY = "lokhvihar-session";

const readUsers = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeUsers = (users) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const generateSalt = () => {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
};

const hashPassword = async (password, salt) => {
  const value = `${salt}:${password}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0")
    ).join("");
  }
  // Fallback for insecure contexts without SubtleCrypto
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16)}`;
};

const generateSessionToken = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sess-${Date.now().toString(16)}-${generateSalt()}`;
};

const toPublicUser = (user, sessionToken = generateSessionToken()) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  sessionToken,
});

export function ensureSessionToken(user) {
  if (!user || !user.email) return user;
  if (user.sessionToken) return user;
  const updated = { ...user, sessionToken: generateSessionToken() };
  const inLocal = Boolean(localStorage.getItem(SESSION_KEY));
  persistSession(updated, inLocal);
  return updated;
}

const persistSession = (publicUser, remember = true) => {
  const payload = JSON.stringify(publicUser);
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  if (remember) {
    localStorage.setItem(SESSION_KEY, payload);
  } else {
    sessionStorage.setItem(SESSION_KEY, payload);
  }
};

export function getCurrentSession() {
  try {
    const raw =
      localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

export function getPasswordStrength(password = "") {
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) return { score: 0, label: "", color: "transparent" };
  if (score <= 1) return { score: 1, label: "Weak", color: "#d9534f" };
  if (score === 2) return { score: 2, label: "Fair", color: "#e6a23c" };
  if (score === 3) return { score: 3, label: "Good", color: "#3d8b40" };
  return { score: 4, label: "Strong", color: "#234d38" };
}

export async function registerUser({ name, email, password, remember = true }) {
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (cleanName.length < 2) {
    throw new Error("Please enter your full name (at least 2 characters).");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (String(password || "").length < 6) {
    throw new Error("Password must be at least 6 characters long.");
  }

  const users = readUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error("An account with this email already exists. Please Sign In instead.");
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);

  const newUser = {
    id: `usr-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, newUser]);
  const publicUser = toPublicUser(newUser);
  persistSession(publicUser, remember);
  return publicUser;
}

export async function signInUser({ email, password, remember = true }) {
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!password) {
    throw new Error("Please enter your password.");
  }

  const users = readUsers();
  const match = users.find((u) => u.email === cleanEmail);
  if (!match) {
    throw new Error("No account found with this email. Please create an account first.");
  }

  const computed = await hashPassword(password, match.salt);
  if (computed !== match.passwordHash) {
    throw new Error("Incorrect password. Please try again.");
  }

  const publicUser = toPublicUser(match);
  persistSession(publicUser, remember);
  return publicUser;
}

export function updateProfileName(userId, newName) {
  const cleanName = String(newName || "").trim();
  if (cleanName.length < 2) {
    throw new Error("Name must be at least 2 characters.");
  }

  const users = readUsers();
  const updatedUsers = users.map((u) =>
    u.id === userId ? { ...u, name: cleanName } : u
  );
  writeUsers(updatedUsers);

  const session = getCurrentSession();
  if (session && session.id === userId) {
    const updatedSession = { ...session, name: cleanName };
    const inLocal = Boolean(localStorage.getItem(SESSION_KEY));
    persistSession(updatedSession, inLocal);
    return updatedSession;
  }
  return session;
}

export function signInWithGoogleCredential(credential, remember = true) {
  if (!credential || typeof credential !== "string") {
    throw new Error("Invalid Google sign-in token.");
  }

  const parts = credential.split(".");
  if (parts.length < 2) {
    throw new Error("Unable to read Google profile data.");
  }

  // Decode base64url JWT payload safely
  const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const jsonPayload = decodeURIComponent(
    atob(padded)
      .split("")
      .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
      .join("")
  );
  const payload = JSON.parse(jsonPayload);

  if (!payload?.email) {
    throw new Error("Google account did not return an email address.");
  }

  const cleanEmail = String(payload.email).trim().toLowerCase();
  const cleanName = String(payload.name || cleanEmail.split("@")[0]).trim();
  const users = readUsers();
  let existing = users.find((u) => u.email === cleanEmail);

  if (!existing) {
    existing = {
      id: `google-${payload.sub || Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      picture: payload.picture || "",
      provider: "google",
      createdAt: new Date().toISOString(),
    };
    writeUsers([...users, existing]);
  }

  const publicUser = {
    id: existing.id,
    name: existing.name || cleanName,
    email: existing.email,
    picture: payload.picture || existing.picture || "",
    provider: "google",
    createdAt: existing.createdAt,
    sessionToken: generateSessionToken(),
  };
  persistSession(publicUser, remember);
  return publicUser;
}

export function signOutUser() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
