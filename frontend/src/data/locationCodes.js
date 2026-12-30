/**
 * Internal location code mappings for LOKHVIHAR Booking Portals.
 * Enables real code-based deep links (IATA airport codes, Indian Railways
 * station codes, and verified city slugs) with safe fallbacks for unknown towns.
 */

const NOISE_WORDS_RE =
  /\b(international|intl|domestic|airport|railway|rail|station|junction|jn|city|district|dist|town|state|india|telangana|andhra pradesh|tamil nadu|karnataka|kerala|maharashtra|rajasthan|goa state|ap|ts)\b/g;

const normalize = (value = "") =>
  String(value)
    .toLowerCase()
    .split(",")[0] // "Goa, India" -> "goa"
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const normalizeClean = (value = "") =>
  normalize(value).replace(NOISE_WORDS_RE, " ").replace(/\s+/g, " ").trim();

const levenshtein = (a, b) => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[b.length];
};

const smartLookup = (input, table) => {
  const rawKey = normalize(input);
  if (!rawKey) return null;
  if (table[rawKey]) return table[rawKey];

  const cleanKey = normalizeClean(input);
  if (cleanKey && table[cleanKey]) return table[cleanKey];

  // Check if a known multi-word or single-word city appears inside input (longest first)
  const keys = Object.keys(table);
  const candidateKey = cleanKey || rawKey;
  let bestSubstring = null;
  for (const key of keys) {
    if (key.length >= 3 && (candidateKey === key || candidateKey.includes(` ${key} `) || candidateKey.startsWith(`${key} `) || candidateKey.endsWith(` ${key}`))) {
      if (!bestSubstring || key.length > bestSubstring.length) {
        bestSubstring = key;
      }
    }
  }
  if (bestSubstring) return table[bestSubstring];

  // Small typo tolerance (e.g., "hyderbad", "banglore", "vishakapatnam")
  if (candidateKey.length >= 5) {
    const maxDist = candidateKey.length >= 8 ? 2 : 1;
    let bestMatch = null;
    let bestDist = maxDist + 1;
    for (const key of keys) {
      if (Math.abs(key.length - candidateKey.length) > maxDist) continue;
      const dist = levenshtein(candidateKey, key);
      if (dist < bestDist) {
        bestDist = dist;
        bestMatch = key;
      }
    }
    if (bestMatch) return table[bestMatch];
  }

  return null;
};

/**
 * Domestic Indian cities -> 3-letter IATA airport / city codes
 */
