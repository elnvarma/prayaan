import {
  formatDateParts,
  isDomesticIndiaRoute,
  resolveAirportCode,
  resolveCitySlug,
  resolveHolidayPackageSlug,
  resolveRailwayCode,
} from "./locationCodes.js";

/**
 * LOKHVIHAR Booking Portals Configuration
 *
 * Add your affiliate / partner IDs in AFFILIATE_CONFIG below once approved.
 * Leaving an ID as an empty string opens the official portal without tracking.
 */
export const AFFILIATE_CONFIG = {
  bookingComAid: "",     // Booking.com Affiliate ID (aid=...)
  getYourGuideId: "",    // GetYourGuide partner_id=...
  klookAid: "",          // Klook aid=...
  viatorPid: "",         // Viator pid=...
};

const enc = (value) => encodeURIComponent(String(value || "").trim());

const toAirbnbSlug = (place) =>
  String(place || "")
    .trim()
    .replace(/,/g, " ")
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9-]/g, "");

const appendParam = (url, key, value) => {
  if (!value) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}${key}=${enc(value)}`;
};

const buildGoogleTravelQuery = ({ type, from, to, startDate, endDate, travellers }) => {
  const parts = [];
  if (type === "flights") {
    parts.push("Flights");
    if (from) parts.push(`from ${from}`);
    if (to) parts.push(`to ${to}`);
    if (startDate) parts.push(`on ${startDate}`);
    if (endDate) parts.push(`returning ${endDate}`);
  } else {
    parts.push("Hotels");
    if (to) parts.push(`in ${to}`);
    if (startDate) parts.push(`from ${startDate}`);
    if (endDate) parts.push(`to ${endDate}`);
  }
  if (Number(travellers) > 1) {
    parts.push(`for ${travellers} adults`);
  }
  return parts.join(" ");
};

const buildRouteQuery = (prefix, { from, to }) => {
  if (from && to) return `${prefix} from ${from} to ${to}`;
  if (to) return `${prefix} in ${to}`;
  return prefix;
};

const getAdults = (travellers) => {
  const n = Number(travellers);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
};

const PORTAL_CATALOG = {
  flights: [
    {
      id: "google-flights",
      name: "Google Flights",
      region: "Global",
      badge: "Price Compare",
      description: "Compare live flight prices across airlines and book directly with carriers.",
      accent: "#1a73e8",
      resolveLink: (s) => {
        let url = `https://www.google.com/travel/flights?q=${enc(buildGoogleTravelQuery({ type: "flights", ...s }))}`;
        url = appendParam(url, "curr", s.currency);
        return { url, isPrefilled: Boolean(s.to) };
      },
    },
    {
      id: "skyscanner",
      name: "Skyscanner",
      region: "Global",
      badge: "Best Deals",
      description: "Search budget airlines, flexible dates and global flight deals.",
      accent: "#0770e3",
      resolveLink: (s) => {
        const from = resolveAirportCode(s.from);
        const to = resolveAirportCode(s.to);
        const depart = formatDateParts(s.startDate);
        const ret = formatDateParts(s.endDate);
        if (from && to && depart) {
          const retPart = ret ? `${ret.compact}/` : "";
          const url = `https://www.skyscanner.co.in/transport/flights/${from.code.toLowerCase()}/${to.code.toLowerCase()}/${depart.compact}/${retPart}?adults=${getAdults(s.travellers)}&cabinclass=economy&currency=${enc(s.currency || "INR")}&market=IN&locale=en-GB`;
          return { url, isPrefilled: true, codeHint: `${from.code} → ${to.code}` };
        }
        return { url: "https://www.skyscanner.co.in/", isPrefilled: false };
      },
    },
    {
      id: "makemytrip-flights",
      name: "MakeMyTrip",
      region: "India",
      badge: "Popular in India",
      description: "Book domestic & international flights with Indian payment options and offers.",
      accent: "#e41d24",
      resolveLink: (s) => {
        const from = resolveAirportCode(s.from);
        const to = resolveAirportCode(s.to);
        const depart = formatDateParts(s.startDate);
        const ret = formatDateParts(s.endDate);
        if (from && to && depart) {
          const domestic = isDomesticIndiaRoute(s.from, s.to);
          const tripType = ret ? "R" : "O";
          const itinerary = ret
            ? `${from.code}-${to.code}-${depart.slash}_${to.code}-${from.code}-${ret.slash}`
            : `${from.code}-${to.code}-${depart.slash}`;
          const url = `https://www.makemytrip.com/flight/search?itinerary=${itinerary}&tripType=${tripType}&paxType=A-${getAdults(s.travellers)}_C-0_I-0&intl=${domestic ? "false" : "true"}&cabinClass=E&ccde=IN&lang=eng`;
          return { url, isPrefilled: true, codeHint: `${from.code} → ${to.code}` };
        }
        return { url: "https://www.makemytrip.com/flights/", isPrefilled: false };
      },
    },
    {
      id: "ixigo-flights",
      name: "ixigo",
      region: "India",
      badge: "Fare Alerts",
      description: "Fast domestic & international flight booking with price prediction alerts.",
      accent: "#ec5b24",
      resolveLink: (s) => {
        const from = resolveAirportCode(s.from);
        const to = resolveAirportCode(s.to);
        const depart = formatDateParts(s.startDate);
        const ret = formatDateParts(s.endDate);
        if (from && to && depart) {
          const url = `https://www.ixigo.com/search/result/flight?from=${from.code}&to=${to.code}&date=${depart.ddmmyyyy}&returnDate=${ret ? ret.ddmmyyyy : ""}&adults=${getAdults(s.travellers)}&children=0&infants=0&class=e`;
          return { url, isPrefilled: true, codeHint: `${from.code} → ${to.code}` };
        }
        return { url: "https://www.ixigo.com/flights", isPrefilled: false };
      },
    },
    {
      id: "cleartrip-flights",
      name: "Cleartrip",
      region: "India",
      badge: "Simple Checkout",
      description: "Clean flight search and cancellation-friendly fare options.",
      accent: "#f76d3c",
      resolveLink: (s) => {
        const from = resolveAirportCode(s.from);
        const to = resolveAirportCode(s.to);
        const depart = formatDateParts(s.startDate);
        const ret = formatDateParts(s.endDate);
        if (from && to && depart) {
          const domestic = isDomesticIndiaRoute(s.from, s.to);
          let url = `https://www.cleartrip.com/flights/results?from=${from.code}&to=${to.code}&depart_date=${depart.slash}&adults=${getAdults(s.travellers)}&childs=0&infants=0&class=Economy&intl=${domestic ? "n" : "y"}`;
          if (ret) url += `&return_date=${ret.slash}`;
          return { url, isPrefilled: true, codeHint: `${from.code} → ${to.code}` };
        }
        return { url: "https://www.cleartrip.com/flights", isPrefilled: false };
      },
    },
    {
      id: "goibibo-flights",
      name: "Goibibo",
      region: "India",
      badge: "UPI & Deals",
      description: "Compare domestic & international flights with instant discounts and easy UPI checkout.",
      accent: "#2276e3",
      resolveLink: (s) => {
        const from = resolveAirportCode(s.from);
        const to = resolveAirportCode(s.to);
        const depart = formatDateParts(s.startDate);
        if (from && to && depart) {
          const domestic = isDomesticIndiaRoute(s.from, s.to);
          const url = `https://www.goibibo.com/flights/air-${from.code}-${to.code}-${depart.compact}--${getAdults(s.travellers)}-0-0-E-${domestic ? "D" : "I"}/`;
          return { url, isPrefilled: true, codeHint: `${from.code} → ${to.code}` };
        }
        return { url: "https://www.goibibo.com/flights/", isPrefilled: false };
      },
    },
    {
      id: "easemytrip-flights",
      name: "EaseMyTrip",
      region: "India",
      badge: "Zero Conv. Fee",
      description: "Book domestic & international flights with frequent zero-convenience-fee offers.",
      accent: "#2196f3",
      resolveLink: (s) => {
        const from = resolveAirportCode(s.from);
        const to = resolveAirportCode(s.to);
        return {
          url: "https://www.easemytrip.com/flights.html",
          isPrefilled: false,
          codeHint: from && to ? `${from.code} → ${to.code}` : null,
        };
      },
    },
    {
      id: "kayak-flights",
      name: "KAYAK",
      region: "Global",
      badge: "Multi-Site",
      description: "Compare hundreds of travel sites at once for international routes.",
      accent: "#ff690f",
      resolveLink: (s) => {
        const from = resolveAirportCode(s.from);
        const to = resolveAirportCode(s.to);
        const depart = formatDateParts(s.startDate);
        const ret = formatDateParts(s.endDate);
        if (from && to && depart) {
          const retPart = ret ? `/${ret.iso}` : "";
          const url = `https://www.kayak.co.in/flights/${from.code}-${to.code}/${depart.iso}${retPart}/${getAdults(s.travellers)}adults?sort=bestflight_a`;
          return { url, isPrefilled: true, codeHint: `${from.code} → ${to.code}` };
        }
        return { url: "https://www.kayak.co.in/flights", isPrefilled: false };
      },
    },
    {
      id: "kiwi-flights",
      name: "Kiwi.com",
      region: "Global",
      badge: "Smart Combos",
      description: "Discover cheap multi-airline routes and hidden flight combinations worldwide.",
      accent: "#00a991",
      resolveLink: () => ({ url: "https://www.kiwi.com/", isPrefilled: false }),
    },
    {
      id: "aviasales",
      name: "Aviasales",
      region: "Global",
      badge: "Budget Flights",
      description: "Search low-cost airlines and international flight deals with price calendars.",
      accent: "#0c73fe",
      resolveLink: () => ({ url: "https://www.aviasales.com/", isPrefilled: false }),
    },
    {
      id: "trip-com-flights",
      name: "Trip.com",
      region: "Global",
      badge: "Top Global Deals",
      description: "Compare domestic & international flights with instant confirmation and 24/7 support.",
      accent: "#287dfa",
      resolveLink: () => ({ url: "https://in.trip.com/flights/", isPrefilled: false }),
    },
    {
      id: "air-india",
      name: "Air India",
      region: "India",
      badge: "Official Airline",
      description: "Book domestic & international flights directly with India's flagship airline.",
      accent: "#b5121b",
      resolveLink: () => ({ url: "https://www.airindia.com/", isPrefilled: false }),
    },
    {
      id: "qatar-airways",
      name: "Qatar Airways",
      region: "Global",
      badge: "International",
      description: "Award-winning international airline connecting India to Europe, US & Middle East.",
      accent: "#5c0632",
      resolveLink: () => ({ url: "https://www.qatarairways.com/", isPrefilled: false }),
    },
  ],

  hotels: [
    {
      id: "booking-com",
      name: "Booking.com",
      region: "Global",
      badge: "Top Choice",
      description: "Hotels, resorts, villas and apartments with free cancellation on many stays.",
      accent: "#003580",
      resolveLink: (s) => {
        let url = `https://www.booking.com/searchresults.html?ss=${enc(s.to)}`;
        url = appendParam(url, "checkin", s.startDate);
        url = appendParam(url, "checkout", s.endDate);
        url = appendParam(url, "group_adults", s.travellers);
        url = appendParam(url, "selected_currency", s.currency);
        url = appendParam(url, "aid", AFFILIATE_CONFIG.bookingComAid);
        return { url, isPrefilled: Boolean(s.to) };
      },
    },
    {
      id: "airbnb",
      name: "Airbnb",
      region: "Global",
      badge: "Homes & Villas",
      description: "Unique homestays, villas, cottages and entire homes worldwide.",
      accent: "#ff385c",
      resolveLink: (s) => {
        const slug = toAirbnbSlug(s.to) || "stays";
        let url = `https://www.airbnb.com/s/${slug}/homes?query=${enc(s.to)}`;
        url = appendParam(url, "checkin", s.startDate);
        url = appendParam(url, "checkout", s.endDate);
        url = appendParam(url, "adults", s.travellers);
        url = appendParam(url, "currency", s.currency);
        return { url, isPrefilled: Boolean(s.to) };
      },
    },
    {
      id: "google-hotels",
      name: "Google Hotels",
      region: "Global",
      badge: "Price Compare",
      description: "Compare nightly hotel rates across multiple booking sites and maps.",
      accent: "#1a73e8",
      resolveLink: (s) => {
        let url = `https://www.google.com/travel/hotels?q=${enc(buildGoogleTravelQuery({ type: "hotels", ...s }))}`;
        url = appendParam(url, "curr", s.currency);
        return { url, isPrefilled: Boolean(s.to) };
      },
    },
    {
      id: "agoda",
      name: "Agoda",
      region: "Global",
      badge: "Asia Deals",
      description: "Strong discounts on hotels and resorts across India, Asia and worldwide.",
      accent: "#5392f9",
      resolveLink: (s) => {
        if (s.to) {
          let url = `https://www.agoda.com/search?textToSearch=${enc(s.to)}`;
          url = appendParam(url, "checkIn", s.startDate);
          url = appendParam(url, "checkOut", s.endDate);
          url = appendParam(url, "adults", getAdults(s.travellers));
          url = appendParam(url, "currency", s.currency);
          return { url, isPrefilled: true };
        }
        return { url: "https://www.agoda.com/", isPrefilled: false };
      },
    },
    {
      id: "makemytrip-hotels",
      name: "MakeMyTrip Hotels",
      region: "India",
      badge: "Popular in India",
      description: "Indian hotels, homestays and resorts with UPI and bank offers.",
      accent: "#e41d24",
      resolveLink: () => ({ url: "https://www.makemytrip.com/hotels/", isPrefilled: false }),
    },
    {
      id: "goibibo",
      name: "Goibibo",
      region: "India",
      badge: "Budget & Luxury",
      description: "Wide hotel and resort listings across Indian tourist destinations.",
      accent: "#2276e3",
      resolveLink: () => ({ url: "https://www.goibibo.com/hotels/", isPrefilled: false }),
    },
    {
      id: "trip-com-hotels",
      name: "Trip.com Hotels",
      region: "Global",
      badge: "Global Stays",
      description: "Hotels, apartments and resorts across Asia, India and worldwide.",
      accent: "#287dfa",
      resolveLink: () => ({ url: "https://in.trip.com/hotels/", isPrefilled: false }),
    },
    {
      id: "hotels-com",
      name: "Hotels.com",
      region: "Global",
      badge: "Rewards & Deals",
      description: "Book hotels worldwide with member prices and flexible cancellation.",
      accent: "#d32f2f",
      resolveLink: () => ({ url: "https://in.hotels.com/", isPrefilled: false }),
    },
    {
      id: "expedia-hotels",
      name: "Expedia",
      region: "Global",
      badge: "Hotels & Packages",
      description: "Trusted global booking site for hotels, resorts and vacation stays.",
      accent: "#00355f",
      resolveLink: () => ({ url: "https://www.expedia.co.in/", isPrefilled: false }),
    },
    {
      id: "gostops",
      name: "goSTOPS",
      region: "India",
      badge: "Budget Hostels",
      description: "Trendy, affordable backpacker hostels and stays across 30+ Indian destinations.",
      accent: "#e91e63",
      resolveLink: () => ({ url: "https://gostops.com/", isPrefilled: false }),
    },
  ],

  trains: [
    {
      id: "irctc",
      name: "IRCTC",
      region: "India",
      badge: "Official Indian Railways",
      description: "Official portal for booking all Indian Railways train tickets.",
      accent: "#0b4f8c",
      resolveLink: (s) => {
        const fromCode = resolveRailwayCode(s.from);
        const toCode = resolveRailwayCode(s.to);
        return {
          url: "https://www.irctc.co.in/nget/train-search",
          isPrefilled: false,
          codeHint: fromCode && toCode ? `${fromCode} → ${toCode}` : null,
        };
      },
    },
    {
      id: "ixigo-trains",
      name: "ixigo Trains",
      region: "India",
      badge: "PNR & Live Status",
      description: "Indian train booking with seat availability, PNR status and confirmation odds.",
      accent: "#ec5b24",
      resolveLink: (s) => {
        const fromCode = resolveRailwayCode(s.from);
        const toCode = resolveRailwayCode(s.to);
        if (fromCode && toCode) {
          let url = `https://www.ixigo.com/trains/search?from=${fromCode}&to=${toCode}`;
          url = appendParam(url, "date", s.startDate);
          return { url, isPrefilled: true, codeHint: `${fromCode} → ${toCode}` };
        }
        return { url: "https://www.ixigo.com/trains", isPrefilled: false };
      },
    },
    {
      id: "railyatri",
      name: "RailYatri",
      region: "India",
      badge: "Indian Rail",
      description: "Check train timetables, seat availability and book tickets across India.",
      accent: "#d9534f",
      resolveLink: (s) => {
        const fromCode = resolveRailwayCode(s.from);
        const toCode = resolveRailwayCode(s.to);
        if (fromCode && toCode) {
          return {
            url: `https://www.railyatri.in/trains-between-stations/${fromCode}-to-${toCode}`,
            isPrefilled: true,
            codeHint: `${fromCode} → ${toCode}`,
          };
        }
        return { url: "https://www.railyatri.in/train-ticket", isPrefilled: false };
      },
    },
    {
      id: "trainline",
      name: "Trainline",
      region: "Global",
      badge: "Europe & UK",
      description: "Book rail tickets across the UK and major European train operators.",
      accent: "#00a88f",
      resolveLink: () => ({ url: "https://www.thetrainline.com/", isPrefilled: false }),
    },
    {
      id: "eurail",
      name: "Eurail",
      region: "Global",
      badge: "Rail Passes",
      description: "Multi-country rail passes for flexible train travel across Europe.",
      accent: "#1d3557",
      resolveLink: () => ({ url: "https://www.eurail.com/", isPrefilled: false }),
    },
    {
      id: "rome2rio-trains",
      name: "Train Route Search",
      region: "Global",
      badge: "Route Finder",
      description: "Find train routes and official operators between any two cities worldwide.",
      accent: "#d81b60",
      resolveLink: (s) => ({
        url: `https://www.google.com/search?q=${enc(buildRouteQuery("trains", s) + " booking")}`,
        isPrefilled: Boolean(s.to),
      }),
    },
  ],

  buses: [
    {
      id: "redbus",
      name: "redBus",
      region: "India",
      badge: "Top Choice",
      description: "Book sleeper, AC, Volvo and state-run buses across India and abroad.",
      accent: "#d84e55",
      resolveLink: (s) => {
        const fromSlug = resolveCitySlug(s.from, "slug");
        const toSlug = resolveCitySlug(s.to, "slug");
        if (fromSlug && toSlug) {
          return {
            url: `https://www.redbus.in/bus-tickets/${fromSlug}-to-${toSlug}`,
            isPrefilled: true,
            codeHint: `${fromSlug} → ${toSlug}`,
          };
        }
        return { url: "https://www.redbus.in/", isPrefilled: false };
      },
    },
    {
      id: "abhibus",
      name: "AbhiBus",
      region: "India",
      badge: "Popular in South India",
      description: "Compare private and RTC buses with live seat layouts and offers.",
      accent: "#c62828",
      resolveLink: (s) => {
        const fromSlug = resolveCitySlug(s.from, "slug");
        const toSlug = resolveCitySlug(s.to, "slug");
        if (fromSlug && toSlug) {
          return {
            url: `https://www.abhibus.com/${fromSlug}-to-${toSlug}-bus`,
            isPrefilled: true,
            codeHint: `${fromSlug} → ${toSlug}`,
          };
        }
        return { url: "https://www.abhibus.com/", isPrefilled: false };
      },
    },
    {
      id: "makemytrip-bus",
      name: "MakeMyTrip Bus",
      region: "India",
      badge: "Easy Booking",
      description: "Intercity buses with ratings, live tracking and Indian payment options.",
      accent: "#e41d24",
      resolveLink: () => ({ url: "https://www.makemytrip.com/bus-tickets/", isPrefilled: false }),
    },
    {
      id: "flixbus",
      name: "FlixBus",
      region: "Global",
      badge: "Europe, US & India",
      description: "Affordable long-distance coach travel across Europe, Americas and India.",
      accent: "#73d700",
      textColor: "#152500",
      resolveLink: () => ({ url: "https://www.flixbus.com/", isPrefilled: false }),
    },
    {
      id: "busbud",
      name: "Busbud",
      region: "Global",
      badge: "Global Buses",
      description: "Search and book intercity bus tickets in 80+ countries.",
      accent: "#1f6fb2",
      resolveLink: () => ({ url: "https://www.busbud.com/", isPrefilled: false }),
    },
    {
      id: "12go-bus",
      name: "12Go",
      region: "Global",
      badge: "Asia Transit",
      description: "Book buses, vans and combo tickets across Thailand, Vietnam, Japan and Asia.",
      accent: "#ff6600",
      resolveLink: () => ({ url: "https://12go.asia/", isPrefilled: false }),
    },
  ],

  cruises: [
    {
      id: "cordelia",
      name: "Cordelia Cruises",
      region: "India",
      badge: "India Cruises",
      description: "Indian coastal cruises departing from Mumbai, Goa, Kochi and Chennai.",
      accent: "#163b6b",
      resolveLink: () => ({ url: "https://www.cordeliacruises.com/", isPrefilled: false }),
    },
    {
      id: "royal-caribbean",
      name: "Royal Caribbean",
      region: "Global",
      badge: "Luxury Fleet",
      description: "Global ocean cruises across Asia, Europe, Caribbean and Australia.",
      accent: "#005dab",
      resolveLink: () => ({ url: "https://www.royalcaribbean.com/", isPrefilled: false }),
    },
    {
      id: "msc-cruises",
      name: "MSC Cruises",
      region: "Global",
      badge: "International",
      description: "Mediterranean, Middle East and international cruise itineraries.",
      accent: "#1b2e4b",
      resolveLink: () => ({ url: "https://www.msccruises.com/", isPrefilled: false }),
    },
    {
      id: "ncl",
      name: "Norwegian Cruise Line",
      region: "Global",
      badge: "Freestyle Cruises",
      description: "Flexible cruise holidays covering Alaska, Europe, Hawaii and Asia.",
      accent: "#0a4c8a",
      resolveLink: () => ({ url: "https://www.ncl.com/", isPrefilled: false }),
    },
    {
      id: "cruisedirect",
      name: "CruiseDirect",
      region: "Global",
      badge: "Compare Lines",
      description: "Compare fares and cabin deals across major global cruise lines.",
      accent: "#0077b6",
      resolveLink: () => ({ url: "https://www.cruisedirect.com/", isPrefilled: false }),
    },
    {
      id: "cruisecritic",
      name: "Cruise Critic",
      region: "Global",
      badge: "Reviews & Deals",
      description: "Read ship reviews and find cruise deals by destination and month.",
      accent: "#005689",
      resolveLink: () => ({ url: "https://www.cruisecritic.com/", isPrefilled: false }),
    },
  ],

  ferries: [
    {
      id: "directferries",
      name: "Direct Ferries",
      region: "Global",
      badge: "Top Choice",
      description: "Compare thousands of international ferry routes and operators.",
      accent: "#0066a1",
      resolveLink: () => ({ url: "https://www.directferries.com/", isPrefilled: false }),
    },
    {
      id: "ferryhopper",
      name: "Ferryhopper",
      region: "Global",
      badge: "Island Hopping",
      description: "Book ferries across Greece, Italy, Spain and Mediterranean islands.",
      accent: "#00a9b7",
      resolveLink: () => ({ url: "https://www.ferryhopper.com/", isPrefilled: false }),
    },
    {
      id: "makruzz",
      name: "Makruzz",
      region: "India",
      badge: "Andaman Ferries",
      description: "High-speed catamarans between Port Blair, Havelock and Neil Island.",
      accent: "#0e4f8c",
      resolveLink: () => ({ url: "https://www.makruzz.com/", isPrefilled: false }),
    },
    {
      id: "nautika",
      name: "Nautika",
      region: "India",
      badge: "Andaman Ferries",
      description: "Modern passenger ferries connecting popular Andaman island routes.",
      accent: "#1f5e7a",
      resolveLink: () => ({ url: "https://www.gonautika.com/", isPrefilled: false }),
    },
    {
      id: "12go-ferry",
      name: "12Go Ferries",
      region: "Global",
      badge: "Asia Islands",
      description: "Fast ferries for Thailand, Bali, Malaysia, Philippines and Southeast Asia.",
      accent: "#ff6600",
      resolveLink: () => ({ url: "https://12go.asia/", isPrefilled: false }),
    },
    {
      id: "rome2rio-ferry",
      name: "Ferry Route Search",
      region: "Global",
      badge: "Route Lookup",
      description: "Look up official ferry operators for your specific route and date.",
      accent: "#234d38",
      resolveLink: (s) => ({
        url: `https://www.google.com/search?q=${enc(buildRouteQuery("ferry", s) + " tickets")}`,
        isPrefilled: Boolean(s.to),
      }),
    },
  ],

  cabs: [
    {
      id: "uber",
      name: "Uber",
      region: "Global",
      badge: "Local & Airport",
      description: "Book city rides, airport pickups and intercity trips globally.",
      accent: "#111111",
      resolveLink: () => ({ url: "https://m.uber.com/", isPrefilled: false }),
    },
    {
      id: "ola",
      name: "Ola Cabs",
      region: "India",
      badge: "Popular in India",
      description: "City autos, cabs, airport rides and outstation bookings across India.",
      accent: "#3d8b40",
      resolveLink: () => ({ url: "https://www.olacabs.com/", isPrefilled: false }),
    },
    {
      id: "rapido",
      name: "Rapido",
      region: "India",
      badge: "Quick Rides",
      description: "Affordable bike taxis, autos and cabs in major Indian cities.",
      accent: "#f9c935",
      textColor: "#1e1a05",
      resolveLink: () => ({ url: "https://www.rapido.bike/", isPrefilled: false }),
    },
    {
      id: "savaari",
      name: "Savaari",
      region: "India",
      badge: "Outstation Cabs",
      description: "Chauffeur-driven airport transfers, one-way drops and road trips in India.",
      accent: "#1f5a96",
      resolveLink: (s) => {
        const fromSlug = resolveCitySlug(s.from, "savaari");
        const toSlug = resolveCitySlug(s.to, "savaari");
        if (fromSlug && toSlug && fromSlug !== toSlug) {
          return {
            url: `https://www.savaari.com/${fromSlug}-to-${toSlug}-cabs`,
            isPrefilled: true,
            codeHint: `${fromSlug} → ${toSlug}`,
          };
        }
        if (toSlug) {
          return {
            url: `https://www.savaari.com/${toSlug}`,
            isPrefilled: true,
            codeHint: toSlug,
          };
        }
        return { url: "https://www.savaari.com/", isPrefilled: false };
      },
    },
    {
      id: "booking-taxis",
      name: "Booking.com Taxis",
      region: "Global",
      badge: "Airport Transfers",
      description: "Pre-booked private airport pickups with flight tracking worldwide.",
      accent: "#003580",
      resolveLink: () => ({ url: "https://www.booking.com/taxi/", isPrefilled: false }),
    },
    {
      id: "kiwitaxi",
      name: "Kiwitaxi",
      region: "Global",
      badge: "Private Transfers",
      description: "Fixed-price airport transfers and private drivers in 100+ countries.",
      accent: "#1e9e6a",
      resolveLink: () => ({ url: "https://kiwitaxi.com/", isPrefilled: false }),
    },
    {
      id: "gettransfer",
      name: "GetTransfer.com",
      region: "Global",
      badge: "Bid Best Price",
      description: "Compare driver offers for airport transfers and long-distance rides globally.",
      accent: "#2d7ff9",
      resolveLink: () => ({ url: "https://gettransfer.com/", isPrefilled: false }),
    },
    {
      id: "welcome-pickups",
      name: "Welcome Pickups",
      region: "Global",
      badge: "Top-Rated Drivers",
      description: "Friendly English-speaking airport pickup drivers with flight monitoring.",
      accent: "#00b488",
      resolveLink: () => ({ url: "https://www.welcomepickups.com/", isPrefilled: false }),
    },
    {
      id: "intui-travel",
      name: "intui.travel",
      region: "Global",
      badge: "Worldwide Transfers",
      description: "Pre-book door-to-door airport shuttles, minivans and private cars.",
      accent: "#0070c0",
      resolveLink: () => ({ url: "https://intui.travel/", isPrefilled: false }),
    },
  ],

  cars: [
    {
      id: "zoomcar",
      name: "Zoomcar",
      region: "India",
      badge: "Self-Drive India",
      description: "Rent self-drive hatchbacks, sedans and SUVs across Indian cities.",
      accent: "#10a310",
      resolveLink: (s) => {
        const fromSlug = resolveCitySlug(s.from, "zoomcar");
        const toSlug = resolveCitySlug(s.to, "zoomcar");
        if (fromSlug && toSlug && fromSlug !== toSlug) {
          return {
            url: `https://www.zoomcar.com/car-rental-for-${fromSlug}-to-${toSlug}`,
            isPrefilled: true,
            codeHint: `${fromSlug} → ${toSlug}`,
          };
        }
        if (toSlug) {
          return {
            url: `https://www.zoomcar.com/${toSlug}`,
            isPrefilled: true,
            codeHint: toSlug,
          };
        }
        return { url: "https://www.zoomcar.com/", isPrefilled: false };
      },
    },
    {
      id: "revv",
      name: "Revv",
      region: "India",
      badge: "Self-Drive India",
      description: "Doorstep delivery self-drive cars for city drives and weekend trips.",
      accent: "#2d3e50",
      resolveLink: () => ({ url: "https://www.revv.co.in/", isPrefilled: false }),
    },
    {
      id: "rentalcars",
      name: "Rentalcars.com",
      region: "Global",
      badge: "Top Global",
      description: "Compare car rental rates from Hertz, Avis, Sixt and local brands.",
      accent: "#0055a4",
      resolveLink: () => ({ url: "https://www.rentalcars.com/", isPrefilled: false }),
    },
    {
      id: "discovercars",
      name: "DiscoverCars",
      region: "Global",
      badge: "Price Compare",
      description: "Global car hire comparison with transparent insurance options.",
      accent: "#ff6b00",
      resolveLink: () => ({ url: "https://www.discovercars.com/", isPrefilled: false }),
    },
    {
      id: "kayak-cars",
      name: "KAYAK Cars",
      region: "Global",
      badge: "Multi-Site",
      description: "Search hundreds of rental agencies by pickup city and dates.",
      accent: "#ff690f",
      resolveLink: (s) => {
        const dest = resolveAirportCode(s.to);
        const pickup = formatDateParts(s.startDate);
        const dropoff = formatDateParts(s.endDate);
        if (dest && pickup) {
          const dropDate = dropoff ? dropoff.iso : pickup.iso;
          return {
            url: `https://www.kayak.co.in/cars/${dest.code}/${pickup.iso}/${dropDate}?sort=rank_a`,
            isPrefilled: true,
            codeHint: dest.code,
          };
        }
        return { url: "https://www.kayak.co.in/cars", isPrefilled: false };
      },
    },
    {
      id: "enterprise",
      name: "Enterprise",
      region: "Global",
      badge: "Trusted Fleet",
      description: "Direct booking for airport and downtown rental branches worldwide.",
      accent: "#169a5a",
      resolveLink: () => ({ url: "https://www.enterprise.com/", isPrefilled: false }),
    },
    {
      id: "economybookings",
      name: "Economybookings.com",
      region: "Global",
      badge: "Budget Deals",
      description: "Compare affordable rental cars across 150+ countries and 800+ suppliers.",
      accent: "#0f7a53",
      resolveLink: () => ({ url: "https://www.economybookings.com/", isPrefilled: false }),
    },
    {
      id: "getrentacar",
      name: "GetRentacar.com",
      region: "Global",
      badge: "Direct Local Hosts",
      description: "Rent cars directly from local owners and agencies at competitive rates.",
      accent: "#ff6f3c",
      resolveLink: () => ({ url: "https://getrentacar.com/", isPrefilled: false }),
    },
    {
      id: "qeeq",
      name: "QEEQ",
      region: "Global",
      badge: "Price Drop Protect",
      description: "Global car rental comparison with flexible cancellation and deals.",
      accent: "#0080ff",
      resolveLink: () => ({ url: "https://www.qeeq.com/", isPrefilled: false }),
    },
    {
      id: "localrent",
      name: "Localrent.com",
      region: "Global",
      badge: "No Hidden Fees",
      description: "Verified local car rental providers with low deposit options worldwide.",
      accent: "#1c9c6b",
      resolveLink: () => ({ url: "https://localrent.com/en/", isPrefilled: false }),
    },
    {
      id: "avis",
      name: "Avis",
      region: "Global",
      badge: "Chauffeur & Self-Drive",
      description: "Premium global car rentals, airport transfers and chauffeur rides in India & abroad.",
      accent: "#d4002a",
      resolveLink: () => ({ url: "https://www.avis.co.in/", isPrefilled: false }),
    },
  ],

  bikes: [
    {
      id: "royal-brothers",
      name: "Royal Brothers",
      region: "India",
      badge: "Top in India",
      description: "Scooters, Royal Enfields and touring bikes across 40+ Indian destinations.",
      accent: "#f4b400",
      textColor: "#1f1700",
      resolveLink: (s) => {
        const slug = resolveCitySlug(s.to, "royalbrothers");
        if (slug) {
          return {
            url: `https://www.royalbrothers.com/${slug}`,
            isPrefilled: true,
            codeHint: slug,
          };
        }
        return { url: "https://www.royalbrothers.com/", isPrefilled: false };
      },
    },
    {
      id: "onn-bikes",
      name: "ONN Bikes",
      region: "India",
      badge: "Daily & Monthly",
      description: "Affordable scooter and bike rentals across Indian cities and tourist hubs.",
      accent: "#212121",
      resolveLink: () => ({ url: "https://www.onnbikes.com/", isPrefilled: false }),
    },
    {
      id: "rentrip",
      name: "Rentrip",
      region: "India",
      badge: "Leh, Goa & More",
      description: "Adventure bikes and scooters for road trips across India.",
      accent: "#e53935",
      resolveLink: () => ({ url: "https://www.rentrip.in/", isPrefilled: false }),
    },
    {
      id: "freedo",
      name: "Freedo Rentals",
      region: "India",
      badge: "Scooters & Bikes",
      description: "Easy two-wheeler rentals with helmet and roadside support options.",
      accent: "#00a896",
      resolveLink: () => ({ url: "https://freedo.rentals/", isPrefilled: false }),
    },
    {
      id: "bikesbooking",
      name: "BikesBooking",
      region: "Global",
      badge: "Global Rentals",
      description: "Rent motorcycles, scooters and quads in 70+ countries worldwide.",
      accent: "#1e88e5",
      resolveLink: () => ({ url: "https://bikesbooking.com/", isPrefilled: false }),
    },
    {
      id: "riderly",
      name: "Riderly",
      region: "Global",
      badge: "Touring Bikes",
      description: "Compare verified motorcycle and scooter rental shops internationally.",
      accent: "#d94f30",
      resolveLink: () => ({ url: "https://www.riderly.com/", isPrefilled: false }),
    },
  ],

  activities: [
    {
      id: "getyourguide",
      name: "GetYourGuide",
      region: "Global",
      badge: "Top Choice",
      description: "Skip-the-line tickets, sightseeing tours, cruises and day trips worldwide.",
      accent: "#ff5533",
      resolveLink: (s) => {
        let url = `https://www.getyourguide.com/s/?q=${enc(s.to)}`;
        url = appendParam(url, "date_from", s.startDate);
        url = appendParam(url, "date_to", s.endDate);
        url = appendParam(url, "partner_id", AFFILIATE_CONFIG.getYourGuideId);
        return { url, isPrefilled: Boolean(s.to) };
      },
    },
    {
      id: "viator",
      name: "Viator",
      region: "Global",
      badge: "300k+ Experiences",
      description: "Guided tours, outdoor adventures and attractions with traveler reviews.",
      accent: "#00aa6c",
      resolveLink: (s) => {
        let url = `https://www.viator.com/searchResults/all?text=${enc(s.to)}`;
        url = appendParam(url, "pid", AFFILIATE_CONFIG.viatorPid);
        return { url, isPrefilled: Boolean(s.to) };
      },
    },
    {
      id: "klook",
      name: "Klook",
      region: "Global",
      badge: "Asia & Theme Parks",
      description: "Attraction passes, theme parks, SIM cards and experiences globally.",
      accent: "#ff5b00",
      resolveLink: (s) => {
        let url = `https://www.klook.com/search/result/?query=${enc(s.to)}`;
        url = appendParam(url, "aid", AFFILIATE_CONFIG.klookAid);
        return { url, isPrefilled: Boolean(s.to) };
      },
    },
    {
      id: "thrillophilia",
      name: "Thrillophilia",
      region: "India",
      badge: "India Adventures",
      description: "Treks, camping, water sports and local experiences across India.",
      accent: "#f26522",
      resolveLink: (s) => {
        const slug = resolveCitySlug(s.to, "thrillophilia");
        if (slug) {
          return {
            url: `https://www.thrillophilia.com/${slug}-tourism`,
            isPrefilled: true,
            codeHint: slug,
          };
        }
        return { url: "https://www.thrillophilia.com/", isPrefilled: false };
      },
    },
    {
      id: "bookmyshow",
      name: "BookMyShow",
      region: "India",
      badge: "Events & Shows",
      description: "Concerts, shows, workshops and live events in Indian cities.",
      accent: "#f84464",
      resolveLink: (s) => {
        const slug = resolveCitySlug(s.to, "bookmyshow");
        if (slug) {
          return {
            url: `https://in.bookmyshow.com/explore/home/${slug}`,
            isPrefilled: true,
            codeHint: slug,
          };
        }
        return { url: "https://in.bookmyshow.com/", isPrefilled: false };
      },
    },
    {
      id: "tripadvisor-things",
      name: "Tripadvisor",
      region: "Global",
      badge: "Reviews & Tours",
      description: "Top-rated things to do, reviews and activity booking worldwide.",
      accent: "#00af87",
      resolveLink: (s) => ({
        url: `https://www.tripadvisor.com/Search?q=${enc(s.to)}`,
        isPrefilled: Boolean(s.to),
      }),
    },
    {
      id: "tiqets",
      name: "Tiqets",
      region: "Global",
      badge: "Instant Tickets",
      description: "Instant mobile tickets for museums, landmarks and attractions worldwide.",
      accent: "#5e2ced",
      resolveLink: () => ({ url: "https://www.tiqets.com/", isPrefilled: false }),
    },
    {
      id: "gocity",
      name: "Go City",
      region: "Global",
      badge: "City Passes",
      description: "All-in-one sightseeing passes saving up to 50% on top city attractions.",
      accent: "#e63946",
      resolveLink: () => ({ url: "https://gocity.com/", isPrefilled: false }),
    },
    {
      id: "wegotrip",
      name: "WeGoTrip",
      region: "Global",
      badge: "Audio Tours",
      description: "Self-guided audio tours and skip-the-line museum tickets on your phone.",
      accent: "#3f51b5",
      resolveLink: () => ({ url: "https://wegotrip.com/", isPrefilled: false }),
    },
    {
      id: "kkday",
      name: "KKday",
      region: "Global",
      badge: "Asia Experiences",
      description: "Curated day trips, rail passes, SIMs and attraction tickets across Asia.",
      accent: "#26bec9",
      resolveLink: () => ({ url: "https://www.kkday.com/", isPrefilled: false }),
    },
  ],

  restaurants: [
    {
      id: "google-maps-dining",
      name: "Google Maps Dining",
      region: "Global",
      badge: "Nearby & Reviews",
      description: "Explore top-rated restaurants, menus, timings and table links.",
      accent: "#1a73e8",
      resolveLink: (s) => ({
        url: `https://www.google.com/maps/search/?api=1&query=${enc(`restaurants in ${s.to}`)}`,
        isPrefilled: Boolean(s.to),
      }),
    },
    {
      id: "zomato",
      name: "Zomato",
      region: "India",
      badge: "India Dining",
      description: "Discover restaurants, menus, ratings and table bookings across India.",
      accent: "#e23744",
      resolveLink: (s) => {
        const slug = resolveCitySlug(s.to, "zomato");
        if (slug) {
          return {
            url: `https://www.zomato.com/${slug}`,
            isPrefilled: true,
            codeHint: slug,
          };
        }
        return { url: "https://www.zomato.com/", isPrefilled: false };
      },
    },
    {
      id: "eazydiner",
      name: "EazyDiner",
      region: "India",
      badge: "Table Deals",
      description: "Instant restaurant table reservations with dining discounts in India.",
      accent: "#ef5323",
      resolveLink: (s) => {
        const slug = resolveCitySlug(s.to, "eazydiner");
        if (slug) {
          return {
            url: `https://www.eazydiner.com/${slug}-restaurants`,
            isPrefilled: true,
            codeHint: slug,
          };
        }
        return { url: "https://www.eazydiner.com/", isPrefilled: false };
      },
    },
    {
      id: "swiggy-dineout",
      name: "Swiggy Dineout",
      region: "India",
      badge: "Cashback & Reserve",
      description: "Book tables and save on dining bills at restaurants across Indian cities.",
      accent: "#fc8019",
      resolveLink: (s) => {
        const slug = resolveCitySlug(s.to, "swiggy");
        if (slug) {
          return {
            url: `https://www.swiggy.com/dineout/${slug}-restaurants`,
            isPrefilled: true,
            codeHint: slug,
          };
        }
        return { url: "https://www.swiggy.com/dineout", isPrefilled: false };
      },
    },
    {
      id: "opentable",
      name: "OpenTable",
      region: "Global",
      badge: "Global Tables",
      description: "Real-time table reservations in the US, UK, Europe, Australia and more.",
      accent: "#da3743",
      resolveLink: () => ({ url: "https://www.opentable.com/", isPrefilled: false }),
    },
    {
      id: "thefork",
      name: "TheFork",
      region: "Global",
      badge: "Europe Dining",
      description: "Reserve restaurants with discounts across Europe and Latin America.",
      accent: "#00665c",
      resolveLink: () => ({ url: "https://www.thefork.com/", isPrefilled: false }),
    },
  ],

  guides: [
    {
      id: "toursbylocals",
      name: "ToursByLocals",
      region: "Global",
      badge: "Private Guides",
      description: "Customisable private tours led by vetted local experts worldwide.",
      accent: "#1b5e7a",
      resolveLink: () => ({ url: "https://www.toursbylocals.com/", isPrefilled: false }),
    },
    {
      id: "withlocals",
      name: "Withlocals",
      region: "Global",
      badge: "100% Local Hosts",
      description: "Private city walks, food tours and cultural experiences with locals.",
      accent: "#e83e8c",
      resolveLink: () => ({ url: "https://www.withlocals.com/", isPrefilled: false }),
    },
    {
      id: "gyg-guides",
      name: "GetYourGuide Tours",
      region: "Global",
      badge: "Guided Walks",
      description: "Find verified local tour guides and walking tours at your destination.",
      accent: "#ff5533",
      resolveLink: (s) => {
        let url = `https://www.getyourguide.com/s/?q=${enc(`${s.to} private guide walking tour`)}`;
        url = appendParam(url, "date_from", s.startDate);
        url = appendParam(url, "partner_id", AFFILIATE_CONFIG.getYourGuideId);
        return { url, isPrefilled: Boolean(s.to) };
      },
    },
    {
      id: "guruwalk",
      name: "GuruWalk",
      region: "Global",
      badge: "Walking Tours",
      description: "Discover tip-based free walking tours led by passionate local guides.",
      accent: "#00b5a5",
      resolveLink: () => ({ url: "https://www.guruwalk.com/", isPrefilled: false }),
    },
    {
      id: "showaround",
      name: "Showaround",
      region: "Global",
      badge: "City Companions",
      description: "Connect with local hosts for personalised sightseeing and hidden gems.",
      accent: "#29b6f6",
      resolveLink: () => ({ url: "https://www.showaround.com/", isPrefilled: false }),
    },
    {
      id: "viator-guides",
      name: "Viator Private Tours",
      region: "Global",
      badge: "Verified Guides",
      description: "Browse private guided itineraries with flexible cancellation options.",
      accent: "#00aa6c",
      resolveLink: (s) => {
        let url = `https://www.viator.com/searchResults/all?text=${enc(`${s.to} private guide`)}`;
        url = appendParam(url, "pid", AFFILIATE_CONFIG.viatorPid);
        return { url, isPrefilled: Boolean(s.to) };
      },
    },
  ],

  packages: [
    {
      id: "mmt-holidays",
      name: "MakeMyTrip Holidays",
      region: "India",
      badge: "India & Abroad",
      description: "Complete domestic and international packages with flights, hotels and tours.",
      accent: "#e41d24",
      resolveLink: (s) => {
        const pkg = resolveHolidayPackageSlug(s.to);
        if (pkg) {
          const base = pkg.intl
            ? "https://www.makemytrip.com/international-holidays"
            : "https://www.makemytrip.com/holidays-india";
          return {
            url: `${base}/${pkg.slug}-tour-packages.html`,
            isPrefilled: true,
            codeHint: pkg.slug,
          };
        }
        return { url: "https://www.makemytrip.com/holidays-india/", isPrefilled: false };
      },
    },
    {
      id: "thomascook",
      name: "Thomas Cook India",
      region: "India",
      badge: "Trusted Legacy",
      description: "Family, honeymoon, group and customised international holiday packages.",
      accent: "#0072bc",
      resolveLink: () => ({ url: "https://www.thomascook.in/", isPrefilled: false }),
    },
    {
      id: "sotc",
      name: "SOTC Travel",
      region: "India",
      badge: "Group & Custom",
      description: "Guided group tours and tailor-made India and world holidays.",
      accent: "#e63946",
      resolveLink: () => ({ url: "https://www.sotc.in/", isPrefilled: false }),
    },
    {
      id: "thrillophilia-packages",
      name: "Thrillophilia",
      region: "India",
      badge: "Curated Trips",
      description: "Handcrafted weekend, adventure, Ladakh, Bali and Dubai packages.",
      accent: "#f26522",
      resolveLink: (s) => {
        const slug = resolveCitySlug(s.to, "thrillophilia");
        if (slug) {
          return {
            url: `https://www.thrillophilia.com/${slug}-tourism`,
            isPrefilled: true,
            codeHint: slug,
          };
        }
        return { url: "https://www.thrillophilia.com/tours", isPrefilled: false };
      },
    },
    {
      id: "veenaworld",
      name: "Veena World",
      region: "India",
      badge: "Escorted Tours",
      description: "All-inclusive Indian and international group tours for families and seniors.",
      accent: "#005696",
      resolveLink: () => ({ url: "https://www.veenaworld.com/", isPrefilled: false }),
    },
    {
      id: "intrepid",
      name: "Intrepid Travel",
      region: "Global",
      badge: "Small Group",
      description: "Sustainable small-group adventure tours across 100+ countries.",
      accent: "#c8102e",
      resolveLink: () => ({ url: "https://www.intrepidtravel.com/", isPrefilled: false }),
    },
  ],

  essentials: [
    {
      id: "airalo",
      name: "Airalo",
      region: "Global",
      badge: "Travel eSIM",
      description: "Instant prepaid travel eSIM data plans for 200+ countries and regions.",
      accent: "#f47a3e",
      resolveLink: () => ({ url: "https://www.airalo.com/", isPrefilled: false }),
    },
    {
      id: "saily",
      name: "Saily",
      region: "Global",
      badge: "Fast eSIM Data",
      description: "Reliable international eSIM plans built by the team behind NordVPN.",
      accent: "#f5c400",
      textColor: "#1b1800",
      resolveLink: () => ({ url: "https://saily.com/", isPrefilled: false }),
    },
    {
      id: "yesim",
      name: "Yesim",
      region: "Global",
      badge: "Unlimited eSIM",
      description: "Flexible mobile data plans and virtual numbers for global travellers.",
      accent: "#ff6600",
      resolveLink: () => ({ url: "https://yesim.tech/", isPrefilled: false }),
    },
    {
      id: "gigsky",
      name: "GigSky",
      region: "Global",
      badge: "Cruise & Global eSIM",
      description: "Mobile data eSIM coverage worldwide including flights and cruise ships.",
      accent: "#0052cc",
      resolveLink: () => ({ url: "https://app.gigsky.com/", isPrefilled: false }),
    },
    {
      id: "drimsim",
      name: "Drimsim",
      region: "Global",
      badge: "Universal SIM",
      description: "One global SIM card with pay-as-you-go roaming across 190+ countries.",
      accent: "#e85d04",
      resolveLink: () => ({ url: "https://w1.drimsim.com/", isPrefilled: false }),
    },
    {
      id: "radical-storage",
      name: "Radical Storage",
      region: "Global",
      badge: "Luggage Storage",
      description: "Store your bags safely near stations, airports and city centres globally.",
      accent: "#4c1d95",
      resolveLink: () => ({ url: "https://radicalstorage.com/", isPrefilled: false }),
    },
    {
      id: "airhelp",
      name: "AirHelp",
      region: "Global",
      badge: "Flight Delay Claim",
      description: "Claim compensation for delayed, cancelled or overbooked flights.",
      accent: "#0b2545",
      resolveLink: () => ({ url: "https://www.airhelp.com/", isPrefilled: false }),
    },
    {
      id: "compensair",
      name: "Compensair",
      region: "Global",
      badge: "Refund Support",
      description: "Get help claiming airline payouts for disrupted international flights.",
      accent: "#009688",
      resolveLink: () => ({ url: "https://www.compensair.com/", isPrefilled: false }),
    },
  ],
};

