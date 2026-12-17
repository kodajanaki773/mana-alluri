export type WeatherLanguage = "te" | "en" | "hi";

export interface WeatherCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  queryLabel: string;
  queryPlaceholder: string;
  search: string;
  locate: string;
  locating: string;
  searching: string;
  searchResults: string;
  noLocations: string;
  searchHint: string;
  locationError: string;
  permissionDenied: string;
  locationUnavailable: string;
  locationTimeout: string;
  serviceError: string;
  currentLocation: string;
  currentTitle: string;
  forecastTitle: string;
  temperature: string;
  humidity: string;
  wind: string;
  conditions: string;
  rain: string;
  precipitation: string;
  maxMin: string;
  precipitationChance: string;
  source: string;
  sourceNote: string;
  sourceLink: string;
  termsLink: string;
  lastUpdated: string;
  notLoaded: string;
  privacyNote: string;
  noForecast: string;
  missingValue: string;
  unknownCondition: string;
}

export const weatherCopy: Record<WeatherLanguage, WeatherCopy> = {
  te: {
    title: "వాతావరణం",
    subtitle: "ప్రాంతాన్ని వెతికి లేదా మీ అనుమతితో ప్రస్తుత స్థానం ఉపయోగించి తాజా వాతావరణం, వర్షం మరియు 7 రోజుల అంచనాను చూడండి.",
    independentNotice: "ఇది స్వతంత్ర ప్రజా సహాయ వేదిక; ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    queryLabel: "జిల్లా, మండలం లేదా గ్రామం",
    queryPlaceholder: "స్థలం పేరు టైప్ చేయండి",
    search: "స్థలాన్ని వెతకండి",
    locate: "నా ప్రస్తుత స్థానం",
    locating: "స్థానాన్ని పొందుతోంది…",
    searching: "స్థలాలను వెతుకుతోంది…",
    searchResults: "స్థల ఫలితాలు",
    noLocations: "ఈ శోధనకు Open-Meteoలో అల్లూరి సీతారామరాజు జిల్లాగా గుర్తించిన స్థలాలు కనుగొనబడలేదు.",
    searchHint: "కనీసం 2 అక్షరాలు నమోదు చేయండి. Open-Meteo గుర్తించిన అల్లూరి సీతారామరాజు జిల్లా స్థలాలే చూపబడతాయి; కవరేజ్ పూర్తి కాకపోవచ్చు.",
    locationError: "స్థానాన్ని పొందలేకపోయాము. మళ్లీ ప్రయత్నించండి లేదా స్థలం పేరుతో వెతకండి.",
    permissionDenied: "స్థాన అనుమతి నిరాకరించబడింది. స్థలం పేరుతో వెతకండి లేదా బ్రౌజర్ అనుమతిని మార్చండి.",
    locationUnavailable: "మీ బ్రౌజర్ ప్రస్తుత స్థానాన్ని అందించలేదు. స్థలం పేరుతో వెతకండి.",
    locationTimeout: "స్థానం పొందడానికి ఎక్కువ సమయం పట్టింది. మళ్లీ ప్రయత్నించండి.",
    serviceError: "Open-Meteo వాతావరణ సమాచారం ప్రస్తుతం అందుబాటులో లేదు. కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.",
    currentLocation: "మీ ప్రస్తుత స్థానం",
    currentTitle: "ప్రస్తుత వాతావరణం",
    forecastTitle: "7 రోజుల అంచనా",
    temperature: "ఉష్ణోగ్రత",
    humidity: "తేమ",
    wind: "గాలి వేగం",
    conditions: "వాతావరణ పరిస్థితి",
    rain: "ప్రస్తుత వర్షం",
    precipitation: "మొత్తం వర్షపాతం",
    maxMin: "గరిష్ఠ / కనిష్ఠ",
    precipitationChance: "వర్షం పడే అవకాశం",
    source: "వాతావరణ డేటా మూలం",
    sourceNote: "Open-Meteo మోడల్ డేటా (CC BY 4.0). ఇది IMD ప్రత్యక్ష ఫీడ్ కాదు; ఖచ్చితత్వం హామీ కాదు.",
    sourceLink: "Open-Meteo మూలాన్ని చూడండి",
    termsLink: "వినియోగ నిబంధనలు",
    lastUpdated: "చివరిగా నవీకరించిన సమయం",
    notLoaded: "ఇంకా వాతావరణ సమాచారం పొందలేదు",
    privacyNote: "శోధించిన స్థలం లేదా మీరు అనుమతించిన స్థాన కోఆర్డినేట్లు Open-Meteoకు పంపబడతాయి. మీ అనుమతి లేకుండా ప్రస్తుత స్థానం ఉపయోగించబడదు.",
    noForecast: "అంచనాను చూడటానికి స్థలాన్ని వెతికి ఎంచుకోండి లేదా ప్రస్తుత స్థానాన్ని ఉపయోగించండి.",
    missingValue: "సమాచారం లేదు",
    unknownCondition: "తెలియని పరిస్థితి",
  },
  en: {
    title: "Weather",
    subtitle: "Search for a place or, with your permission, use your current location to view current conditions, rain information and a 7-day forecast.",
    independentNotice: "This is an independent public-help platform, not a government website.",
    queryLabel: "District, mandal or village",
    queryPlaceholder: "Type a place name",
    search: "Search places",
    locate: "Use my current location",
    locating: "Getting your location…",
    searching: "Searching for places…",
    searchResults: "Location results",
    noLocations: "No locations identified by Open-Meteo as being in Alluri Sitharama Raju district matched this search.",
    searchHint: "Enter at least 2 characters. Results are restricted to locations Open-Meteo identifies as Alluri Sitharama Raju district; coverage may be incomplete.",
    locationError: "Could not get your location. Try again or search by place name.",
    permissionDenied: "Location permission was denied. Search by place name or change your browser permission.",
    locationUnavailable: "Your browser could not determine your current location. Search by place name.",
    locationTimeout: "Getting your location took too long. Please try again.",
    serviceError: "Open-Meteo weather data is temporarily unavailable. Please try again shortly.",
    currentLocation: "Your current location",
    currentTitle: "Current weather",
    forecastTitle: "7-day forecast",
    temperature: "Temperature",
    humidity: "Humidity",
    wind: "Wind speed",
    conditions: "Conditions",
    rain: "Current rain",
    precipitation: "Precipitation",
    maxMin: "High / low",
    precipitationChance: "Precipitation chance",
    source: "Weather data provider",
    sourceNote: "Open-Meteo model data (CC BY 4.0). This is not an IMD live feed; accuracy is not guaranteed.",
    sourceLink: "Open-Meteo source",
    termsLink: "Terms of use",
    lastUpdated: "Last updated",
    notLoaded: "No weather data has been fetched yet",
    privacyNote: "The searched place or location coordinates you authorize are sent to Open-Meteo. Your current location is not used without your permission.",
    noForecast: "Search for and select a place, or use your current location, to view a forecast.",
    missingValue: "Not available",
    unknownCondition: "Unknown conditions",
  },
  hi: {
    title: "मौसम",
    subtitle: "स्थान खोजें या आपकी अनुमति से वर्तमान स्थान का उपयोग करके मौजूदा मौसम, वर्षा की जानकारी और 7-दिन का पूर्वानुमान देखें।",
    independentNotice: "यह एक स्वतंत्र सार्वजनिक सहायता मंच है, सरकारी वेबसाइट नहीं।",
    queryLabel: "जिला, मंडल या गाँव",
    queryPlaceholder: "स्थान का नाम लिखें",
    search: "स्थान खोजें",
    locate: "मेरा वर्तमान स्थान",
    locating: "स्थान प्राप्त हो रहा है…",
    searching: "स्थान खोजे जा रहे हैं…",
    searchResults: "स्थान परिणाम",
    noLocations: "इस खोज से Open-Meteo द्वारा अल्लूरी सीताराम राजू जिले में पहचाना गया कोई स्थान नहीं मिला।",
    searchHint: "कम से कम 2 अक्षर लिखें। परिणाम Open-Meteo द्वारा अल्लूरी सीताराम राजू जिले में पहचाने गए स्थानों तक सीमित हैं; कवरेज अधूरा हो सकता है।",
    locationError: "स्थान प्राप्त नहीं हो सका। फिर कोशिश करें या स्थान का नाम खोजें।",
    permissionDenied: "स्थान अनुमति अस्वीकार की गई। नाम खोजें या ब्राउज़र अनुमति बदलें।",
    locationUnavailable: "आपका ब्राउज़र वर्तमान स्थान नहीं बता सका। स्थान का नाम खोजें।",
    locationTimeout: "स्थान प्राप्त करने में अधिक समय लगा। फिर कोशिश करें।",
    serviceError: "Open-Meteo मौसम डेटा अभी उपलब्ध नहीं है। थोड़ी देर बाद फिर कोशिश करें।",
    currentLocation: "आपका वर्तमान स्थान",
    currentTitle: "वर्तमान मौसम",
    forecastTitle: "7-दिन का पूर्वानुमान",
    temperature: "तापमान",
    humidity: "आर्द्रता",
    wind: "हवा की गति",
    conditions: "मौसम की स्थिति",
    rain: "वर्तमान वर्षा",
    precipitation: "वर्षा",
    maxMin: "अधिकतम / न्यूनतम",
    precipitationChance: "वर्षा की संभावना",
    source: "मौसम डेटा स्रोत",
    sourceNote: "Open-Meteo मॉडल डेटा (CC BY 4.0)। यह IMD लाइव फ़ीड नहीं है; सटीकता की गारंटी नहीं है।",
    sourceLink: "Open-Meteo स्रोत",
    termsLink: "उपयोग की शर्तें",
    lastUpdated: "अंतिम अपडेट",
    notLoaded: "अभी तक मौसम डेटा प्राप्त नहीं हुआ",
    privacyNote: "खोजा गया स्थान या आपकी अनुमति से प्राप्त स्थान निर्देशांक Open-Meteo को भेजे जाते हैं। आपकी अनुमति के बिना वर्तमान स्थान का उपयोग नहीं होता।",
    noForecast: "पूर्वानुमान देखने के लिए स्थान खोजकर चुनें या वर्तमान स्थान का उपयोग करें।",
    missingValue: "उपलब्ध नहीं",
    unknownCondition: "अज्ञात स्थिति",
  },
};

