import { useEffect, useState } from "react";

const PHOTO_CACHE_KEY = "lokhvihar-place-photos-v1";

const LANG_TO_WIKI = {
  english: "en",
  telugu: "te",
  hindi: "hi",
  tamil: "ta",
  kannada: "kn",
  malayalam: "ml",
  bengali: "bn",
  marathi: "mr",
  gujarati: "gu",
  punjabi: "pa",
  odia: "or",
  urdu: "ur",
  assamese: "as",
  spanish: "es",
  french: "fr",
  german: "de",
  portuguese: "pt",
  italian: "it",
  dutch: "nl",
  russian: "ru",
  japanese: "ja",
  korean: "ko",
  thai: "th",
  vietnamese: "vi",
  indonesian: "id",
  arabic: "ar",
  turkish: "tr",
};

const readPhotoCache = () => {
  try {
    return JSON.parse(sessionStorage.getItem(PHOTO_CACHE_KEY) || "{}");
  } catch {
    return {};
  }
};

const writePhotoCache = (cache) => {
  try {
    sessionStorage.setItem(PHOTO_CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* ignore storage quota */
  }
};

const isGoodPhotoUrl = (url = "") => {
  if (!url || !url.startsWith("https://")) return false;
  const lower = url.toLowerCase();
  // Skip SVG diagrams, maps, flags, logos, coats of arms, and icons
  if (/\.(svg|gif|tif|tiff|pdf|webm|ogv)(\?|$)/.test(lower)) return false;
  if (
    /(logo|icon|flag|coat_of_arms|map_of|locator|blank|placeholder|signature|symbol|emblem|seal|stamp|diagram|chart|graph)/.test(
      lower
    )
  ) {
    return false;
  }
  return true;
};

const detectWikiLang = (text = "", language = "English") => {
  if (/[\u0C00-\u0C7F]/.test(text)) return "te"; // Telugu
  if (/[\u0900-\u097F]/.test(text)) return "hi"; // Hindi/Marathi
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta"; // Tamil
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn"; // Kannada
  if (/[\u0D00-\u0D7F]/.test(text)) return "ml"; // Malayalam
  if (/[\u0980-\u09FF]/.test(text)) return "bn"; // Bengali
  if (/[\u0A80-\u0AFF]/.test(text)) return "gu"; // Gujarati
  if (/[\u0A00-\u0A7F]/.test(text)) return "pa"; // Punjabi
  if (/[\u0B00-\u0B7F]/.test(text)) return "or"; // Odia
  if (/[\u0600-\u06FF]/.test(text)) return "ur"; // Urdu/Arabic
  return LANG_TO_WIKI[String(language || "english").toLowerCase()] || "en";
};

const getSmartFallbackImage = (stop = {}, index = 0) => {
  const combined = `${stop.category || ""} ${stop.search_query || ""} ${stop.name || ""} ${stop.description || ""}`.toLowerCase();

  if (/(rail|train|station|junction|జంక్షన్|రైల్వే|రైలు|स्टेशन|रेलवे)/.test(combined)) {
    return "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1100&q=85";
  }
  if (/(airport|flight|terminal|విమానాశ్రయ|एयरपोर्ट)/.test(combined)) {
    return "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1100&q=85";
  }
  if (/(bus|coach|stand|బస్సు|बस)/.test(combined)) {
    return "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1100&q=85";
  }
  if (/(hotel|resort|stay|check-in|check in|lodge|villa|హోటల్|రిసార్ట్|होटल)/.test(combined)) {
    return "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1100&q=85";
  }
  if (/(temple|devalayam|tirumala|church|mosque|spiritual|shrine|darshan|ఆలయం|గుడి|దేవాలయ|मंदिर)/.test(combined)) {
    return "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1100&q=85";
  }
  if (/(food|restaurant|cafe|dining|lunch|dinner|breakfast|meal|tiffins|భోజనం|రెస్టారెంట్|హోటల్|भोजन|रेस्टोरेंट)/.test(combined)) {
    return "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1100&q=85";
  }
  if (/(beach|sea|coast|ocean|island|బీచ్|సముద్ర|समुद्र)/.test(combined)) {
    return "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1100&q=85";
  }
  if (/(fort|palace|museum|heritage|monument|architecture|కోట|ప్యాలెస్|म्यूजियम|किला|महल)/.test(combined)) {
    return "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1100&q=85";
  }
  if (/(market|shopping|bazaar|mall|మార్కెట్|షాపింగ్|बाजार)/.test(combined)) {
    return "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1100&q=85";
  }
  if (/(waterfall|lake|dam|river|జలపాతం|సరస్సు|నది|झील|झरना)/.test(combined)) {
    return "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1100&q=85";
  }
  if (/(mountain|hill|valley|trek|nature|wildlife|forest|park|కొండ|లోయ|అడవి|पहाड़|घाटी)/.test(combined)) {
    return "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1100&q=85";
  }

  const defaults = [
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1100&q=85",
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1100&q=85",
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1100&q=85",
  ];
  return defaults[index % defaults.length];
};

const searchWikiPageImage = async (lang, query, signal) => {
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=3&prop=pageimages&pithumbsize=1000&format=json&origin=*`;
  const res = await fetch(url, { signal });
  if (!res.ok) return null;
  const json = await res.json();
  const pages = Object.values(json?.query?.pages || {}).sort(
    (a, b) => (a.index || 99) - (b.index || 99)
  );
  for (const page of pages) {
    const src = page?.thumbnail?.source;
    if (isGoodPhotoUrl(src)) {
      return { url: src, source: page.title || "Wikipedia", isReal: true };
    }
  }
  return null;
};

const searchCommonsImage = async (query, signal) => {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(`${query} filetype:bitmap`)}&gsrlimit=4&prop=imageinfo&iiprop=url|mime&iiurlwidth=1000&format=json&origin=*`;
  const res = await fetch(url, { signal });
  if (!res.ok) return null;
  const json = await res.json();
  const pages = Object.values(json?.query?.pages || {}).sort(
    (a, b) => (a.index || 99) - (b.index || 99)
  );
  for (const page of pages) {
    const info = page?.imageinfo?.[0];
    if (!info || !/^image\/(jpeg|png|webp)$/.test(info.mime || "")) continue;
    const src = info.thumburl || info.url;
    if (isGoodPhotoUrl(src)) {
      return { url: src, source: "Wikimedia Commons", isReal: true };
    }
  }
  return null;
};

function PlaceImage({ stop, destination, language = "English", index = 0 }) {
  const fallbackUrl = getSmartFallbackImage(stop, index);
  const queryBase = (stop?.search_query || stop?.name || "").trim();
  const destShort = String(destination || "").split(",")[0].trim();
  const cacheKey = `${queryBase.toLowerCase()}|${destShort.toLowerCase()}`;

  const [photo, setPhoto] = useState(() => {
    const cached = readPhotoCache()[cacheKey];
    if (cached && cached.url) return cached;
    return { url: fallbackUrl, source: "", isReal: false };
  });
  const [isLoading, setIsLoading] = useState(() => {
    const cached = readPhotoCache()[cacheKey];
    return !cached;
  });

  useEffect(() => {
    if (!queryBase || queryBase.length < 2) {
      setIsLoading(false);
      return undefined;
    }

    const cache = readPhotoCache();
    if (cache[cacheKey]) {
      setPhoto(cache[cacheKey]);
      setIsLoading(false);
      return undefined;
    }

    let cancelled = false;
    const controller = new AbortController();

    async function loadRealPhoto() {
      setIsLoading(true);
      const nativeLang = detectWikiLang(stop?.name || "", language);
      const hasEnglishQuery = Boolean(stop?.search_query?.trim());

      const attempts = [];
      if (hasEnglishQuery) {
        attempts.push(() => searchWikiPageImage("en", stop.search_query, controller.signal));
        if (destShort && !stop.search_query.toLowerCase().includes(destShort.toLowerCase())) {
          attempts.push(() =>
            searchWikiPageImage("en", `${stop.search_query} ${destShort}`, controller.signal)
          );
        }
        attempts.push(() => searchCommonsImage(stop.search_query, controller.signal));
      } else {
        // Fallback when backend didn't provide English search_query (e.g. older saved trips)
        if (nativeLang !== "en") {
          attempts.push(() => searchWikiPageImage(nativeLang, queryBase, controller.signal));
        }
        attempts.push(() => searchWikiPageImage("en", queryBase, controller.signal));
        if (destShort) {
          attempts.push(() =>
            searchWikiPageImage("en", `${queryBase} ${destShort}`, controller.signal)
          );
        }
        attempts.push(() => searchCommonsImage(queryBase, controller.signal));
      }

      let found = null;
      for (const attempt of attempts) {
        if (cancelled) break;
        try {
          const result = await attempt();
          if (result && result.url) {
            found = result;
            break;
          }
        } catch (err) {
          if (err.name === "AbortError") return;
        }
      }

      if (cancelled) return;

      const finalPhoto = found || { url: fallbackUrl, source: "", isReal: false };
      const updatedCache = readPhotoCache();
      updatedCache[cacheKey] = finalPhoto;
      writePhotoCache(updatedCache);
      setPhoto(finalPhoto);
      setIsLoading(false);
    }

    loadRealPhoto();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [cacheKey, queryBase, destShort, language, stop?.name, stop?.search_query, fallbackUrl]);

  const mapsPhotosUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${stop?.search_query || stop?.name || ""} ${destShort}`.trim()
  )}`;

  return (
    <div className={`place-image-wrap ${isLoading ? "loading" : ""}`}>
      <img
        src={photo.url}
        alt={stop?.name || "Destination stop"}
        loading="lazy"
        onError={() => {
          if (photo.url !== fallbackUrl) {
            setPhoto({ url: fallbackUrl, source: "", isReal: false });
          }
        }}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />

      <div className="place-image-overlay">
        {photo.isReal ? (
          <span className="place-image-badge real" title={`Matched from ${photo.source}`}>
            Real Photo · Wikimedia
          </span>
        ) : (
          <span className="place-image-badge">Category Preview</span>
        )}
        <a
          href={mapsPhotosUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="place-image-maps-btn no-print"
        >
          Google Maps Photos ↗
        </a>
      </div>
    </div>
  );
}

export default PlaceImage;
