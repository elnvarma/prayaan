import { WEEKEND_COUNTRIES } from "./weekendCountries.js";

export const WORLD_REGIONS = [
  "All",
  "Asia",
  "Middle East",
  "Europe",
  "Americas",
  "Africa",
  "Oceania",
];

// Compact list: [isoCode, name, region, currencyCode, defaultCity, popularCitiesCsv]
const RAW_WORLD_COUNTRIES = [
  // Asia
  ["AF", "Afghanistan", "Asia", "AFN", "Kabul", "Kabul,Herat,Mazar-i-Sharif"],
  ["AM", "Armenia", "Asia", "AMD", "Yerevan", "Yerevan,Gyumri,Dilijan"],
  ["AZ", "Azerbaijan", "Asia", "AZN", "Baku", "Baku,Ganja,Gabala"],
  ["BD", "Bangladesh", "Asia", "BDT", "Dhaka", "Dhaka,Chattogram,Sylhet,Cox's Bazar"],
  ["BT", "Bhutan", "Asia", "BTN", "Thimphu", "Thimphu,Paro,Punakha"],
  ["BN", "Brunei", "Asia", "BND", "Bandar Seri Begawan", "Bandar Seri Begawan,Kuala Belait"],
  ["KH", "Cambodia", "Asia", "KHR", "Phnom Penh", "Phnom Penh,Siem Reap,Sihanoukville"],
  ["CN", "China", "Asia", "CNY", "Shanghai", "Shanghai,Beijing,Shenzhen,Guangzhou,Chengdu"],
  ["GE", "Georgia", "Asia", "GEL", "Tbilisi", "Tbilisi,Batumi,Kutaisi"],
  ["HK", "Hong Kong", "Asia", "HKD", "Hong Kong", "Central,Tsim Sha Tsui,Causeway Bay,Mong Kok"],
  ["IN", "India", "Asia", "INR", "Vijayawada", "Vijayawada,Hyderabad,Visakhapatnam,Bengaluru,Chennai,Mumbai"],
  ["ID", "Indonesia", "Asia", "IDR", "Jakarta", "Jakarta,Bali,Ubud,Bandung,Yogyakarta,Surabaya"],
  ["JP", "Japan", "Asia", "JPY", "Tokyo", "Tokyo,Osaka,Kyoto,Fukuoka,Sapporo"],
  ["KZ", "Kazakhstan", "Asia", "KZT", "Almaty", "Almaty,Astana,Shymkent"],
  ["KG", "Kyrgyzstan", "Asia", "KGS", "Bishkek", "Bishkek,Osh,Karakol"],
  ["LA", "Laos", "Asia", "LAK", "Vientiane", "Vientiane,Luang Prabang,Vang Vieng"],
  ["MO", "Macau", "Asia", "MOP", "Macau", "Cotai,Macau Peninsula,Taipa"],
  ["MY", "Malaysia", "Asia", "MYR", "Kuala Lumpur", "Kuala Lumpur,Penang,Johor Bahru,Kota Kinabalu"],
  ["MV", "Maldives", "Asia", "MVR", "Male", "Male,Hulhumale,Maafushi"],
  ["MN", "Mongolia", "Asia", "MNT", "Ulaanbaatar", "Ulaanbaatar,Erdenet"],
  ["MM", "Myanmar", "Asia", "MMK", "Yangon", "Yangon,Mandalay,Bagan"],
  ["NP", "Nepal", "Asia", "NPR", "Kathmandu", "Kathmandu,Pokhara,Lalitpur,Chitwan"],
  ["KP", "North Korea", "Asia", "KPW", "Pyongyang", "Pyongyang"],
  ["PK", "Pakistan", "Asia", "PKR", "Karachi", "Karachi,Lahore,Islamabad,Rawalpindi"],
  ["PH", "Philippines", "Asia", "PHP", "Manila", "Manila,Cebu,BGC,Makati,Davao,Boracay"],
  ["SG", "Singapore", "Asia", "SGD", "Singapore", "Singapore,Orchard,Marina Bay,Bugis,Tampines"],
  ["KR", "South Korea", "Asia", "KRW", "Seoul", "Seoul,Busan,Jeju,Incheon,Daegu"],
  ["LK", "Sri Lanka", "Asia", "LKR", "Colombo", "Colombo,Kandy,Galle,Ella,Negombo"],
  ["TW", "Taiwan", "Asia", "TWD", "Taipei", "Taipei,Kaohsiung,Taichung,Tainan"],
  ["TJ", "Tajikistan", "Asia", "TJS", "Dushanbe", "Dushanbe,Khujand"],
  ["TH", "Thailand", "Asia", "THB", "Bangkok", "Bangkok,Chiang Mai,Phuket,Pattaya,Krabi"],
  ["TL", "Timor-Leste", "Asia", "USD", "Dili", "Dili,Baucau"],
  ["TM", "Turkmenistan", "Asia", "TMT", "Ashgabat", "Ashgabat"],
  ["UZ", "Uzbekistan", "Asia", "UZS", "Tashkent", "Tashkent,Samarkand,Bukhara"],
  ["VN", "Vietnam", "Asia", "VND", "Ho Chi Minh City", "Ho Chi Minh City,Hanoi,Da Nang,Hoi An,Nha Trang"],

  // Middle East
  ["BH", "Bahrain", "Middle East", "BHD", "Manama", "Manama,Seef,Riffa,Muharraq"],
  ["CY", "Cyprus", "Middle East", "EUR", "Nicosia", "Nicosia,Limassol,Larnaca,Paphos"],
  ["EG", "Egypt", "Middle East", "EGP", "Cairo", "Cairo,Alexandria,Giza,Sharm El Sheikh"],
  ["IR", "Iran", "Middle East", "IRR", "Tehran", "Tehran,Isfahan,Shiraz"],
  ["IQ", "Iraq", "Middle East", "IQD", "Baghdad", "Baghdad,Erbil,Basra"],
  ["IL", "Israel", "Middle East", "ILS", "Tel Aviv", "Tel Aviv,Jerusalem,Haifa"],
  ["JO", "Jordan", "Middle East", "JOD", "Amman", "Amman,Aqaba,Petra"],
  ["KW", "Kuwait", "Middle East", "KWD", "Kuwait City", "Kuwait City,Salmiya,Hawalli"],
  ["LB", "Lebanon", "Middle East", "USD", "Beirut", "Beirut,Byblos,Tripoli"],
  ["OM", "Oman", "Middle East", "OMR", "Muscat", "Muscat,Salalah,Sohar"],
  ["PS", "Palestine", "Middle East", "ILS", "Ramallah", "Ramallah,Bethlehem,Nablus"],
  ["QA", "Qatar", "Middle East", "QAR", "Doha", "Doha,Lusail,The Pearl,Al Wakrah"],
  ["SA", "Saudi Arabia", "Middle East", "SAR", "Riyadh", "Riyadh,Jeddah,Dammam,Al Khobar"],
  ["SY", "Syria", "Middle East", "SYP", "Damascus", "Damascus,Aleppo"],
  ["TR", "Turkey", "Middle East", "TRY", "Istanbul", "Istanbul,Ankara,Izmir,Antalya,Cappadocia"],
  ["AE", "UAE", "Middle East", "AED", "Dubai", "Dubai,Abu Dhabi,Sharjah,Ajman"],
  ["YE", "Yemen", "Middle East", "YER", "Sanaa", "Sanaa,Aden"],

  // Europe
  ["AL", "Albania", "Europe", "ALL", "Tirana", "Tirana,Saranda,Durres"],
  ["AD", "Andorra", "Europe", "EUR", "Andorra la Vella", "Andorra la Vella,Escaldes"],
  ["AT", "Austria", "Europe", "EUR", "Vienna", "Vienna,Salzburg,Innsbruck,Graz"],
  ["BY", "Belarus", "Europe", "BYN", "Minsk", "Minsk,Brest,Grodno"],
  ["BE", "Belgium", "Europe", "EUR", "Brussels", "Brussels,Antwerp,Ghent,Bruges"],
  ["BA", "Bosnia and Herzegovina", "Europe", "BAM", "Sarajevo", "Sarajevo,Mostar,Banja Luka"],
  ["BG", "Bulgaria", "Europe", "BGN", "Sofia", "Sofia,Plovdiv,Varna"],
  ["HR", "Croatia", "Europe", "EUR", "Zagreb", "Zagreb,Split,Dubrovnik,Zadar"],
  ["CZ", "Czechia", "Europe", "CZK", "Prague", "Prague,Brno,Cesky Krumlov"],
  ["DK", "Denmark", "Europe", "DKK", "Copenhagen", "Copenhagen,Aarhus,Odense"],
  ["EE", "Estonia", "Europe", "EUR", "Tallinn", "Tallinn,Tartu"],
  ["FI", "Finland", "Europe", "EUR", "Helsinki", "Helsinki,Tampere,Turku,Rovaniemi"],
  ["FR", "France", "Europe", "EUR", "Paris", "Paris,Lyon,Nice,Marseille,Bordeaux"],
  ["DE", "Germany", "Europe", "EUR", "Berlin", "Berlin,Munich,Hamburg,Frankfurt,Cologne"],
  ["GR", "Greece", "Europe", "EUR", "Athens", "Athens,Santorini,Mykonos,Thessaloniki"],
  ["HU", "Hungary", "Europe", "HUF", "Budapest", "Budapest,Debrecen,Szeged"],
  ["IS", "Iceland", "Europe", "ISK", "Reykjavik", "Reykjavik,Akureyri"],
  ["IE", "Ireland", "Europe", "EUR", "Dublin", "Dublin,Cork,Galway,Limerick"],
  ["IT", "Italy", "Europe", "EUR", "Rome", "Rome,Milan,Florence,Venice,Naples"],
  ["XK", "Kosovo", "Europe", "EUR", "Pristina", "Pristina,Prizren"],
  ["LV", "Latvia", "Europe", "EUR", "Riga", "Riga,Jurmala"],
  ["LI", "Liechtenstein", "Europe", "CHF", "Vaduz", "Vaduz"],
  ["LT", "Lithuania", "Europe", "EUR", "Vilnius", "Vilnius,Kaunas,Klaipeda"],
  ["LU", "Luxembourg", "Europe", "EUR", "Luxembourg City", "Luxembourg City"],
  ["MT", "Malta", "Europe", "EUR", "Valletta", "Valletta,Sliema,St. Julian's"],
  ["MD", "Moldova", "Europe", "MDL", "Chisinau", "Chisinau"],
  ["MC", "Monaco", "Europe", "EUR", "Monaco", "Monte Carlo,La Condamine"],
  ["ME", "Montenegro", "Europe", "EUR", "Podgorica", "Podgorica,Kotor,Budva"],
  ["NL", "Netherlands", "Europe", "EUR", "Amsterdam", "Amsterdam,Rotterdam,Utrecht,The Hague"],
  ["MK", "North Macedonia", "Europe", "MKD", "Skopje", "Skopje,Ohrid"],
  ["NO", "Norway", "Europe", "NOK", "Oslo", "Oslo,Bergen,Trondheim,Tromso"],
  ["PL", "Poland", "Europe", "PLN", "Warsaw", "Warsaw,Krakow,Gdansk,Wroclaw"],
  ["PT", "Portugal", "Europe", "EUR", "Lisbon", "Lisbon,Porto,Faro,Madeira"],
  ["RO", "Romania", "Europe", "RON", "Bucharest", "Bucharest,Cluj-Napoca,Brasov"],
  ["RU", "Russia", "Europe", "RUB", "Moscow", "Moscow,Saint Petersburg,Kazan"],
  ["SM", "San Marino", "Europe", "EUR", "San Marino", "San Marino"],
  ["RS", "Serbia", "Europe", "RSD", "Belgrade", "Belgrade,Novi Sad,Nis"],
  ["SK", "Slovakia", "Europe", "EUR", "Bratislava", "Bratislava,Kosice"],
  ["SI", "Slovenia", "Europe", "EUR", "Ljubljana", "Ljubljana,Bled,Maribor"],
  ["ES", "Spain", "Europe", "EUR", "Barcelona", "Barcelona,Madrid,Seville,Valencia,Malaga"],
  ["SE", "Sweden", "Europe", "SEK", "Stockholm", "Stockholm,Gothenburg,Malmo"],
  ["CH", "Switzerland", "Europe", "CHF", "Zurich", "Zurich,Geneva,Basel,Lucerne,Interlaken"],
  ["UA", "Ukraine", "Europe", "UAH", "Kyiv", "Kyiv,Lviv,Odesa"],
  ["GB", "United Kingdom", "Europe", "GBP", "London", "London,Manchester,Birmingham,Edinburgh,Bristol"],
  ["VA", "Vatican City", "Europe", "EUR", "Vatican City", "Vatican City"],

  // Americas
  ["AG", "Antigua and Barbuda", "Americas", "XCD", "St. John's", "St. John's"],
  ["AR", "Argentina", "Americas", "ARS", "Buenos Aires", "Buenos Aires,Cordoba,Mendoza,Bariloche"],
  ["BS", "Bahamas", "Americas", "BSD", "Nassau", "Nassau,Freeport"],
  ["BB", "Barbados", "Americas", "BBD", "Bridgetown", "Bridgetown"],
  ["BZ", "Belize", "Americas", "BZD", "Belize City", "Belize City,San Pedro"],
  ["BO", "Bolivia", "Americas", "BOB", "La Paz", "La Paz,Santa Cruz,Sucre,Cochabamba"],
  ["BR", "Brazil", "Americas", "BRL", "Sao Paulo", "Sao Paulo,Rio de Janeiro,Curitiba,Salvador"],
  ["CA", "Canada", "Americas", "CAD", "Toronto", "Toronto,Vancouver,Montreal,Calgary,Ottawa"],
  ["CL", "Chile", "Americas", "CLP", "Santiago", "Santiago,Valparaiso,Vina del Mar"],
  ["CO", "Colombia", "Americas", "COP", "Bogota", "Bogota,Medellin,Cartagena,Cali"],
  ["CR", "Costa Rica", "Americas", "CRC", "San Jose", "San Jose,Tamarindo,La Fortuna"],
  ["CU", "Cuba", "Americas", "CUP", "Havana", "Havana,Varadero,Trinidad"],
  ["DM", "Dominica", "Americas", "XCD", "Roseau", "Roseau"],
  ["DO", "Dominican Republic", "Americas", "DOP", "Santo Domingo", "Santo Domingo,Punta Cana,Santiago"],
  ["EC", "Ecuador", "Americas", "USD", "Quito", "Quito,Guayaquil,Cuenca"],
  ["SV", "El Salvador", "Americas", "USD", "San Salvador", "San Salvador,Santa Ana"],
  ["GD", "Grenada", "Americas", "XCD", "St. George's", "St. George's"],
  ["GT", "Guatemala", "Americas", "GTQ", "Guatemala City", "Guatemala City,Antigua Guatemala"],
  ["GY", "Guyana", "Americas", "GYD", "Georgetown", "Georgetown"],
  ["HT", "Haiti", "Americas", "HTG", "Port-au-Prince", "Port-au-Prince"],
  ["HN", "Honduras", "Americas", "HNL", "Tegucigalpa", "Tegucigalpa,Roatan,San Pedro Sula"],
  ["JM", "Jamaica", "Americas", "JMD", "Kingston", "Kingston,Montego Bay,Ocho Rios"],
  ["MX", "Mexico", "Americas", "MXN", "Mexico City", "Mexico City,Cancun,Guadalajara,Monterrey,Tulum"],
  ["NI", "Nicaragua", "Americas", "NIO", "Managua", "Managua,Granada,Leon"],
  ["PA", "Panama", "Americas", "PAB", "Panama City", "Panama City,Boquete"],
  ["PY", "Paraguay", "Americas", "PYG", "Asuncion", "Asuncion,Ciudad del Este"],
  ["PE", "Peru", "Americas", "PEN", "Lima", "Lima,Cusco,Arequipa"],
  ["KN", "Saint Kitts and Nevis", "Americas", "XCD", "Basseterre", "Basseterre"],
  ["LC", "Saint Lucia", "Americas", "XCD", "Castries", "Castries,Soufriere"],
  ["VC", "Saint Vincent and the Grenadines", "Americas", "XCD", "Kingstown", "Kingstown"],
  ["SR", "Suriname", "Americas", "SRD", "Paramaribo", "Paramaribo"],
  ["TT", "Trinidad and Tobago", "Americas", "TTD", "Port of Spain", "Port of Spain,San Fernando"],
  ["US", "United States", "Americas", "USD", "New York", "New York,San Francisco,Chicago,Austin,Los Angeles,Miami"],
  ["UY", "Uruguay", "Americas", "UYU", "Montevideo", "Montevideo,Punta del Este"],
  ["VE", "Venezuela", "Americas", "USD", "Caracas", "Caracas,Maracaibo"],

  // Africa
  ["DZ", "Algeria", "Africa", "DZD", "Algiers", "Algiers,Oran,Constantine"],
  ["AO", "Angola", "Africa", "AOA", "Luanda", "Luanda,Benguela"],
  ["BJ", "Benin", "Africa", "XOF", "Cotonou", "Cotonou,Porto-Novo"],
  ["BW", "Botswana", "Africa", "BWP", "Gaborone", "Gaborone,Maun"],
  ["BF", "Burkina Faso", "Africa", "XOF", "Ouagadougou", "Ouagadougou"],
  ["BI", "Burundi", "Africa", "BIF", "Bujumbura", "Bujumbura"],
  ["CV", "Cabo Verde", "Africa", "CVE", "Praia", "Praia,Sal"],
  ["CM", "Cameroon", "Africa", "XAF", "Douala", "Douala,Yaounde"],
  ["CF", "Central African Republic", "Africa", "XAF", "Bangui", "Bangui"],
  ["TD", "Chad", "Africa", "XAF", "N'Djamena", "N'Djamena"],
  ["KM", "Comoros", "Africa", "KMF", "Moroni", "Moroni"],
  ["CD", "Congo (DRC)", "Africa", "CDF", "Kinshasa", "Kinshasa,Lubumbashi"],
  ["CG", "Congo (Republic)", "Africa", "XAF", "Brazzaville", "Brazzaville,Pointe-Noire"],
  ["CI", "Cote d'Ivoire", "Africa", "XOF", "Abidjan", "Abidjan,Yamoussoukro"],
  ["DJ", "Djibouti", "Africa", "DJF", "Djibouti City", "Djibouti City"],
  ["GQ", "Equatorial Guinea", "Africa", "XAF", "Malabo", "Malabo,Bata"],
  ["ER", "Eritrea", "Africa", "ERN", "Asmara", "Asmara"],
  ["SZ", "Eswatini", "Africa", "SZL", "Mbabane", "Mbabane,Manzini"],
  ["ET", "Ethiopia", "Africa", "ETB", "Addis Ababa", "Addis Ababa,Bahir Dar,Hawassa"],
  ["GA", "Gabon", "Africa", "XAF", "Libreville", "Libreville"],
  ["GM", "Gambia", "Africa", "GMD", "Banjul", "Banjul,Serrekunda"],
  ["GH", "Ghana", "Africa", "GHS", "Accra", "Accra,Kumasi,Tamale"],
  ["GN", "Guinea", "Africa", "GNF", "Conakry", "Conakry"],
  ["GW", "Guinea-Bissau", "Africa", "XOF", "Bissau", "Bissau"],
  ["KE", "Kenya", "Africa", "KES", "Nairobi", "Nairobi,Mombasa,Kisumu,Diani"],
  ["LS", "Lesotho", "Africa", "LSL", "Maseru", "Maseru"],
  ["LR", "Liberia", "Africa", "USD", "Monrovia", "Monrovia"],
  ["LY", "Libya", "Africa", "LYD", "Tripoli", "Tripoli,Benghazi"],
  ["MG", "Madagascar", "Africa", "MGA", "Antananarivo", "Antananarivo,Nosy Be"],
  ["MW", "Malawi", "Africa", "MWK", "Lilongwe", "Lilongwe,Blantyre"],
  ["ML", "Mali", "Africa", "XOF", "Bamako", "Bamako"],
  ["MR", "Mauritania", "Africa", "MRU", "Nouakchott", "Nouakchott"],
  ["MU", "Mauritius", "Africa", "MUR", "Port Louis", "Port Louis,Grand Baie,Flic en Flac"],
  ["MA", "Morocco", "Africa", "MAD", "Marrakech", "Marrakech,Casablanca,Rabat,Fes,Tangier"],
  ["MZ", "Mozambique", "Africa", "MZN", "Maputo", "Maputo,Beira"],
  ["NA", "Namibia", "Africa", "NAD", "Windhoek", "Windhoek,Swakopmund"],
  ["NE", "Niger", "Africa", "XOF", "Niamey", "Niamey"],
  ["NG", "Nigeria", "Africa", "NGN", "Lagos", "Lagos,Abuja,Port Harcourt,Ibadan"],
  ["RW", "Rwanda", "Africa", "RWF", "Kigali", "Kigali,Gisenyi"],
  ["ST", "Sao Tome and Principe", "Africa", "STN", "Sao Tome", "Sao Tome"],
  ["SN", "Senegal", "Africa", "XOF", "Dakar", "Dakar,Saint-Louis"],
  ["SC", "Seychelles", "Africa", "SCR", "Victoria", "Victoria,Mahe,Praslin"],
  ["SL", "Sierra Leone", "Africa", "SLE", "Freetown", "Freetown"],
  ["SO", "Somalia", "Africa", "USD", "Mogadishu", "Mogadishu,Hargeisa"],
  ["ZA", "South Africa", "Africa", "ZAR", "Cape Town", "Cape Town,Johannesburg,Durban,Pretoria"],
  ["SS", "South Sudan", "Africa", "SSP", "Juba", "Juba"],
  ["SD", "Sudan", "Africa", "SDG", "Khartoum", "Khartoum"],
  ["TZ", "Tanzania", "Africa", "TZS", "Dar es Salaam", "Dar es Salaam,Zanzibar,Arusha"],
  ["TG", "Togo", "Africa", "XOF", "Lome", "Lome"],
  ["TN", "Tunisia", "Africa", "TND", "Tunis", "Tunis,Sousse,Hammamet"],
  ["UG", "Uganda", "Africa", "UGX", "Kampala", "Kampala,Entebbe,Jinja"],
  ["ZM", "Zambia", "Africa", "ZMW", "Lusaka", "Lusaka,Livingstone"],
  ["ZW", "Zimbabwe", "Africa", "USD", "Harare", "Harare,Victoria Falls,Bulawayo"],

  // Oceania
  ["AU", "Australia", "Oceania", "AUD", "Sydney", "Sydney,Melbourne,Brisbane,Perth,Gold Coast"],
  ["FJ", "Fiji", "Oceania", "FJD", "Suva", "Suva,Nadi,Denarau"],
  ["KI", "Kiribati", "Oceania", "AUD", "Tarawa", "Tarawa"],
  ["MH", "Marshall Islands", "Oceania", "USD", "Majuro", "Majuro"],
  ["FM", "Micronesia", "Oceania", "USD", "Palikir", "Palikir,Pohnpei"],
  ["NR", "Nauru", "Oceania", "AUD", "Yaren", "Yaren"],
  ["NZ", "New Zealand", "Oceania", "NZD", "Auckland", "Auckland,Wellington,Queenstown,Christchurch"],
  ["PW", "Palau", "Oceania", "USD", "Ngerulmud", "Koror,Ngerulmud"],
  ["PG", "Papua New Guinea", "Oceania", "PGK", "Port Moresby", "Port Moresby,Lae"],
  ["WS", "Samoa", "Oceania", "WST", "Apia", "Apia"],
  ["SB", "Solomon Islands", "Oceania", "SBD", "Honiara", "Honiara"],
  ["TO", "Tonga", "Oceania", "TOP", "Nuku'alofa", "Nuku'alofa"],
  ["TV", "Tuvalu", "Oceania", "AUD", "Funafuti", "Funafuti"],
  ["VU", "Vanuatu", "Oceania", "VUV", "Port Vila", "Port Vila"],
];

