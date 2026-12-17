export type SportsTravelLanguage = "te" | "en" | "hi";
export type SportsTravelCategoryId = "localSports" | "schoolSports" | "collegeSports" | "tribalSports" | "tournaments" | "training" | "facilities" | "attractions" | "waterfalls" | "stay" | "transport" | "safety";

export interface SportsTravelCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  safetyNotice: string;
  unavailable: string;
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
  lastVerified: string;
  status: string;
  verified: string;
  notVerified: string;
  officialLink: string;
  scheduleNotice: string;
  accommodationNotice: string;
  categories: Record<SportsTravelCategoryId, string>;
}

export const sportsTravelCopy: Record<SportsTravelLanguage, SportsTravelCopy> = {
  te: {
    title: "క్రీడలు, పర్యటన & ప్రయాణం",
    subtitle: "స్థానిక క్రీడలు, పాఠశాల & కళాశాల పోటీలు, శిక్షణ, సదుపాయాలు, అరకు లోయ ఆకర్షణలు, వంతెనలు, నదులు, వసతి మరియు రవాణా మార్గదర్శకం.",
    independentNotice: "ఇది స్వతంత్ర ప్రజా సహాయ వేదిక; ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    safetyNotice: "ప్రయాణం లేదా పర్వత మార్గానికి అధికారిక వాతావరణ, అడవి మరియు స్థానిక భద్రతా సూచనలను పాటించండి.",
    unavailable: "సమాచారం ప్రస్తుతం అందుబాటులో లేదు. దయచేసి అధికారిక వెబ్‌సైట్‌ను సందర్శించండి.",
    search: "వెతకండి",
    searchPlaceholder: "క్రీడ, ఆకర్షణ లేదా స్థలం",
    category: "వర్గం",
    allCategories: "అన్ని వర్గాలు",
    mandal: "మండలం",
    allMandals: "అన్ని మండలాలు",
    mode: "రకం",
    allModes: "అన్ని రకాలు",
    refresh: "నవీకరించు",
    officialBus: "అధికారిక బస్ సేవ",
    officialRailway: "అధికారిక రైల్వే సేవ",
    transport: "రవాణా",
    maps: "మ్యాప్",
    directions: "దిశలు",
    source: "మూలం",
    lastVerified: "చివరి ధృవీకరణ",
    status: "స్థితి",
    verified: "Verified",
    notVerified: "ఇంకా ధృవీకరించలేదు",
    officialLink: "అధికారిక లింకు",
    scheduleNotice: "బస్సు, రైల్వే లేదా టోర్నమెంట్ వేళలు ఊహించబడలేదు.",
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
    unavailable: "Information currently unavailable. Please visit the official website.",
    search: "Search",
    searchPlaceholder: "Sport, attraction or place",
    category: "Category",
    allCategories: "All categories",
    mandal: "Mandal",
    allMandals: "All mandals",
    mode: "Mode",
    allModes: "All modes",
    refresh: "Refresh",
    officialBus: "Official bus service",
    officialRailway: "Official railway service",
    transport: "Transport",
    maps: "Maps",
    directions: "Directions",
    source: "Source",
    lastVerified: "Last verified",
    status: "Status",
    verified: "Verified",
    notVerified: "Not yet verified",
    officialLink: "Official link",
    scheduleNotice: "Bus, railway and tournament schedules are never invented.",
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
    unavailable: "जानकारी अभी उपलब्ध नहीं है। कृपया आधिकारिक वेबसाइट पर जाएँ।",
    search: "खोजें",
    searchPlaceholder: "खेल, आकर्षण या स्थान",
    category: "श्रेणी",
    allCategories: "सभी श्रेणियाँ",
    mandal: "मंडल",
    allMandals: "सभी मंडल",
    mode: "प्रकार",
    allModes: "सभी प्रकार",
    refresh: "रीफ़्रेश",
    officialBus: "आधिकारिक बस सेवा",
    officialRailway: "आधिकारिक रेलवे सेवा",
    transport: "परिवहन",
    maps: "मानचित्र",
    directions: "दिशाएँ",
    source: "स्रोत",
    lastVerified: "अंतिम सत्यापन",
    status: "स्थिति",
    verified: "Verified",
    notVerified: "अभी सत्यापित नहीं",
    officialLink: "आधिकारिक लिंक",
    scheduleNotice: "बस, रेलवे और टूर्नामेंट समय अनुमानित नहीं किए जाते।",
    accommodationNotice: "सत्यापन के बाद ही आवास मूल्य या उपलब्धता दिखती है।",
    categories: {
      localSports:"स्थानीय खेल",schoolSports:"स्कूल खेल",collegeSports:"कॉलेज खेल",
      tribalSports:"जनजातीय युवा खेल",tournaments:"टूर्नामेंट",training:"प्रशिक्षण",
      facilities:"खेल सुविधाएँ",attractions:"पर्यटन आकर्षण",waterfalls:"झरने",
      stay:"आवास",transport:"परिवहन",safety:"यात्रा सुरक्षा",
    },
  },
};