const INDIA_IATA = {
  // Andhra Pradesh & Telangana (plus nearest commercial airport gateways)
  hyderabad: "HYD",
  secunderabad: "HYD",
  hyderbad: "HYD",
  hydrabad: "HYD",
  warangal: "HYD",
  kazipet: "HYD",
  karimnagar: "HYD",
  nizamabad: "HYD",
  mahbubnagar: "HYD",
  adilabad: "HYD",
  srisailam: "HYD",
  visakhapatnam: "VTZ",
  vishakhapatnam: "VTZ",
  vishakapatnam: "VTZ",
  vizag: "VTZ",
  araku: "VTZ",
  "araku valley": "VTZ",
  lambasingi: "VTZ",
  anantagiri: "VTZ",
  srikakulam: "VTZ",
  vizianagaram: "VTZ",
  vijayawada: "VGA",
  vijawada: "VGA",
  guntur: "VGA",
  amaravati: "VGA",
  tenali: "VGA",
  eluru: "VGA",
  ongole: "VGA",
  machilipatnam: "VGA",
  bhimavaram: "VGA",
  khammam: "VGA",
  tirupati: "TIR",
  tirupathi: "TIR",
  tirupathy: "TIR",
  srikalahasti: "TIR",
  nellore: "TIR",
  chittoor: "TIR",
  rajahmundry: "RJA",
  kakinada: "RJA",
  amalapuram: "RJA",
  kurnool: "KJB",
  nandyal: "KJB",
  kadapa: "CDP",
  cuddapah: "CDP",
  anantapur: "BLR",
  puttaparthi: "BLR",
  hindupur: "BLR",

  // Major Metros & Popular Indian Destinations
  delhi: "DEL",
  "new delhi": "DEL",
  ncr: "DEL",
  gurgaon: "DEL",
  gurugram: "DEL",
  noida: "DEL",
  mumbai: "BOM",
  bombay: "BOM",
  bengaluru: "BLR",
  bangalore: "BLR",
  chennai: "MAA",
  madras: "MAA",
  kolkata: "CCU",
  calcutta: "CCU",
  pune: "PNQ",
  ahmedabad: "AMD",
  goa: "GOI",
  panaji: "GOI",
  panjim: "GOI",
  madgaon: "GOI",
  margao: "GOI",
  vasco: "GOI",
  "north goa": "GOX",
  mopa: "GOX",
  jaipur: "JAI",
  udaipur: "UDR",
  jodhpur: "JDH",
  jaisalmer: "JSA",
  kochi: "COK",
  cochin: "COK",
  ernakulam: "COK",
  thiruvananthapuram: "TRV",
  trivandrum: "TRV",
  kozhikode: "CCJ",
  calicut: "CCJ",
  kannur: "CNN",
  coimbatore: "CJB",
  madurai: "IXM",
  trichy: "TRZ",
  tiruchirappalli: "TRZ",
  tuticorin: "TCR",
  mysuru: "MYQ",
  mysore: "MYQ",
  mangaluru: "IXE",
  mangalore: "IXE",
  hubballi: "HBX",
  hubli: "HBX",
  varanasi: "VNS",
  banaras: "VNS",
  kashi: "VNS",
  ayodhya: "AYJ",
  lucknow: "LKO",
  kanpur: "KNU",
  prayagraj: "IXD",
  allahabad: "IXD",
  agra: "AGR",
  amritsar: "ATQ",
  chandigarh: "IXC",
  srinagar: "SXR",
  jammu: "IXJ",
  leh: "IXL",
  ladakh: "IXL",
  dehradun: "DED",
  rishikesh: "DED",
  haridwar: "DED",
  kullu: "KUU",
  manali: "KUU",
  shimla: "SLV",
  dharamshala: "DHM",
  bagdogra: "IXB",
  darjeeling: "IXB",
  siliguri: "IXB",
  gangtok: "PYG",
  guwahati: "GAU",
  shillong: "SHL",
  imphal: "IMF",
  agartala: "IXA",
  aizawl: "AJL",
  dimapur: "DMU",
  bhubaneswar: "BBI",
  puri: "BBI",
  patna: "PAT",
  ranchi: "IXR",
  raipur: "RPR",
  bhopal: "BHO",
  indore: "IDR",
  ujjain: "IDR",
  nagpur: "NAG",
  nashik: "ISK",
  shirdi: "SAG",
  aurangabad: "IXU",
  "chhatrapati sambhajinagar": "IXU",
  surat: "STV",
  vadodara: "BDQ",
  baroda: "BDQ",
  rajkot: "RAJ",
  bhavnagar: "BHU",
  "port blair": "IXZ",
  andaman: "IXZ",
  pondicherry: "PNY",
  puducherry: "PNY",
  belagavi: "IXG",
  belgaum: "IXG",
  kalaburagi: "GBI",
  gulbarga: "GBI",
  shivamogga: "RQY",
  shimoga: "RQY",
  kolhapur: "KLH",
  jabalpur: "JLR",
  gwalior: "GWL",
  gorakhpur: "GOP",
  gaya: "GAY",
  darbhanga: "DBR",
  deoghar: "DGH",
  durgapur: "RDP",
  dibrugarh: "DIB",
  silchar: "IXS",
  diu: "DIU",
  jamnagar: "JGA",
  bhuj: "BHJ",
  bikaner: "BKB",
  pantnagar: "PGH",
  nainital: "PGH",
  "jim corbett": "PGH",
  mussoorie: "DED",
  kasol: "KUU",
  spiti: "KUU",
  gulmarg: "SXR",
  pahalgam: "SXR",
  sonamarg: "SXR",
  gokarna: "GOI",
  lonavala: "PNQ",
  mahabaleshwar: "PNQ",
  alleppey: "COK",
  alappuzha: "COK",
  thekkady: "COK",
  kumarakom: "COK",
  vagamon: "COK",
  varkala: "TRV",
  kovalam: "TRV",
  kanyakumari: "TRV",
  ooty: "CJB",
  munnar: "COK",
  kodaikanal: "IXM",
  coorg: "CNN",
  hampi: "VDY",
  khajuraho: "HJR",
};

