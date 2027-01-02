import { useEffect, useState } from "react";
import { trackEvent } from "../utils/analytics";

const DISMISS_KEY = "lokhvihar-install-dismissed-v1";

function isStandaloneMode() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator?.standalone === true
  );
}

function isIosSafari() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /iPhone|iPad|iPod/i.test(ua) && /Safari/i.test(ua) && !/CriOS|FxiOS/i.test(ua);
}

function InstallAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === "1" || isStandaloneMode();
    } catch {
      return isStandaloneMode();
    }
  });
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (dismissed || isStandaloneMode()) return undefined;

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setDismissed(true);
      trackEvent("pwa_installed");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    if (isIosSafari()) {
      setShowIosHint(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, [dismissed]);

  if (dismissed || installed || (!deferredPrompt && !showIosHint)) {
    return null;
  }

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      trackEvent("pwa_install_choice", { outcome: result?.outcome || "unknown" });
      if (result?.outcome === "accepted") {
        setInstalled(true);
        setDismissed(true);
      }
      setDeferredPrompt(null);
    } catch {
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  };

  return (
    <div className="pwa-install-banner" role="region" aria-label="Install LOKHVIHAR app">
      <img
        src="/lokhvihar-logo.jpg"
        alt="LOKHVIHAR"
        className="pwa-install-icon"
      />
      <div className="pwa-install-text">
        <strong>Install LOKHVIHAR App</strong>
        <span>
          {deferredPrompt
            ? "Add to your home screen for 1-tap Weekend Chill, Quick Apps & Trips."
            : "Tap Share → Add to Home Screen for 1-tap access anytime."}
        </span>
      </div>
      {deferredPrompt && (
        <button type="button" className="pwa-install-btn" onClick={handleInstall}>
          Install
        </button>
      )}
      <button
        type="button"
        className="pwa-install-close"
        onClick={handleDismiss}
        aria-label="Dismiss install banner"
      >
        ×
      </button>
    </div>
  );
}

export default InstallAppBanner;