const weatherConditions: Record<WeatherLanguage, Record<number, string>> = {
  en: {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Depositing rime fog", 51: "Light drizzle", 53: "Moderate drizzle",
    55: "Dense drizzle", 56: "Light freezing drizzle", 57: "Dense freezing drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain", 66: "Light freezing rain",
    67: "Heavy freezing rain", 71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow",
    77: "Snow grains", 80: "Slight rain showers", 81: "Moderate rain showers",
    82: "Violent rain showers", 85: "Slight snow showers", 86: "Heavy snow showers",
    95: "Thunderstorm", 96: "Thunderstorm with slight hail", 99: "Thunderstorm with heavy hail",
  },
  te: {
    0: "ఆకాశం నిర్మలంగా ఉంది", 1: "ఎక్కువగా నిర్మలం", 2: "పాక్షికంగా మేఘావృతం", 3: "మేఘావృతం",
    45: "పొగమంచు", 48: "గడ్డకట్టే పొగమంచు", 51: "తేలికపాటి చిరుజల్లు", 53: "మోస్తరు చిరుజల్లు",
    55: "దట్టమైన చిరుజల్లు", 56: "తేలికపాటి గడ్డకట్టే చిరుజల్లు", 57: "దట్టమైన గడ్డకట్టే చిరుజల్లు",
    61: "తేలికపాటి వర్షం", 63: "మోస్తరు వర్షం", 65: "భారీ వర్షం", 66: "తేలికపాటి గడ్డకట్టే వర్షం",
    67: "భారీ గడ్డకట్టే వర్షం", 71: "తేలికపాటి మంచు", 73: "మోస్తరు మంచు", 75: "భారీ మంచు",
    77: "మంచు రేణువులు", 80: "తేలికపాటి జల్లులు", 81: "మోస్తరు జల్లులు",
    82: "తీవ్రమైన జల్లులు", 85: "తేలికపాటి మంచు జల్లులు", 86: "భారీ మంచు జల్లులు",
    95: "ఉరుములతో కూడిన వర్షం", 96: "వడగళ్లతో తేలికపాటి ఉరుములు", 99: "భారీ వడగళ్లతో ఉరుములు",
  },
  hi: {
    0: "साफ़ आसमान", 1: "अधिकतर साफ़", 2: "आंशिक रूप से बादल", 3: "बादल छाए",
    45: "कोहरा", 48: "पाला वाला कोहरा", 51: "हल्की बूंदाबांदी", 53: "मध्यम बूंदाबांदी",
    55: "घनी बूंदाबांदी", 56: "हल्की जमने वाली बूंदाबांदी", 57: "घनी जमने वाली बूंदाबांदी",
    61: "हल्की बारिश", 63: "मध्यम बारिश", 65: "भारी बारिश", 66: "हल्की जमने वाली बारिश",
    67: "भारी जमने वाली बारिश", 71: "हल्की बर्फ़", 73: "मध्यम बर्फ़", 75: "भारी बर्फ़",
    77: "बर्फ़ के कण", 80: "हल्की बारिश की बौछार", 81: "मध्यम बारिश की बौछार",
    82: "तेज़ बारिश की बौछार", 85: "हल्की बर्फ़ की बौछार", 86: "भारी बर्फ़ की बौछार",
    95: "गरज के साथ बारिश", 96: "हल्के ओलों के साथ गरज", 99: "भारी ओलों के साथ गरज",
  },
};

export function getWeatherCondition(code: number, language: WeatherLanguage): string {
  return weatherConditions[language][code] ?? weatherCopy[language].unknownCondition;
}