/**
 * International cities -> 3-letter IATA airport / city codes
 */
const GLOBAL_IATA = {
  // Middle East
  dubai: "DXB",
  "abu dhabi": "AUH",
  sharjah: "SHJ",
  doha: "DOH",
  muscat: "MCT",
  riyadh: "RUH",
  jeddah: "JED",
  bahrain: "BAH",
  kuwait: "KWI",

  // South & Southeast Asia
  singapore: "SIN",
  bangkok: "BKK",
  phuket: "HKT",
  krabi: "KBV",
  "chiang mai": "CNX",
  pattaya: "UTP",
  "kuala lumpur": "KUL",
  penang: "PEN",
  langkawi: "LGK",
  bali: "DPS",
  denpasar: "DPS",
  jakarta: "CGK",
  vietnam: "SGN",
  "ho chi minh": "SGN",
  hanoi: "HAN",
  "da nang": "DAD",
  colombo: "CMB",
  "sri lanka": "CMB",
  male: "MLE",
  maldives: "MLE",
  kathmandu: "KTM",
  nepal: "KTM",
  dhaka: "DAC",
  manila: "MNL",
  "hong kong": "HKG",
  macau: "MFM",
  taipei: "TPE",
  tokyo: "TYO",
  osaka: "OSA",
  kyoto: "OSA",
  seoul: "SEL",
  beijing: "BJS",
  shanghai: "SHA",

  // Europe
  london: "LON",
  paris: "PAR",
  amsterdam: "AMS",
  rome: "ROM",
  milan: "MIL",
  venice: "VCE",
  florence: "FLR",
  zurich: "ZRH",
  geneva: "GVA",
  interlaken: "ZRH",
  barcelona: "BCN",
  madrid: "MAD",
  lisbon: "LIS",
  berlin: "BER",
  munich: "MUC",
  frankfurt: "FRA",
  vienna: "VIE",
  prague: "PRG",
  budapest: "BUD",
  athens: "ATH",
  santorini: "JTR",
  istanbul: "IST",
  dublin: "DUB",
  edinburgh: "EDI",
  manchester: "MAN",
  brussels: "BRU",
  copenhagen: "CPH",
  stockholm: "STO",
  oslo: "OSL",
  helsinki: "HEL",
  reykjavik: "REK",

  // Americas & Oceania & Africa
  "new york": "NYC",
  nyc: "NYC",
  "los angeles": "LAX",
  "san francisco": "SFO",
  chicago: "CHI",
  boston: "BOS",
  miami: "MIA",
  seattle: "SEA",
  dallas: "DFW",
  houston: "HOU",
  "las vegas": "LAS",
  orlando: "ORL",
  washington: "WAS",
  toronto: "YTO",
  vancouver: "YVR",
  montreal: "YMQ",
  sydney: "SYD",
  melbourne: "MEL",
  brisbane: "BNE",
  perth: "PER",
  auckland: "AKL",
  queenstown: "ZQN",
  cairo: "CAI",
  "cape town": "CPT",
  johannesburg: "JNB",
  nairobi: "NBO",
  mauritius: "MRU",
  seychelles: "SEZ",
};

const INDIA_IATA_SET = new Set(Object.values(INDIA_IATA));
const ALL_IATA = { ...INDIA_IATA, ...GLOBAL_IATA };

/**
 * Indian Railways major station codes
 */