function codeToFlag(iso) {
  if (!iso || iso.length !== 2) return "🌍";
  const A = 0x1f1e6;
  return String.fromCodePoint(
    A + (iso.toUpperCase().charCodeAt(0) - 65),
    A + (iso.toUpperCase().charCodeAt(1) - 65)
  );
}

const CURRENCY_SYMBOLS = {
  INR: "₹", USD: "$", EUR: "€", GBP: "£", AED: "AED ", SAR: "SAR ", QAR: "QAR ",
  KWD: "KWD ", BHD: "BHD ", OMR: "OMR ", SGD: "S$", AUD: "A$", CAD: "C$", NZD: "NZ$",
  HKD: "HK$", TWD: "NT$", JPY: "¥", CNY: "¥", KRW: "₩", THB: "฿", MYR: "RM ",
  IDR: "Rp ", VND: "₫", PHP: "₱", PKR: "Rs ", LKR: "Rs ", NPR: "Rs ", BDT: "৳",
  CHF: "CHF ", TRY: "₺", BRL: "R$", MXN: "MX$", ZAR: "R ", EGP: "E£", NGN: "₦",
  KES: "KSh ", GHS: "GH₵", RUB: "₽", PLN: "zł", SEK: "kr ", NOK: "kr ", DKK: "kr ",
};

