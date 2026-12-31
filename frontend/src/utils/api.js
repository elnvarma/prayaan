const PRIMARY_API_BASE = "/api";
const FALLBACK_API_BASE = "https://prayaan-v6yg.onrender.com/api";

const waitMs = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getApiBases() {
  return [PRIMARY_API_BASE, FALLBACK_API_BASE];
}

export function warmUpBackend() {
  fetch(`${PRIMARY_API_BASE}/health`, { method: "GET" })
    .then(async (response) => {
      if (!response.ok) {
        fetch(`${FALLBACK_API_BASE}/health`, {
          method: "GET",
          mode: "cors",
        }).catch(() => {});
        return;
      }
      const data = await response.json().catch(() => null);
      if (!data || data.configured === false) {
        fetch(`${FALLBACK_API_BASE}/health`, {
          method: "GET",
          mode: "cors",
        }).catch(() => {});
      }
    })
    .catch(() => {
      fetch(`${FALLBACK_API_BASE}/health`, {
        method: "GET",
        mode: "cors",
      }).catch(() => {});
    });
}

export async function postAiApi(
  endpoint,
  payload,
  { timeoutMs = 60000, onStatus } = {}
) {
  const bases = getApiBases();
  let lastError = null;

  for (let baseIndex = 0; baseIndex < bases.length; baseIndex += 1) {
    const base = bases[baseIndex];
    const isFallback = base === FALLBACK_API_BASE;
    const hasNextBase = baseIndex < bases.length - 1;
    const maxAttempts = isFallback ? 2 : 2;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        if (isFallback && baseIndex > 0 && attempt === 1) {
          onStatus?.("Switching to backup AI server. Please wait...");
        } else if (attempt > 1) {
          onStatus?.(
            isFallback
              ? "AI server wake-up avthundi... retrying automatically..."
              : "AI busy ga undi... retrying automatically..."
          );
        }

        const response = await fetch(`${base}/${endpoint}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if ((response.status === 404 || response.status === 405) && hasNextBase) {
          break;
        }

        let parsed = null;
        try {
          parsed = await response.json();
        } catch {
          if (hasNextBase) break;
          throw new Error("Server returned an unexpected response. Please try again.");
        }

        if (parsed?.code === "MISSING_API_KEY" && hasNextBase) {
          break;
        }

        if (response.ok) {
          return parsed;
        }

        if (response.status === 400 || response.status === 429) {
          const clientErr = new Error(
            parsed?.detail || "Unable to complete request. Please try again."
          );
          clientErr.isFatal = true;
          throw clientErr;
        }

        if ([502, 503, 504].includes(response.status)) {
          lastError = new Error(
            parsed?.detail || "AI service is temporarily busy. Please try again."
          );
          if (attempt < maxAttempts) {
            if (isFallback) {
              fetch(`${FALLBACK_API_BASE}/health`, {
                method: "GET",
                mode: "cors",
              }).catch(() => {});
            }
            await waitMs(isFallback ? 3000 : 1500);
            continue;
          }
          if (hasNextBase) break;
          throw lastError;
        }

        const otherErr = new Error(
          parsed?.detail || "Unable to complete request. Please try again."
        );
        otherErr.isFatal = true;
        throw otherErr;
      } catch (err) {
        clearTimeout(timeoutId);

        if (err?.isFatal) {
          throw err;
        }

        lastError = err;
        const isRetryable =
          err instanceof TypeError || err?.name === "AbortError";

        if (isRetryable && attempt < maxAttempts) {
          if (isFallback) {
            fetch(`${FALLBACK_API_BASE}/health`, {
              method: "GET",
              mode: "cors",
            }).catch(() => {});
          }
          await waitMs(isFallback ? 3000 : 1500);
          continue;
        }

        if (isRetryable && hasNextBase) {
          break;
        }

        if (err?.name === "AbortError") {
          throw new Error(
            "AI request took too long and timed out. Please try again or pick fewer trip days."
          );
        }

        if (err instanceof TypeError) {
          throw new Error(
            "Network connection problem — unable to reach AI server. Please check internet connection or disable adblock/VPN and try again."
          );
        }

        throw err;
      }
    }
  }

  throw (
    lastError ||
    new Error("Unable to reach AI server right now. Please try again.")
  );
}