const RAILWAY_CODES = {
  // Andhra Pradesh & Telangana
  hyderabad: "SC",
  secunderabad: "SC",
  vijayawada: "BZA",
  visakhapatnam: "VSKP",
  vizag: "VSKP",
  tirupati: "TPTY",
  tirupathi: "TPTY",
  rajahmundry: "RJY",
  kakinada: "CCT",
  nellore: "NLR",
  guntur: "GNT",
  ongole: "OGL",
  kurnool: "KRNT",
  anantapur: "ATP",
  kadapa: "HX",
  cuddapah: "HX",
  chittoor: "CTO",
  warangal: "WL",
  kazipet: "KZJ",
  khammam: "KMT",
  nizamabad: "NZB",
  karimnagar: "KRMR",
  mahbubnagar: "MBNR",
  bhimavaram: "BVRM",
  eluru: "EE",
  tenali: "TEL",

  // Major Hubs & Tourist Cities
  delhi: "NDLS",
  "new delhi": "NDLS",
  mumbai: "CSMT",
  bombay: "CSMT",
  bengaluru: "SBC",
  bangalore: "SBC",
  chennai: "MAS",
  madras: "MAS",
  kolkata: "HWH",
  calcutta: "HWH",
  howrah: "HWH",
  pune: "PUNE",
  ahmedabad: "ADI",
  goa: "MAO",
  madgaon: "MAO",
  margao: "MAO",
  panaji: "MAO",
  panjim: "MAO",
  vasco: "VSG",
  jaipur: "JP",
  udaipur: "UDZ",
  jodhpur: "JU",
  jaisalmer: "JSM",
  ajmer: "AII",
  kochi: "ERS",
  cochin: "ERS",
  ernakulam: "ERS",
  thiruvananthapuram: "TVC",
  trivandrum: "TVC",
  kozhikode: "CLT",
  calicut: "CLT",
  thrissur: "TCR",
  kottayam: "KTYM",
  coimbatore: "CBE",
  madurai: "MDU",
  rameswaram: "RMM",
  kanyakumari: "CAPE",
  trichy: "TPJ",
  tiruchirappalli: "TPJ",
  salem: "SA",
  mysuru: "MYS",
  mysore: "MYS",
  mangaluru: "MAJN",
  mangalore: "MAJN",
  hubballi: "UBL",
  hubli: "UBL",
  hospet: "HPT",
  hampi: "HPT",
  varanasi: "BSB",
  banaras: "BSB",
  kashi: "BSB",
  ayodhya: "AY",
  lucknow: "LKO",
  kanpur: "CNB",
  prayagraj: "PRYJ",
  allahabad: "PRYJ",
  agra: "AGC",
  amritsar: "ASR",
  chandigarh: "CDG",
  jammu: "JAT",
  katra: "SVDK",
  dehradun: "DDN",
  haridwar: "HW",
  rishikesh: "YNRK",
  shimla: "KLK",
  kalka: "KLK",
  darjeeling: "NJP",
  siliguri: "NJP",
  guwahati: "GHY",
  bhubaneswar: "BBS",
  puri: "PURI",
  cuttack: "CTC",
  patna: "PNBE",
  ranchi: "RNC",
  raipur: "R",
  bhopal: "BPL",
  indore: "INDB",
  ujjain: "UJN",
  nagpur: "NGP",
  nashik: "NK",
  shirdi: "SNSI",
  aurangabad: "AWB",
  surat: "ST",
  vadodara: "BRC",
  baroda: "BRC",
  rajkot: "RJT",
  dwarka: "DWK",
  somnath: "SMNH",
  pondicherry: "PDY",
  puducherry: "PDY",
  mathura: "MTJ",
  vrindavan: "MTJ",
  jhansi: "VGLJ",
  gwalior: "GWL",
  khajuraho: "KURJ",
};

/**
 * Verified Indian city slugs for dining, bus and activity portals
 */