function buildBudgets(currencyCode, symbol) {
  const highUnit = new Set(["IDR", "VND", "KRW", "CLP", "COP", "PYG", "UZS", "LAK", "KHR", "IRR", "IQD", "MMK", "GNF", "UGX", "TZS", "LBP", "MNT", "HUF", "ARS"]);
  const medUnit = new Set(["INR", "JPY", "THB", "PHP", "PKR", "LKR", "NPR", "BDT", "TWD", "NGN", "KES", "ISK", "RSD", "MKD", "ALL", "KZT", "AMD", "DZD", "JMD", "CRC", "HNL", "GTQ", "DOP", "MGA", "MWK", "RWF", "ETB"]);
  let steps = [15, 30, 60, 120];
  if (currencyCode === "INR") steps = [300, 500, 1000, 2000];
  else if (currencyCode === "JPY") steps = [1000, 2500, 5000, 10000];
  else if (currencyCode === "KRW") steps = [15000, 30000, 60000, 120000];
  else if (currencyCode === "IDR") steps = [50000, 100000, 200000, 500000];
  else if (currencyCode === "VND") steps = [100000, 250000, 500000, 1000000];
  else if (currencyCode === "THB") steps = [200, 500, 1000, 2000];
  else if (currencyCode === "PHP") steps = [250, 500, 1000, 2000];
  else if (highUnit.has(currencyCode)) steps = [10000, 25000, 50000, 100000];
  else if (medUnit.has(currencyCode)) steps = [500, 1000, 2500, 5000];
  else if (["AED", "SAR", "QAR"].includes(currencyCode)) steps = [40, 80, 150, 300];
  else if (["KWD", "BHD", "OMR"].includes(currencyCode)) steps = [5, 10, 20, 40];

  return {
    budgets: steps.map((v) => ({
      value: String(v),
      label: `Under ${symbol}${v.toLocaleString("en-US")}`,
    })),
    defaultBudget: String(steps[1]),
  };
}

