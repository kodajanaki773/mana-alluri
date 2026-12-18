export type SportsTravelLanguage = "te" | "en" | "hi";
export type SportsTravelCategoryId = "localSports" | "schoolSports" | "collegeSports" | "tribalSports" | "tournaments" | "training" | "facilities" | "attractions" | "waterfalls" | "stay" | "transport" | "safety";

export interface SportsTravelCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  safetyNotice: string;
  liveUpdates: string;
  unavailable: string;
  noResults: string;
  loadError: string;
  lastChecked: string;
  search: string;
  searchPlaceholder: string;
  category: string;
  allCategories: string;
  mandal: string;
  allMandals: string;
  mode: string;
  allModes: string;
  refresh: string;
  officialBus: string;
  officialRailway: string;
  transport: string;
  maps: string;
  directions: string;
  source: string;
  eventDate: string;
  lastVerified: string;
  status: string;
  verified: string;
  notVerified: string;
  officialLink: string;
  busScheduleNotice: string;
  railwayScheduleNotice: string;
  accommodationNotice: string;
  categories: Record<SportsTravelCategoryId, string>;
}

export const sportsTravelCopy: Record<SportsTravelLanguage, SportsTravelCopy> = {
  te: {
    title: "క్రీడలు, పర్యటన & ప్రయాణం",
    subtitle: "స్థానిక క్రీడలు, పాఠశాల & కళాశాల పోటీలు, శిక్షణ, సదుపాయాలు, అరకు లోయ ఆకర్షణలు, వంతెనలు, నదులు, వసతి మరియు రవాణా మార్గదర్శకం.",
    independentNotice: "ఇది స్వతంత్ర ప్రజా సహాయ వేదిక; ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    safetyNotice: "ప్రయాణం లేదా పర్వత మార్గానికి అధికారిక వాతావరణ, అడవి మరియు స్థానిక భద్రతా సూచనలను పాటించండి.",
    liveUpdates: "ధృవీకరించిన క్రీడా కార్యక్రమాలు, ప్రయాణ ప్రకటనలు మారినప్పుడు ఈ పేజీ వాటిని చూపిస్తుంది; ప్రతి నిమిషం తాజా సమాచారం కోసం చూస్తుంది. బస్/రైలు ప్రత్యక్ష సమయాల కోసం క్రింది అధికారిక సేవలను చూడండి.",
    unavailable: "ప్రస్తుతం ధృవీకరించిన క్రీడా లేదా ప్రయాణ సమాచారం లేదు. ప్రత్యక్ష రవాణా సమయాల కోసం అధికారిక సేవలను చూడండి.",
    noResults: "ఈ వెతుకులాటకు సరిపోయే ధృవీకరించిన సమాచారం లేదు.",
    loadError: "తాజా సమాచారం పొందలేకపోయాం. మళ్లీ ప్రయత్నించండి; ప్రత్యక్ష సమయాల కోసం అధికారిక లింకులను ఉపయోగించండి.",
    lastChecked: "పోర్టల్ సమాచారం చివరిసారి చూసిన సమయం",
    search: "వెతకండి",
    searchPlaceholder: "క్రీడ, ఆకర్షణ లేదా స్థలం",
    category: "వర్గం",
    allCategories: "అన్ని వర్గాలు",
    mandal: "మండలం",
    allMandals: "అన్ని మండలాలు",
    mode: "రకం",
    allModes: "అన్ని రకాలు",
    refresh: "నవీకరించు",
    officialBus: "APSRTC బస్ సమయాలు & బుకింగ్",
    officialRailway: "ప్రత్యక్ష రైలు స్థితి (NTES)",
    transport: "రవాణా",
    maps: "మ్యాప్",
    directions: "దిశలు",
    source: "మూలం",
    eventDate: "కార్యక్రమ తేదీ",
    lastVerified: "చివరి ధృవీకరణ",
    status: "స్థితి",
    verified: "Verified",
    notVerified: "ఇంకా ధృవీకరించలేదు",
    officialLink: "అధికారిక లింకు",
    busScheduleNotice: "తాజా మార్గాలు, సమయాలు మరియు బుకింగ్ కోసం APSRTC అధికారిక సేవను చూడండి.",
    railwayScheduleNotice: "రైలు నడుస్తున్న స్థితిని Indian Railways NTESలో ప్రత్యక్షంగా చూడండి.",
    accommodationNotice: "వసతి ధరలు లేదా అందుబాటును ధృవీకరించిన తర్వాత మాత్రమే చూపబడతాయి.",
    categories: {
      localSports:"స్థానిక క్రీడలు",schoolSports:"పాఠశాల క్రీడలు",collegeSports:"కళాశాల క్రీడలు",
      tribalSports:"గిరిజన యువ క్రీడలు",tournaments:"టోర్నమెంట్లు",training:"శిక్షణ",
      facilities:"క్రీడా సదుపాయాలు",attractions:"పర్యాటక ఆకర్షణలు",waterfalls:"జలపాతం",
      stay:"వసతి",transport:"రవాణా",safety:"ప్రయాణ భద్రత",
    },
  },
  en: {
    title: "Sports, Tourism & Travel",
    subtitle: "Local and youth sports, tournaments, training, facilities, Araku Valley attractions, waterfalls, accommodation and transport guidance.",
    independentNotice: "This is an independent public-help platform, not a government website.",
    safetyNotice: "For travel or mountain routes, follow official weather, forest and local safety guidance.",
    liveUpdates: "Verified sports events and travel notices appear as they are published; this page checks for updates every minute. Use the official services below for live bus and train times.",
    unavailable: "There are no verified sports or travel updates right now. Use the official services for live transport times.",
    noResults: "No verified information matches these filters.",
    loadError: "The latest information could not be loaded. Try again or use the official links for live times.",
    lastChecked: "Portal data last checked",
    search: "Search",
    searchPlaceholder: "Sport, attraction or place",
    category: "Category",
    allCategories: "All categories",
    mandal: "Mandal",
    allMandals: "All mandals",
    mode: "Mode",
    allModes: "All modes",
    refresh: "Refresh",
    officialBus: "APSRTC bus timings & booking",
    officialRailway: "Live train running status (NTES)",
    transport: "Transport",
    maps: "Maps",
    directions: "Directions",
    source: "Source",
    eventDate: "Event date",
    lastVerified: "Last verified",
    status: "Status",
    verified: "Verified",
    notVerified: "Not yet verified",
    officialLink: "Official link",
    busScheduleNotice: "Open APSRTC's official service for current routes, timings and bookings.",
    railwayScheduleNotice: "Check live train running status on Indian Railways NTES.",
    accommodationNotice: "Accommodation prices or availability are shown only after verification.",
    categories: {
      localSports:"Local sports",schoolSports:"School sports",collegeSports:"College sports",
      tribalSports:"Tribal youth sports",tournaments:"Tournaments",training:"Training",
      facilities:"Sports facilities",attractions:"Tourist attractions",waterfalls:"Waterfalls",
      stay:"Accommodation",transport:"Transport",safety:"Travel safety",
    },
  },
  hi: {
    title: "खेल, पर्यटन और यात्रा",
    subtitle: "स्थानीय और युवाओं के खेल, टूर्नामेंट, प्रशिक्षण, सुविधाएँ, अराकु घाटी आकर्षण, झरने, आवास और परिवहन मार्गदर्शन।",
    independentNotice: "यह एक स्वतंत्र सार्वजनिक सहायता मंच है, सरकारी वेबसाइट नहीं।",
    safetyNotice: "यात्रा या पहाड़ी मार्ग के लिए आधिकारिक मौसम, वन और स्थानीय सुरक्षा निर्देशों का पालन करें।",
    liveUpdates: "सत्यापित खेल आयोजनों और यात्रा सूचनाओं के प्रकाशित होते ही यह पृष्ठ दिखाता है और हर मिनट नए अपडेट देखता है। लाइव बस और ट्रेन समय के लिए नीचे दी गई आधिकारिक सेवाएँ देखें।",
    unavailable: "अभी कोई सत्यापित खेल या यात्रा सूचना नहीं है। लाइव परिवहन समय के लिए आधिकारिक सेवाएँ देखें।",
    noResults: "इन फ़िल्टर से मेल खाने वाली सत्यापित जानकारी नहीं मिली।",
    loadError: "नई जानकारी लोड नहीं हो सकी। फिर कोशिश करें या लाइव समय के लिए आधिकारिक लिंक खोलें।",
    lastChecked: "पोर्टल डेटा पिछली बार जाँचा गया",
    search: "खोजें",
    searchPlaceholder: "खेल, आकर्षण या स्थान",
    category: "श्रेणी",
    allCategories: "सभी श्रेणियाँ",
    mandal: "मंडल",
    allMandals: "सभी मंडल",
    mode: "प्रकार",
    allModes: "सभी प्रकार",
    refresh: "रीफ़्रेश",
    officialBus: "APSRTC बस समय और बुकिंग",
    officialRailway: "लाइव ट्रेन स्थिति (NTES)",
    transport: "परिवहन",
    maps: "मानचित्र",
    directions: "दिशाएँ",
    source: "स्रोत",
    eventDate: "कार्यक्रम की तारीख",
    lastVerified: "अंतिम सत्यापन",
    status: "स्थिति",
    verified: "Verified",
    notVerified: "अभी सत्यापित नहीं",
    officialLink: "आधिकारिक लिंक",
    busScheduleNotice: "नए मार्ग, समय और बुकिंग के लिए APSRTC की आधिकारिक सेवा खोलें।",
    railwayScheduleNotice: "Indian Railways NTES पर ट्रेन की लाइव स्थिति देखें।",
    accommodationNotice: "सत्यापन के बाद ही आवास मूल्य या उपलब्धता दिखती है।",
    categories: {
      localSports:"स्थानीय खेल",schoolSports:"स्कूल खेल",collegeSports:"कॉलेज खेल",
      tribalSports:"जनजातीय युवा खेल",tournaments:"टूर्नामेंट",training:"प्रशिक्षण",
      facilities:"खेल सुविधाएँ",attractions:"पर्यटन आकर्षण",waterfalls:"झरने",
      stay:"आवास",transport:"परिवहन",safety:"यात्रा सुरक्षा",
    },
  },
};