const CITY_SLUG_MAP = {
  hyderabad: { slug: "hyderabad", zomato: "hyderabad", eazydiner: "hyderabad", swiggy: "hyderabad" },
  secunderabad: { slug: "hyderabad", zomato: "hyderabad", eazydiner: "hyderabad", swiggy: "hyderabad" },
  bengaluru: { slug: "bangalore", zomato: "bangalore", eazydiner: "bengaluru", swiggy: "bangalore" },
  bangalore: { slug: "bangalore", zomato: "bangalore", eazydiner: "bengaluru", swiggy: "bangalore" },
  mumbai: { slug: "mumbai", zomato: "mumbai", eazydiner: "mumbai", swiggy: "mumbai" },
  bombay: { slug: "mumbai", zomato: "mumbai", eazydiner: "mumbai", swiggy: "mumbai" },
  delhi: { slug: "delhi", zomato: "ncr", eazydiner: "delhi-ncr", swiggy: "delhi" },
  "new delhi": { slug: "delhi", zomato: "ncr", eazydiner: "delhi-ncr", swiggy: "delhi" },
  ncr: { slug: "delhi", zomato: "ncr", eazydiner: "delhi-ncr", swiggy: "delhi" },
  chennai: { slug: "chennai", zomato: "chennai", eazydiner: "chennai", swiggy: "chennai" },
  kolkata: { slug: "kolkata", zomato: "kolkata", eazydiner: "kolkata", swiggy: "kolkata" },
  pune: { slug: "pune", zomato: "pune", eazydiner: "pune", swiggy: "pune" },
  ahmedabad: { slug: "ahmedabad", zomato: "ahmedabad", eazydiner: "ahmedabad", swiggy: "ahmedabad" },
  goa: { slug: "goa", zomato: "goa", eazydiner: "goa", swiggy: "goa" },
  panaji: { slug: "goa", zomato: "goa", eazydiner: "goa", swiggy: "goa" },
  panjim: { slug: "goa", zomato: "goa", eazydiner: "goa", swiggy: "goa" },
  jaipur: { slug: "jaipur", zomato: "jaipur", eazydiner: "jaipur", swiggy: "jaipur" },
  udaipur: { slug: "udaipur", zomato: "udaipur", eazydiner: "udaipur", swiggy: "udaipur" },
  jodhpur: { slug: "jodhpur", zomato: "jodhpur", eazydiner: "jodhpur", swiggy: "jodhpur" },
  visakhapatnam: { slug: "visakhapatnam", zomato: "visakhapatnam", eazydiner: "visakhapatnam", swiggy: "vizag" },
  vizag: { slug: "visakhapatnam", zomato: "visakhapatnam", eazydiner: "visakhapatnam", swiggy: "vizag" },
  vijayawada: { slug: "vijayawada", zomato: "vijayawada", eazydiner: "vijayawada", swiggy: "vijayawada" },
  tirupati: { slug: "tirupati", zomato: "tirupati", eazydiner: "tirupati", swiggy: "tirupati" },
  tirupathi: { slug: "tirupati", zomato: "tirupati", eazydiner: "tirupati", swiggy: "tirupati" },
  kochi: { slug: "kochi", zomato: "kochi", eazydiner: "kochi", swiggy: "kochi" },
  cochin: { slug: "kochi", zomato: "kochi", eazydiner: "kochi", swiggy: "kochi" },
  thiruvananthapuram: { slug: "trivandrum", zomato: "trivandrum", eazydiner: "trivandrum", swiggy: "trivandrum" },
  trivandrum: { slug: "trivandrum", zomato: "trivandrum", eazydiner: "trivandrum", swiggy: "trivandrum" },
  coimbatore: { slug: "coimbatore", zomato: "coimbatore", eazydiner: "coimbatore", swiggy: "coimbatore" },
  madurai: { slug: "madurai", zomato: "madurai", eazydiner: "madurai", swiggy: "madurai" },
  mysuru: { slug: "mysore", zomato: "mysore", eazydiner: "mysore", swiggy: "mysore" },
  mysore: { slug: "mysore", zomato: "mysore", eazydiner: "mysore", swiggy: "mysore" },
  mangaluru: { slug: "mangalore", zomato: "mangalore", eazydiner: "mangalore", swiggy: "mangalore" },
  mangalore: { slug: "mangalore", zomato: "mangalore", eazydiner: "mangalore", swiggy: "mangalore" },
  lucknow: { slug: "lucknow", zomato: "lucknow", eazydiner: "lucknow", swiggy: "lucknow" },
  chandigarh: { slug: "chandigarh", zomato: "chandigarh", eazydiner: "chandigarh", swiggy: "chandigarh" },
  amritsar: { slug: "amritsar", zomato: "amritsar", eazydiner: "amritsar", swiggy: "amritsar" },
  indore: { slug: "indore", zomato: "indore", eazydiner: "indore", swiggy: "indore" },
  bhopal: { slug: "bhopal", zomato: "bhopal", eazydiner: "bhopal", swiggy: "bhopal" },
  nagpur: { slug: "nagpur", zomato: "nagpur", eazydiner: "nagpur", swiggy: "nagpur" },
  surat: { slug: "surat", zomato: "surat", eazydiner: "surat", swiggy: "surat" },
  vadodara: { slug: "vadodara", zomato: "vadodara", eazydiner: "vadodara", swiggy: "vadodara" },
  varanasi: { slug: "varanasi", zomato: "varanasi", eazydiner: "varanasi", swiggy: "varanasi" },
  agra: { slug: "agra", zomato: "agra", eazydiner: "agra", swiggy: "agra" },
  guwahati: { slug: "guwahati", zomato: "guwahati", eazydiner: "guwahati", swiggy: "guwahati" },
  bhubaneswar: { slug: "bhubaneswar", zomato: "bhubaneswar", eazydiner: "bhubaneswar", swiggy: "bhubaneswar" },
  patna: { slug: "patna", zomato: "patna", eazydiner: "patna", swiggy: "patna" },
  pondicherry: { slug: "pondicherry", zomato: "puducherry", eazydiner: "puducherry", swiggy: "pondicherry" },
  puducherry: { slug: "pondicherry", zomato: "puducherry", eazydiner: "puducherry", swiggy: "pondicherry" },
  nashik: { slug: "nashik", zomato: "nashik", eazydiner: "nashik", swiggy: "nashik" },
  warangal: { slug: "warangal", zomato: "warangal", eazydiner: null, swiggy: "warangal" },
  rajahmundry: { slug: "rajahmundry", zomato: "rajahmundry", eazydiner: null, swiggy: "rajahmundry" },
  guntur: { slug: "guntur", zomato: "guntur", eazydiner: null, swiggy: "guntur" },
  nellore: { slug: "nellore", zomato: "nellore", eazydiner: null, swiggy: "nellore" },
  shimla: { slug: "shimla", zomato: "shimla", eazydiner: null, swiggy: null },
  manali: { slug: "manali", zomato: "manali", eazydiner: null, swiggy: null },
  rishikesh: { slug: "rishikesh", zomato: "rishikesh", eazydiner: null, swiggy: null },
  ooty: { slug: "ooty", zomato: "ooty", eazydiner: null, swiggy: null },
  munnar: { slug: "munnar", zomato: null, eazydiner: null, swiggy: null },
  coorg: { slug: "coorg", zomato: null, eazydiner: null, swiggy: null },
  darjeeling: { slug: "darjeeling", zomato: "darjeeling", eazydiner: null, swiggy: null },
  srinagar: { slug: "srinagar", zomato: "srinagar", eazydiner: null, swiggy: null },
  leh: { slug: "ladakh", zomato: null, eazydiner: null, swiggy: null },
  ladakh: { slug: "ladakh", zomato: null, eazydiner: null, swiggy: null },
  gangtok: { slug: "gangtok", zomato: "gangtok", eazydiner: null, swiggy: null },
  shillong: { slug: "shillong", zomato: "shillong", eazydiner: null, swiggy: null },
  dehradun: { slug: "dehradun", zomato: "dehradun", eazydiner: "dehradun", swiggy: "dehradun" },
};