// Specific real country app overrides (in addition to the 12 flagship countries in weekendCountries.js)
const COUNTRY_APPS_OVERRIDE = {
  QA: [
    { name: "Snoonu", type: "grocery", badge: "Instant Delivery", desc: "Qatar's fast super-app for food, groceries & essentials.", url: "https://snoonu.com/", color: "#dc2626" },
    { name: "Talabat Qatar", type: "grocery", badge: "Food & Mart", desc: "24/7 restaurant & Talabat Mart quick delivery.", url: "https://www.talabat.com/qatar", color: "#ea580c" },
    { name: "Rafeeq", type: "food", badge: "Local Favorite", desc: "Qatari food, cafes & everyday store delivery.", url: "https://www.gorafeeq.com/", color: "#7e22ce" },
    { name: "Careem Qatar", type: "food", badge: "Rides & Food", desc: "Convenient rides & food ordering across Doha.", url: "https://www.careem.com/", color: "#15803d" },
  ],
  KW: [
    { name: "Talabat Kuwait", type: "grocery", badge: "Food & Mart", desc: "Kuwait's leading food & instant grocery app.", url: "https://www.talabat.com/kuwait", color: "#ea580c" },
    { name: "Deliveroo KW", type: "food", badge: "Food Delivery", desc: "Popular cafes, desserts & local restaurants.", url: "https://deliveroo.com.kw/", color: "#0d9488" },
    { name: "Careem Kuwait", type: "food", badge: "Rides & Food", desc: "Easy rides & quick bites across Kuwait City.", url: "https://www.careem.com/", color: "#15803d" },
  ],
  OM: [
    { name: "Talabat Oman", type: "grocery", badge: "Food & Mart", desc: "Instant grocery & food delivery across Muscat & Salalah.", url: "https://www.talabat.com/oman", color: "#ea580c" },
    { name: "TM Done", type: "food", badge: "Local Delivery", desc: "Oman's local app for restaurants & shopping.", url: "https://tmdone.om/", color: "#0284c7" },
  ],
  BH: [
    { name: "Talabat Bahrain", type: "grocery", badge: "Food & Mart", desc: "Quick groceries, snacks & restaurants across Bahrain.", url: "https://www.talabat.com/bahrain", color: "#ea580c" },
    { name: "Jahez Bahrain", type: "food", badge: "Food Delivery", desc: "Popular food & coffee delivery across Manama.", url: "https://www.jahez.net/", color: "#dc2626" },
  ],
  ID: [
    { name: "Gojek (GoFood)", type: "food", badge: "Super-App", desc: "Indonesia's #1 app for food, rides & GoMart groceries.", url: "https://www.gojek.com/", color: "#15803d" },
    { name: "GrabMart ID", type: "grocery", badge: "Instant Mart", desc: "Quick snacks, drinks & groceries in Jakarta & Bali.", url: "https://www.grab.com/id/mart/", color: "#16a34a" },
    { name: "GrabFood ID", type: "food", badge: "Food Delivery", desc: "Warungs, cafes & local restaurants delivered fast.", url: "https://food.grab.com/id/en/", color: "#0f766e" },
    { name: "Klook Indonesia", type: "dining", badge: "Bali & Tours", desc: "Beach clubs, cafes, day tours & hangout deals.", url: "https://www.klook.com/en-US/country/1-indonesia/", color: "#ea580c" },
  ],
  VN: [
    { name: "GrabMart VN", type: "grocery", badge: "Instant Mart", desc: "Quick convenience items, fruits & drinks in Vietnam.", url: "https://www.grab.com/vn/mart/", color: "#16a34a" },
    { name: "GrabFood VN", type: "food", badge: "Food Delivery", desc: "Pho, banh mi, coffee & local restaurants fast.", url: "https://food.grab.com/vn/en/", color: "#15803d" },
    { name: "ShopeeFood VN", type: "food", badge: "Local Favorite", desc: "Huge variety of street food & bubble tea deals.", url: "https://shopeefood.vn/", color: "#ea580c" },
    { name: "Klook Vietnam", type: "dining", badge: "Experiences", desc: "Food walks, rooftop lounges & city passes.", url: "https://www.klook.com/en-US/country/3-vietnam/", color: "#f97316" },
  ],
  PH: [
    { name: "GrabMart PH", type: "grocery", badge: "Instant Mart", desc: "Groceries, snacks & essentials in Manila & Cebu.", url: "https://www.grab.com/ph/mart/", color: "#16a34a" },
    { name: "GrabFood PH", type: "food", badge: "Food Delivery", desc: "Fast food, cafes & Filipino favorites delivered.", url: "https://food.grab.com/ph/en/", color: "#15803d" },
    { name: "foodpanda PH", type: "food", badge: "Food & Mart", desc: "Restaurants & pandamart quick delivery.", url: "https://www.foodpanda.ph/", color: "#db2777" },
  ],
  KR: [
    { name: "Coupang Eats", type: "food", badge: "Fast Delivery", desc: "Popular South Korea food & cafe delivery app.", url: "https://www.coupangeats.com/", color: "#dc2626" },
    { name: "Baemin", type: "food", badge: "Local #1", desc: "Baedal Minjok — Korea's top food & B-Mart app.", url: "https://www.baemin.com/", color: "#0d9488" },
    { name: "Yogiyo", type: "food", badge: "Food Delivery", desc: "Local restaurants, fried chicken & snacks.", url: "https://www.yogiyo.co.kr/", color: "#e11d48" },
  ],
  LK: [
    { name: "PickMe", type: "grocery", badge: "Food & Market", desc: "Sri Lanka's super-app for rides, food & groceries.", url: "https://pickme.lk/", color: "#ca8a04" },
    { name: "Uber Eats LK", type: "food", badge: "Food Delivery", desc: "Cafes, rice & curry & quick snacks in Colombo.", url: "https://www.ubereats.com/lk", color: "#15803d" },
  ],
  NP: [
    { name: "Pathao Nepal", type: "food", badge: "Food & Rides", desc: "Fast food delivery & rides around Kathmandu.", url: "https://pathao.com/np/", color: "#dc2626" },
    { name: "Foodmandu", type: "food", badge: "Local Favorite", desc: "Nepal's pioneer restaurant & cafe delivery app.", url: "https://foodmandu.com/", color: "#ca8a04" },
  ],
  PK: [
    { name: "foodpanda PK", type: "grocery", badge: "Food & Mart", desc: "Food delivery & pandamart instant groceries.", url: "https://www.foodpanda.pk/", color: "#db2777" },
    { name: "Krave Mart", type: "grocery", badge: "Instant Grocery", desc: "Fast snack & grocery delivery in major cities.", url: "https://www.kravemart.com/", color: "#ea580c" },
    { name: "Careem PK", type: "food", badge: "Rides & Food", desc: "Easy city rides & local food delivery.", url: "https://www.careem.com/", color: "#15803d" },
  ],
  BD: [
    { name: "foodpanda BD", type: "grocery", badge: "Food & Mart", desc: "Fast restaurant & pandamart grocery delivery.", url: "https://www.foodpanda.com.bd/", color: "#db2777" },
    { name: "Chaldal", type: "grocery", badge: "Online Grocery", desc: "Bangladesh's trusted quick grocery service.", url: "https://chaldal.com/", color: "#16a34a" },
    { name: "Pathao BD", type: "food", badge: "Food & Rides", desc: "City rides & food delivery across Dhaka & beyond.", url: "https://pathao.com/", color: "#dc2626" },
  ],
  NZ: [
    { name: "Uber Eats NZ", type: "food", badge: "Food Delivery", desc: "Cafes, takeaway & local eats in NZ cities.", url: "https://www.ubereats.com/nz", color: "#15803d" },
    { name: "DoorDash NZ", type: "food", badge: "Food & Mart", desc: "Fast restaurant & convenience delivery.", url: "https://www.doordash.com/en-NZ", color: "#dc2626" },
    { name: "Woolworths NZ", type: "grocery", badge: "Supermarket", desc: "Fresh groceries & quick delivery across NZ.", url: "https://www.woolworths.co.nz/", color: "#16a34a" },
  ],
  TR: [
    { name: "Getir", type: "grocery", badge: "10-Min Grocery", desc: "Turkey's iconic ultra-fast grocery & snack app.", url: "https://getir.com/", color: "#5b21b6" },
    { name: "Yemeksepeti", type: "food", badge: "Local #1", desc: "Turkey's top restaurant & market delivery app.", url: "https://www.yemeksepeti.com/", color: "#e11d48" },
  ],
  BR: [
    { name: "iFood", type: "grocery", badge: "Food & Market", desc: "Brazil's #1 app for food, cafes & instant groceries.", url: "https://www.ifood.com.br/", color: "#dc2626" },
    { name: "Rappi BR", type: "grocery", badge: "Instant Delivery", desc: "Groceries, snacks, pharmacy & restaurants fast.", url: "https://www.rappi.com.br/", color: "#ea580c" },
    { name: "Uber Eats BR", type: "food", badge: "Dining & Delivery", desc: "Local eateries & weekend favorites.", url: "https://www.ubereats.com/", color: "#15803d" },
  ],
  MX: [
    { name: "Rappi MX", type: "grocery", badge: "Instant Delivery", desc: "Quick groceries, snacks & restaurants across Mexico.", url: "https://www.rappi.com.mx/", color: "#ea580c" },
    { name: "Uber Eats MX", type: "food", badge: "Food Delivery", desc: "Tacos, cafes & local spots delivered fast.", url: "https://www.ubereats.com/mx", color: "#15803d" },
    { name: "DiDi Food MX", type: "food", badge: "Local Favorite", desc: "Budget-friendly food delivery in Mexican cities.", url: "https://www.didi-food.com/es-MX/", color: "#f97316" },
  ],
  ZA: [
    { name: "Checkers Sixty60", type: "grocery", badge: "60-Min Grocery", desc: "South Africa's popular rapid grocery delivery app.", url: "https://www.sixty60.co.za/", color: "#0284c7" },
    { name: "Uber Eats ZA", type: "food", badge: "Food Delivery", desc: "Cafes, grills & local food across SA cities.", url: "https://www.ubereats.com/za", color: "#15803d" },
    { name: "Mr D", type: "food", badge: "Local Favorite", desc: "Food, drinks & grocery delivery across South Africa.", url: "https://www.mrd.com/", color: "#e11d48" },
  ],
  KE: [
    { name: "Glovo KE", type: "grocery", badge: "Food & Mart", desc: "Fast food, groceries & pharmacy runs in Nairobi.", url: "https://glovoapp.com/", color: "#ca8a04" },
    { name: "Bolt Food KE", type: "food", badge: "Food Delivery", desc: "Quick local restaurants & cafe delivery.", url: "https://food.bolt.eu/", color: "#16a34a" },
    { name: "Uber Eats KE", type: "food", badge: "Food Delivery", desc: "Popular cafes & takeaways across Nairobi.", url: "https://www.ubereats.com/ke", color: "#15803d" },
  ],
  NG: [
    { name: "Glovo NG", type: "grocery", badge: "Food & Mart", desc: "Instant snacks, groceries & meals in Lagos & Abuja.", url: "https://glovoapp.com/", color: "#ca8a04" },
    { name: "Chowdeck", type: "food", badge: "Fast Delivery", desc: "Popular Nigerian food & essentials delivery app.", url: "https://chowdeck.com/", color: "#15803d" },
  ],
  EG: [
    { name: "Talabat Egypt", type: "grocery", badge: "Food & Mart", desc: "Quick grocery & restaurant delivery across Egypt.", url: "https://www.talabat.com/egypt", color: "#ea580c" },
    { name: "Breadfast", type: "grocery", badge: "Instant Grocery", desc: "Fresh bakery, coffee & daily groceries delivered fast.", url: "https://www.breadfast.com/", color: "#7e22ce" },
    { name: "InstaShop EG", type: "grocery", badge: "Supermarket", desc: "Local supermarkets & pharmacies in minutes.", url: "https://instashop.com/", color: "#16a34a" },
  ],
};