/**
 * Verified-active Travelpayouts Drive programs ordered highest-commission first.
 * Non-listed portals stay intact in their original order directly below.
 */
const ACTIVE_AFFILIATE_ORDER = {
  flights: [
    "skyscanner",
    "cleartrip-flights",
    "trip-com-flights",
    "aviasales",
    "kiwi-flights",
    "air-india",
    "qatar-airways",
    "makemytrip-flights",
    "goibibo-flights",
    "easemytrip-flights",
    "ixigo-flights",
  ],
  hotels: [
    "agoda",
    "trip-com-hotels",
    "goibibo",
    "makemytrip-hotels",
    "gostops",
    "hotels-com",
    "expedia-hotels",
    "booking-com",
  ],
  trains: ["railyatri", "irctc", "ixigo-trains"],
  cabs: ["gettransfer", "kiwitaxi", "intui-travel", "welcome-pickups"],
  cars: ["avis", "discovercars", "getrentacar", "localrent", "qeeq", "economybookings"],
  bikes: ["bikesbooking"],
  activities: ["wegotrip", "klook", "tiqets", "gocity", "kkday"],
  essentials: [
    "gigsky",
    "yesim",
    "saily",
    "airalo",
    "drimsim",
    "radical-storage",
    "airhelp",
    "compensair",
  ],
};