const THRILLOPHILIA_SLUGS = new Set([
  "goa", "jaipur", "udaipur", "jodhpur", "hyderabad", "bangalore", "mumbai",
  "delhi", "chennai", "kolkata", "pune", "kochi", "munnar", "ooty", "coorg",
  "manali", "shimla", "rishikesh", "darjeeling", "gangtok", "shillong",
  "ladakh", "srinagar", "varanasi", "agra", "pondicherry", "mysore",
]);

const BOOKMYSHOW_SLUGS = new Set([
  "hyderabad", "bangalore", "mumbai", "delhi", "chennai", "kolkata", "pune",
  "ahmedabad", "goa", "jaipur", "udaipur", "visakhapatnam", "vijayawada",
  "tirupati", "kochi", "trivandrum", "coimbatore", "madurai", "mysore",
  "mangalore", "lucknow", "chandigarh", "amritsar", "indore", "bhopal",
  "nagpur", "surat", "vadodara", "guwahati", "bhubaneswar", "patna",
  "pondicherry", "nashik", "dehradun",
]);

const ROYAL_BROTHERS_SLUGS = new Set([
  "hyderabad", "bangalore", "mumbai", "delhi", "chennai", "kolkata", "pune",
  "ahmedabad", "goa", "jaipur", "udaipur", "jodhpur", "visakhapatnam",
  "vijayawada", "tirupati", "kochi", "coimbatore", "mysore", "mangalore",
  "ooty", "coorg", "manali", "shimla", "rishikesh", "dehradun", "pondicherry",
  "leh", "ladakh", "guwahati", "shillong", "bhubaneswar", "indore",
]);