function getRegionalFallbackApps(region, countryName, cityName) {
  const qCity = encodeURIComponent(`${countryName} ${cityName} cafes food`);
  const mapsFoodUrl = `https://www.google.com/maps/search/?api=1&query=${qCity}`;
  const mapsGroceryUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`supermarket grocery near ${cityName} ${countryName}`)}`;
  const tripAdvisorUrl = `https://www.tripadvisor.com/Search?q=${encodeURIComponent(`${cityName} ${countryName} restaurants`)}`;

  const baseDiscovery = [
    { name: "Google Maps Eats", type: "dining", badge: "Local Cafes", desc: `Find top-rated cafes, street food & hangout spots in ${cityName}.`, url: mapsFoodUrl, color: "#0284c7" },
    { name: "Nearby Markets", type: "grocery", badge: "Quick Grocery", desc: `Locate open convenience stores & supermarkets near you in ${countryName}.`, url: mapsGroceryUrl, color: "#16a34a" },
    { name: "Tripadvisor Dining", type: "dining", badge: "Top Rated", desc: `Check traveler reviews, local dishes & nightlife in ${countryName}.`, url: tripAdvisorUrl, color: "#059669" },
  ];

  if (region === "Europe") {
    return [
      { name: "Wolt", type: "grocery", badge: "Food & Market", desc: "Popular across Europe for fast food, cafes & groceries.", url: "https://wolt.com/", color: "#0284c7" },
      { name: "Glovo", type: "grocery", badge: "Food & Anything", desc: "Groceries, local cafes & convenience across Europe.", url: "https://glovoapp.com/", color: "#ca8a04" },
      { name: "Uber Eats", type: "food", badge: "Food Delivery", desc: "Check local restaurant delivery availability in your city.", url: "https://www.ubereats.com/", color: "#15803d" },
      { name: "TheFork", type: "dining", badge: "Dining Deals", desc: "Reserve restaurants & find local dining offers.", url: "https://www.thefork.com/", color: "#0f766e" },
      ...baseDiscovery.slice(0, 2),
    ];
  }
  if (region === "Middle East") {
    return [
      { name: "Talabat", type: "grocery", badge: "Food & Mart", desc: "Leading food & quick grocery delivery across the Middle East.", url: "https://www.talabat.com/", color: "#ea580c" },
      { name: "Careem", type: "food", badge: "Rides & Food", desc: "Super-app for rides, cafes & everyday needs where available.", url: "https://www.careem.com/", color: "#15803d" },
      ...baseDiscovery,
    ];
  }
  if (region === "Americas") {
    return [
      { name: "Uber Eats", type: "food", badge: "Food Delivery", desc: "Widely available across North, Central & South America.", url: "https://www.ubereats.com/", color: "#15803d" },
      { name: "Rappi", type: "grocery", badge: "Instant Delivery", desc: "Fast groceries & restaurants across Latin America.", url: "https://www.rappi.com/", color: "#ea580c" },
      { name: "DoorDash", type: "food", badge: "Food & Mart", desc: "Check restaurant & DashMart coverage in your city.", url: "https://www.doordash.com/", color: "#dc2626" },
      ...baseDiscovery,
    ];
  }
  if (region === "Africa") {
    return [
      { name: "Glovo", type: "grocery", badge: "Food & Mart", desc: "Groceries, pharmacies & local eateries across key African cities.", url: "https://glovoapp.com/", color: "#ca8a04" },
      { name: "Bolt Food", type: "food", badge: "Food Delivery", desc: "Check fast food delivery availability in your city.", url: "https://food.bolt.eu/", color: "#16a34a" },
      ...baseDiscovery,
    ];
  }
  if (region === "Asia") {
    return [
      { name: "GrabFood & Mart", type: "grocery", badge: "Super-App", desc: "Food, groceries & rides across Southeast Asia.", url: "https://www.grab.com/", color: "#16a34a" },
      { name: "foodpanda", type: "food", badge: "Food & Mart", desc: "Food & instant pandamart delivery in supported Asian cities.", url: "https://www.foodpanda.com/", color: "#db2777" },
      ...baseDiscovery,
    ];
  }
  return [
    { name: "Uber Eats", type: "food", badge: "Food Delivery", desc: "Check local food & cafe delivery in your area.", url: "https://www.ubereats.com/", color: "#15803d" },
    ...baseDiscovery,
  ];
}

