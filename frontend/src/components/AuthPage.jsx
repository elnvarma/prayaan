import { useEffect, useRef, useState } from "react";
import {
  getPasswordStrength,
  registerUser,
  signInUser,
  signInWithGoogleCredential,
} from "../utils/auth";

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();

function AuthPage({ onAuthSuccess, onNavigate }) {
  const [mode, setMode] = useState("signin"); // "signin" | "signup" | "forgot"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const googleBtnRef = useRef(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || mode === "forgot") return undefined;

    const renderGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            try {
              const user = signInWithGoogleCredential(response.credential, remember);
              onAuthSuccess(user);
            } catch (err) {
              setErrorMsg(err.message || "Google Sign-In failed. Please try again.");
            }
          },
        });
        googleBtnRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          width: 320,
        });
      } catch {
        // Fallback stays visible if GIS fails to initialize
      }
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return undefined;
    }

    const existingScript = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      existingScript.addEventListener("load", renderGoogleButton);
      return () => existingScript.removeEventListener("load", renderGoogleButton);
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", renderGoogleButton);
    document.head.appendChild(script);
    return () => script.removeEventListener("load", renderGoogleButton);
  }, [mode, remember, onAuthSuccess]);

  const strength = getPasswordStrength(password);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg("");
    setInfoMsg("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    if (mode === "forgot") {
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setErrorMsg("Please enter the email address associated with your account.");
        return;
      }
      setInfoMsg(
        "Email-based password reset will be active once cloud authentication (Firebase / Supabase) is connected. For this local browser preview, create a new account with a different email if you forgot your password."
      );
      return;
    }

    if (mode === "signup") {
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match. Please re-enter carefully.");
        return;
      }
      if (!agreeTerms) {
        setErrorMsg("Please agree to the Terms & Conditions and Privacy Policy.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const user =
        mode === "signup"
          ? await registerUser({ name, email, password, remember })
          : await signInUser({ email, password, remember });
      onAuthSuccess(user);
    } catch (err) {
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleInfo = () => {
    setErrorMsg("");
    setInfoMsg(
      "Live Google Sign-In needs a free Google OAuth Client ID (VITE_GOOGLE_CLIENT_ID) added in Vercel Environment Variables. Until then, you can create an account or sign in below using email & password."
    );
  };

  return (
    <section className="auth-page">
      <div className="auth-shell">
        {/* Left brand panel */}
        <aside className="auth-brand-panel">
          <div className="auth-brand-overlay" />
          <div className="auth-brand-content">
            <img
              src="/lokhvihar-emblem.svg"
              alt="LOKHVIHAR Emblem"
              width="64"
              height="64"
              style={{ marginBottom: "14px", display: "block" }}
            />
            <p className="booking-eyebrow">WELCOME TO LOKHVIHAR</p>
            <h1>
              Your world,
              <br />
              planned smarter.
            </h1>
            <p>
              Save AI-generated itineraries, track packing checklists, split group
              expenses, and jump straight to trusted booking portals.
            </p>
            <ul className="auth-perks">
              <li>✓ Day-by-day AI trip plans in 49 languages</li>
              <li>✓ 99 global &amp; Indian booking portals</li>
              <li>✓ Live weather, maps &amp; PDF export</li>
            </ul>
          </div>
        </aside>

        {/* Right form panel */}
        <div className="auth-form-panel">
          <button
            type="button"
            className="auth-back-link"
            onClick={() => onNavigate("home")}
          >
            ← Back to Home
          </button>

          {mode !== "forgot" && (
            <div className="auth-tabs" role="tablist" aria-label="Account mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signin"}
                className={mode === "signin" ? "active" : ""}
                onClick={() => switchMode("signin")}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                className={mode === "signup" ? "active" : ""}
                onClick={() => switchMode("signup")}
              >
                Create Account
              </button>
            </div>
          )}

          <div className="auth-heading">
            <h2>
              {mode === "signin" && "Welcome back"}
              {mode === "signup" && "Create your account"}
              {mode === "forgot" && "Reset your password"}
            </h2>
            <p>
              {mode === "signin" && "Sign in to access your saved trips and travel tools."}
              {mode === "signup" && "Start planning unforgettable journeys with LOKHVIHAR."}
              {mode === "forgot" && "Enter your email address and we will show recovery steps."}
            </p>
          </div>

          <div className="auth-local-notice">
            <strong>Preview account:</strong> Accounts are currently stored securely
            in this browser using salted SHA-256 hashing. Cloud sync across devices
            will be enabled when Firebase / Supabase is connected.
          </div>

          {errorMsg && (
            <div className="auth-alert error" role="alert">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="auth-alert info" role="status">
              {infoMsg}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "signup" && (
              <div className="auth-field">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {mode !== "forgot" && (
              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="auth-password">Password</label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      className="auth-inline-link"
                      onClick={() => switchMode("forgot")}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>

                <div className="auth-password-wrap">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    placeholder={
                      mode === "signup"
                        ? "Create a password (min 6 chars)"
                        : "Enter your password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={mode === "signup" ? 6 : undefined}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {mode === "signup" && password && (
                  <div className="auth-strength">
                    <div className="auth-strength-bar">
                      {[1, 2, 3, 4].map((level) => (
                        <span
                          key={level}
                          style={{
                            background:
                              strength.score >= level
                                ? strength.color
                                : "var(--track-bg)",
                          }}
                        />
                      ))}
                    </div>
                    <small style={{ color: strength.color }}>
                      {strength.label}
                    </small>
                  </div>
                )}
              </div>
            )}

            {mode === "signup" && (
              <div className="auth-field">
                <label htmlFor="auth-confirm">Confirm Password</label>
                <input
                  id="auth-confirm"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            )}

            {mode === "signin" && (
              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Keep me signed in on this browser</span>
              </label>
            )}

            {mode === "signup" && (
              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                />
                <span>
                  I agree to the{" "}
                  <button
                    type="button"
                    className="auth-inline-link"
                    onClick={() => onNavigate("terms")}
                  >
                    Terms &amp; Conditions
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    className="auth-inline-link"
                    onClick={() => onNavigate("privacy")}
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>
            )}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Please wait..."
                : mode === "signin"
                  ? "Sign In →"
                  : mode === "signup"
                    ? "Create Account →"
                    : "Show Recovery Info"}
            </button>
          </form>

          {mode !== "forgot" && (
            <>
              <div className="auth-divider">
                <span>or</span>
              </div>

              {GOOGLE_CLIENT_ID ? (
                <div ref={googleBtnRef} className="auth-google-gis-wrap" />
              ) : (
                <button
                  type="button"
                  className="auth-google-btn"
                  onClick={handleGoogleInfo}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
                    />
                  </svg>
                  Continue with Google
                </button>
              )}
            </>
          )}

          <p className="auth-switch-note">
            {mode === "signin" && (
              <>
                New to LOKHVIHAR?{" "}
                <button
                  type="button"
                  className="auth-inline-link"
                  onClick={() => switchMode("signup")}
                >
                  Create an account
                </button>
              </>
            )}
            {mode === "signup" && (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  className="auth-inline-link"
                  onClick={() => switchMode("signin")}
                >
                  Sign In
                </button>
              </>
            )}
            {mode === "forgot" && (
              <button
                type="button"
                className="auth-inline-link"
                onClick={() => switchMode("signin")}
              >
                ← Back to Sign In
              </button>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}

export default AuthPage;