const ZOOMCAR_SLUGS = new Set([
  "hyderabad", "bangalore", "mumbai", "delhi", "chennai", "kolkata", "pune",
  "ahmedabad", "goa", "jaipur", "visakhapatnam", "vijayawada", "kochi",
  "coimbatore", "mysore", "mangalore", "lucknow", "chandigarh", "indore",
  "bhopal", "nagpur", "guwahati", "bhubaneswar", "vadodara", "surat",
]);

const SAVAARI_SLUGS = new Set([
  "hyderabad", "bangalore", "mumbai", "delhi", "chennai", "kolkata", "pune",
  "ahmedabad", "goa", "jaipur", "udaipur", "jodhpur", "visakhapatnam",
  "vijayawada", "tirupati", "kochi", "trivandrum", "coimbatore", "madurai",
  "mysore", "mangalore", "ooty", "munnar", "coorg", "pondicherry", "varanasi",
  "agra", "lucknow", "chandigarh", "amritsar", "indore", "bhopal", "nagpur",
  "surat", "vadodara", "nashik", "shirdi", "dehradun", "rishikesh", "shimla",
  "manali", "guwahati", "bhubaneswar", "patna", "warangal", "rajahmundry",
]);

const MMT_DOMESTIC_PACKAGES = new Set([
  "goa", "kerala", "jaipur", "udaipur", "jodhpur", "ladakh", "manali", "shimla",
  "rishikesh", "darjeeling", "gangtok", "shillong", "srinagar", "ooty",
  "munnar", "coorg", "varanasi", "agra", "pondicherry", "mysore", "tirupati",
  "andaman", "kochi", "hyderabad", "bangalore", "mumbai", "delhi", "chennai",
]);

const MMT_INTL_PACKAGES = new Set([
  "dubai", "singapore", "bangkok", "thailand", "phuket", "krabi", "bali",
  "maldives", "vietnam", "sri lanka", "malaysia", "kuala lumpur", "europe",
  "paris", "london", "switzerland", "japan", "tokyo", "nepal", "mauritius",
  "seychelles", "turkey", "istanbul", "egypt", "australia",
]);

/**
 * Resolves a city name (or literal 3-letter IATA code) to an airport/city code.
 */
export function resolveAirportCode(input) {
  const raw = String(input || "").trim();
  if (!raw) return null;

  const code = smartLookup(raw, ALL_IATA);
  if (code) {
    return {
      code,
      isDomestic: INDIA_IATA_SET.has(code),
    };
  }

  // Only treat as a literal 3-letter IATA code if user typed ALL CAPS like "HYD" or "DXB"
  if (/^[A-Z]{3}$/.test(raw)) {
    return {
      code: raw,
      isDomestic: INDIA_IATA_SET.has(raw),
    };
  }

  return null;
}

/**
 * Returns true if both origin and destination resolve to Indian airports.
 */
export function isDomesticIndiaRoute(fromInput, toInput) {
  const from = resolveAirportCode(fromInput);
  const to = resolveAirportCode(toInput);
  return Boolean(from && to && from.isDomestic && to.isDomestic);
}

/**
 * Resolves a city name (or station code) to an Indian Railways station code.
 */
export function resolveRailwayCode(input) {
  const raw = String(input || "").trim();
  if (!raw) return null;

  const code = smartLookup(raw, RAILWAY_CODES);
  if (code) return code;

  // Accept explicit uppercase-style station codes of 2-4 letters (e.g., "NDLS", "SC")
  if (/^[A-Z]{2,4}$/.test(raw)) return raw;

  return null;
}