const FLAGSHIP_BY_CODE = new Map(WEEKEND_COUNTRIES.map((c) => [c.code, c]));

export const ALL_WORLD_COUNTRIES = RAW_WORLD_COUNTRIES.map(
  ([code, name, region, currencyCode, defaultCity, citiesCsv]) => {
    const flagship = FLAGSHIP_BY_CODE.get(code);
    if (flagship) {
      return {
        ...flagship,
        name,
        region,
        currencyCode,
        flag: codeToFlag(code),
      };
    }

    const currency = CURRENCY_SYMBOLS[currencyCode] || `${currencyCode} `;
    const { budgets, defaultBudget } = buildBudgets(currencyCode, currency);
    const overrideApps = COUNTRY_APPS_OVERRIDE[code];
    return {
      code,
      name,
      flag: codeToFlag(code),
      region,
      currencyCode,
      currency,
      defaultCity,
      cities: citiesCsv.split(",").map((s) => s.trim()).filter(Boolean),
      budgets,
      defaultBudget,
      apps: overrideApps || getRegionalFallbackApps(region, name, defaultCity),
    };
  }
).sort((a, b) => a.name.localeCompare(b.name));

export const POPULAR_COUNTRY_CODES = [
  "IN", "AE", "US", "GB", "SG", "TH", "ID", "JP", "AU", "CA", "QA", "SA", "MY", "KR",
];