/**
 * Returns the list of booking portals for a given category ID with computed URLs,
 * dynamic auto-fill detection, resolved location code hints, and active
 * high-commission partner portals surfaced first.
 */
export function getBookingPortals(categoryId, searchDetails = {}) {
  const portals = PORTAL_CATALOG[categoryId] || [];
  const priorityIds = ACTIVE_AFFILIATE_ORDER[categoryId] || [];
  const rankOf = (id) => {
    const idx = priorityIds.indexOf(id);
    return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
  };

  return [...portals]
    .sort((a, b) => rankOf(a.id) - rankOf(b.id))
    .map((portal) => {
      const { url, isPrefilled, codeHint = null } = portal.resolveLink(searchDetails);
      return {
        ...portal,
        url,
        isPrefilled: Boolean(isPrefilled),
        codeHint,
      };
    });
}

/**
 * Returns detected internal codes for displaying in the search summary card.
 */
export function getResolvedCodes(categoryId, searchDetails = {}) {
  const chips = [];
  if (categoryId === "flights" || categoryId === "cars") {
    const from = resolveAirportCode(searchDetails.from);
    const to = resolveAirportCode(searchDetails.to);
    if (categoryId === "flights" && from && to) {
      chips.push(`Airport Codes: ${from.code} → ${to.code}`);
    } else if (to) {
      chips.push(`Airport Code: ${to.code}`);
    }
  }
  if (categoryId === "trains") {
    const from = resolveRailwayCode(searchDetails.from);
    const to = resolveRailwayCode(searchDetails.to);
    if (from && to) {
      chips.push(`Station Codes: ${from} → ${to}`);
    } else if (to) {
      chips.push(`Station Code: ${to}`);
    }
  }
  return chips;
}