/**
 * Resolves a verified city slug for a specific portal.
 * Supported portal keys: "slug" (redBus/AbhiBus), "zomato", "eazydiner", "swiggy", "thrillophilia"
 */
export function resolveCitySlug(input, portal = "slug") {
  const entry = smartLookup(input, CITY_SLUG_MAP);
  if (!entry) return null;

  if (portal === "thrillophilia") {
    return THRILLOPHILIA_SLUGS.has(entry.slug) ? entry.slug : null;
  }
  if (portal === "bookmyshow") {
    return BOOKMYSHOW_SLUGS.has(entry.slug) ? entry.slug : null;
  }
  if (portal === "royalbrothers") {
    return ROYAL_BROTHERS_SLUGS.has(entry.slug) ? entry.slug : null;
  }
  if (portal === "zoomcar") {
    return ZOOMCAR_SLUGS.has(entry.slug) ? entry.slug : null;
  }
  if (portal === "savaari") {
    return SAVAARI_SLUGS.has(entry.slug) ? entry.slug : null;
  }

  return entry[portal] || null;
}

/**
 * Resolves a MakeMyTrip holiday package URL slug (domestic or international).
 */
export function resolveHolidayPackageSlug(input) {
  const clean = normalizeClean(input);
  if (!clean) return null;

  if (MMT_INTL_PACKAGES.has(clean)) {
    return { slug: clean.replace(/\s+/g, "-"), intl: true };
  }
  if (MMT_DOMESTIC_PACKAGES.has(clean)) {
    return { slug: clean.replace(/\s+/g, "-"), intl: false };
  }

  const entry = smartLookup(input, CITY_SLUG_MAP);
  if (entry && MMT_DOMESTIC_PACKAGES.has(entry.slug)) {
    return { slug: entry.slug, intl: false };
  }
  return null;
}

/**
 * Popular city names for autocomplete datalists in the Bookings form.
 */
export const CITY_SUGGESTIONS = [
  "Hyderabad", "Visakhapatnam", "Vijayawada", "Tirupati", "Rajahmundry",
  "Kakinada", "Guntur", "Nellore", "Kurnool", "Kadapa", "Warangal", "Araku Valley",
  "Goa", "Bengaluru", "Chennai", "Mumbai", "Delhi", "Kolkata", "Pune",
  "Kochi", "Thiruvananthapuram", "Coimbatore", "Madurai", "Mysuru", "Mangaluru",
  "Ooty", "Munnar", "Coorg", "Kodaikanal", "Pondicherry", "Hampi",
  "Jaipur", "Udaipur", "Jodhpur", "Jaisalmer", "Agra", "Varanasi", "Ayodhya",
  "Lucknow", "Amritsar", "Chandigarh", "Shimla", "Manali", "Rishikesh", "Haridwar",
  "Dehradun", "Srinagar", "Leh", "Darjeeling", "Gangtok", "Guwahati", "Shillong",
  "Ahmedabad", "Surat", "Indore", "Bhopal", "Nagpur", "Shirdi", "Nashik",
  "Bhubaneswar", "Puri", "Patna", "Port Blair",
  "Dubai", "Abu Dhabi", "Singapore", "Bangkok", "Phuket", "Krabi", "Bali",
  "Kuala Lumpur", "Colombo", "Maldives", "Kathmandu", "Vietnam", "Hanoi",
  "Tokyo", "Seoul", "Hong Kong", "London", "Paris", "Amsterdam", "Rome",
  "Zurich", "Barcelona", "Istanbul", "New York", "Toronto", "Sydney", "Melbourne",
];

/**
 * Formats YYYY-MM-DD into helper formats used by Indian travel portals.
 */
export function formatDateParts(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const [yyyy, mm, dd] = isoDate.split("-");
  return {
    iso: isoDate,                 // 2027-01-10
    compact: `${yyyy}${mm}${dd}`, // 20270110 (Skyscanner)
    ddmmyyyy: `${dd}${mm}${yyyy}`, // 10012027 (ixigo flights)
    slash: `${dd}/${mm}/${yyyy}`, // 10/01/2027 (MakeMyTrip, Cleartrip)
  };
}