const COUNTRY_RIDES_MAP = {
  IN: [
    { name: "Rapido", badge: "Bike, Auto & Cab", desc: "Fastest budget bike taxis, autos & cabs for quick hangout hops.", url: "https://www.rapido.bike/", color: "#facc15", text: "#14151c" },
    { name: "Uber", badge: "Cabs & Autos", desc: "Reliable AC cabs, Premier rides, autos & Moto bikes.", url: "https://www.uber.com/in/en/", color: "#111827", text: "#ffffff" },
    { name: "Ola", badge: "Cabs & Auto", desc: "Local cabs, Mini/Sedan rides & autos across Indian cities.", url: "https://www.olacabs.com/", color: "#16a34a", text: "#ffffff" },
    { name: "Namma Yatri", badge: "Zero-Commission", desc: "Direct-to-driver autos & cabs (supported Indian cities).", url: "https://nammayatri.in/", color: "#ea580c", text: "#ffffff" },
  ],
  AE: [
    { name: "Careem", badge: "Hala Taxi & Rides", desc: "Dubai & UAE's favorite taxi & ride-hailing super-app.", url: "https://www.careem.com/", color: "#16a34a", text: "#ffffff" },
    { name: "Uber UAE", badge: "Cabs & Comfort", desc: "City cabs & luxury rides across Dubai & Abu Dhabi.", url: "https://www.uber.com/ae/en/", color: "#111827", text: "#ffffff" },
    { name: "Bolt", badge: "City Rides", desc: "Affordable ride-hailing where available in UAE.", url: "https://bolt.eu/", color: "#10b981", text: "#14151c" },
  ],
  US: [
    { name: "Uber", badge: "Rides & XL", desc: "Fast rides across US cities, campuses & suburbs.", url: "https://www.uber.com/us/en/", color: "#111827", text: "#ffffff" },
    { name: "Lyft", badge: "Local Rides", desc: "Affordable city rides & group SUVs across the US.", url: "https://www.lyft.com/", color: "#db2777", text: "#ffffff" },
  ],
  CA: [
    { name: "Uber Canada", badge: "City Rides", desc: "Quick rides across Toronto, Vancouver, Montreal & more.", url: "https://www.uber.com/ca/en/", color: "#111827", text: "#ffffff" },
    { name: "Lyft", badge: "Rides", desc: "Easy rides & airport transfers across major cities.", url: "https://www.lyft.com/", color: "#db2777", text: "#ffffff" },
  ],
  GB: [
    { name: "Uber UK", badge: "Cabs & Comfort", desc: "Reliable rides across London & major UK cities.", url: "https://www.uber.com/gb/en/", color: "#111827", text: "#ffffff" },
    { name: "Bolt UK", badge: "Budget Rides", desc: "Competitive fares across London & UK hubs.", url: "https://bolt.eu/en-gb/", color: "#10b981", text: "#14151c" },
    { name: "FREE NOW", badge: "Black Cabs", desc: "Book licensed taxis & PHV rides in UK cities.", url: "https://www.free-now.com/", color: "#dc2626", text: "#ffffff" },
  ],
  SG: [
    { name: "Grab", badge: "Cars & Taxis", desc: "Singapore's #1 app for rides, taxis & carpooling.", url: "https://www.grab.com/sg/transport/", color: "#16a34a", text: "#ffffff" },
    { name: "Gojek SG", badge: "City Rides", desc: "Fast private-hire cars across Singapore.", url: "https://www.gojek.com/sg/", color: "#15803d", text: "#ffffff" },
  ],
  TH: [
    { name: "Grab TH", badge: "Cars & Bikes", desc: "Cabs, GrabBike & airport transfers across Thailand.", url: "https://www.grab.com/th/en/transport/", color: "#16a34a", text: "#ffffff" },
    { name: "Bolt TH", badge: "Budget Rides", desc: "Often cheaper taxis & bikes in Bangkok & Chiang Mai.", url: "https://bolt.eu/en-th/", color: "#10b981", text: "#14151c" },
    { name: "inDrive", badge: "Offer Fare", desc: "Set your own fair ride price in Thai tourist hubs.", url: "https://indrive.com/", color: "#84cc16", text: "#14151c" },
  ],
  MY: [
    { name: "Grab MY", badge: "Cars & Rides", desc: "Malaysia's top app for quick city & mall rides.", url: "https://www.grab.com/my/transport/", color: "#16a34a", text: "#ffffff" },
    { name: "Bolt MY", badge: "City Rides", desc: "Affordable rides in Kuala Lumpur & growing hubs.", url: "https://bolt.eu/", color: "#10b981", text: "#14151c" },
    { name: "inDrive", badge: "Offer Fare", desc: "Flexible local rides across Malaysian cities.", url: "https://indrive.com/", color: "#84cc16", text: "#14151c" },
  ],
  ID: [
    { name: "Gojek", badge: "GoRide & GoCar", desc: "Indonesia's #1 bike & car rides for Bali & Jakarta.", url: "https://www.gojek.com/", color: "#16a34a", text: "#ffffff" },
    { name: "Grab ID", badge: "Bikes & Cars", desc: "Reliable local rides across cities & tourist areas.", url: "https://www.grab.com/id/en/transport/", color: "#15803d", text: "#ffffff" },
  ],
  VN: [
    { name: "Grab VN", badge: "Bikes & Cars", desc: "Easiest bike & car rides in Ho Chi Minh, Hanoi & Da Nang.", url: "https://www.grab.com/vn/en/transport/", color: "#16a34a", text: "#ffffff" },
    { name: "inDrive", badge: "Offer Fare", desc: "Negotiable rides in major Vietnamese cities.", url: "https://indrive.com/", color: "#84cc16", text: "#14151c" },
  ],
  PH: [
    { name: "Grab PH", badge: "Cars & Rides", desc: "Manila & Cebu's most trusted ride-hailing app.", url: "https://www.grab.com/ph/transport/", color: "#16a34a", text: "#ffffff" },
    { name: "inDrive", badge: "Offer Fare", desc: "Flexible local ride pricing where available.", url: "https://indrive.com/", color: "#84cc16", text: "#14151c" },
  ],
  AU: [
    { name: "Uber AU", badge: "City Rides", desc: "Reliable rides across Sydney, Melbourne & Brisbane.", url: "https://www.uber.com/au/en/", color: "#111827", text: "#ffffff" },
    { name: "DiDi AU", badge: "Budget Rides", desc: "Affordable rides & frequent discount promos.", url: "https://web.didiglobal.com/au/", color: "#ea580c", text: "#ffffff" },
  ],
  NZ: [
    { name: "Uber NZ", badge: "City Rides", desc: "Easy rides in Auckland, Wellington & Queenstown.", url: "https://www.uber.com/nz/en/", color: "#111827", text: "#ffffff" },
    { name: "DiDi NZ", badge: "Budget Rides", desc: "Low-cost rides across major NZ cities.", url: "https://web.didiglobal.com/nz/", color: "#ea580c", text: "#ffffff" },
  ],
  SA: [
    { name: "Careem KSA", badge: "Rides & Taxis", desc: "Leading ride-hailing across Riyadh, Jeddah & Dammam.", url: "https://www.careem.com/", color: "#16a34a", text: "#ffffff" },
    { name: "Uber KSA", badge: "Cabs & Comfort", desc: "Fast reliable rides across Saudi cities.", url: "https://www.uber.com/sa/en/", color: "#111827", text: "#ffffff" },
  ],
  LK: [
    { name: "PickMe", badge: "Tuk, Car & Bike", desc: "Sri Lanka's #1 app for tuk-tuks, cars & bike rides.", url: "https://pickme.lk/", color: "#ca8a04", text: "#14151c" },
    { name: "Uber LK", badge: "Tuk & Rides", desc: "Fast tuk-tuks & cabs around Colombo & Kandy.", url: "https://www.uber.com/lk/en/", color: "#111827", text: "#ffffff" },
  ],
  NP: [
    { name: "Pathao Nepal", badge: "Bike & Car", desc: "Fast bike & cab rides around Kathmandu & Pokhara.", url: "https://pathao.com/np/", color: "#dc2626", text: "#ffffff" },
    { name: "inDrive", badge: "Offer Fare", desc: "Popular budget ride app across Nepal.", url: "https://indrive.com/", color: "#84cc16", text: "#14151c" },
  ],
  BD: [
    { name: "Pathao", badge: "Bike & Car", desc: "Bangladesh's top bike & car ride app.", url: "https://pathao.com/", color: "#dc2626", text: "#ffffff" },
    { name: "Uber BD", badge: "Cars & CNG", desc: "Reliable rides across Dhaka & Chattogram.", url: "https://www.uber.com/bd/en/", color: "#111827", text: "#ffffff" },
  ],
  PK: [
    { name: "inDrive", badge: "Offer Fare", desc: "Popular budget rides across Pakistani cities.", url: "https://indrive.com/", color: "#84cc16", text: "#14151c" },
    { name: "Careem PK", badge: "Cars & Bikes", desc: "Safe rides across Karachi, Lahore & Islamabad.", url: "https://www.careem.com/", color: "#16a34a", text: "#ffffff" },
  ],
  JP: [
    { name: "GO Taxi", badge: "Japan #1 Taxi", desc: "Japan's leading official taxi-booking app.", url: "https://go.mo-t.com/", color: "#0284c7", text: "#ffffff" },
    { name: "Uber JP", badge: "Taxi & Black", desc: "Simple English taxi & ride booking in Japan.", url: "https://www.uber.com/jp/en/", color: "#111827", text: "#ffffff" },
  ],
  KR: [
    { name: "Kakao T", badge: "Korea #1 Taxi", desc: "South Korea's go-to taxi & transit app.", url: "https://www.kakaomobility.com/", color: "#facc15", text: "#14151c" },
    { name: "Uber KR", badge: "UT / Uber Taxi", desc: "Easy English taxi hailing across Seoul & Busan.", url: "https://www.uber.com/kr/en/", color: "#111827", text: "#ffffff" },
  ],
};

export function getRideAppsForCountry(country, placeName = "") {
  const target = placeName || country?.defaultCity || "";
  const directionsCard = {
    name: "Google Maps Route",
    badge: "Auto / Bus / Bike",
    desc: `Check live routes, public buses & local rides in ${target}.`,
    url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`auto stand bus stand taxi near ${target}, ${country?.name || ""}`)}`,
    color: "#0284c7",
    text: "#ffffff",
  };

  if (country && COUNTRY_RIDES_MAP[country.code]) {
    return [...COUNTRY_RIDES_MAP[country.code], directionsCard];
  }

  const region = country?.region || "";
  if (region === "Middle East") {
    return [
      { name: "Careem", badge: "Rides & Taxi", desc: "Widely available across Middle East cities.", url: "https://www.careem.com/", color: "#16a34a", text: "#ffffff" },
      { name: "Uber", badge: "City Rides", desc: "Check Uber ride coverage in your city.", url: "https://www.uber.com/", color: "#111827", text: "#ffffff" },
      directionsCard,
    ];
  }
  if (region === "Europe") {
    return [
      { name: "Uber", badge: "City Rides", desc: "Rides & local taxis across European cities.", url: "https://www.uber.com/", color: "#111827", text: "#ffffff" },
      { name: "Bolt", badge: "Budget Rides", desc: "Fast affordable rides across Europe.", url: "https://bolt.eu/", color: "#10b981", text: "#14151c" },
      { name: "FREE NOW", badge: "Local Taxis", desc: "Licensed taxis in major European cities.", url: "https://www.free-now.com/", color: "#dc2626", text: "#ffffff" },
      directionsCard,
    ];
  }
  if (region === "Americas") {
    return [
      { name: "Uber", badge: "City Rides", desc: "Widely available across North & South America.", url: "https://www.uber.com/", color: "#111827", text: "#ffffff" },
      { name: "inDrive", badge: "Offer Fare", desc: "Popular budget ride app across Latin America.", url: "https://indrive.com/", color: "#84cc16", text: "#14151c" },
      directionsCard,
    ];
  }
  if (region === "Africa") {
    return [
      { name: "Bolt", badge: "City Rides", desc: "Popular rides across major African cities.", url: "https://bolt.eu/", color: "#10b981", text: "#14151c" },
      { name: "Uber", badge: "City Rides", desc: "Check Uber availability in your city.", url: "https://www.uber.com/", color: "#111827", text: "#ffffff" },
      { name: "inDrive", badge: "Offer Fare", desc: "Flexible local fares where supported.", url: "https://indrive.com/", color: "#84cc16", text: "#14151c" },
      directionsCard,
    ];
  }

  return [
    { name: "Uber", badge: "Global Rides", desc: "Check Uber ride coverage in your area.", url: "https://www.uber.com/", color: "#111827", text: "#ffffff" },
    { name: "inDrive", badge: "Offer Fare", desc: "Check local ride coverage in your city.", url: "https://indrive.com/", color: "#84cc16", text: "#14151c" },
    directionsCard,
  ];
}
