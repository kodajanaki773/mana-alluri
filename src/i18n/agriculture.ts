export type AgricultureLanguage = "te" | "en" | "hi";

export interface AgricultureCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  safetyNotice: string;
  unavailable: string;
  search: string;
  searchPlaceholder: string;
  crop: string;
  cropPlaceholder: string;
  mandal: string;
  allMandals: string;
  category: string;
  allCategories: string;
  refresh: string;
  announced: string;
  source: string;
  lastVerified: string;
  status: string;
  notVerified: string;
  officialLink: string;
  marketPrices: string;
  marketPriceNotice: string;
  noUnverifiedPrices: string;
  farmerHelp: string;
  announcements: string;
  departments: string;
  departmentNotice: string;
  weatherNotice: string;
  cropAdviceNotice: string;
  categories: Record<string, string>;
  services: Record<string, { title: string; description: string }>;
}

export const agricultureCopy: Record<AgricultureLanguage, AgricultureCopy> = {
  te: {
    title: "వ్యవసాయం & రైతు సహాయం",
    subtitle: "పథకాలు, పంట క్యాలెండర్, వాతావరణ మార్గదర్శకం, నీటిపారుదల, నేల పరీక్ష, విత్తనాలు, ఎరువులు, శిక్షణ, సేవా కేంద్రాలు, బీమా, రుణ సహాయం, సేంద్రియ వ్యవసాయం మరియు పశుసంపదను చూసేందుకు మార్గదర్శకం.",
    independentNotice: "ఇది స్వతంత్ర ప్రజా సహాయ వేదిక; ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    safetyNotice: "పంట సలహా సాధారణ సమాచారంగా మాత్రమే ఉంటుంది. ప్రస్తుత స్థానిక పరిస్థితులకు సరిపోయే సూచనల కోసం వ్యవసాయ అధికారులను సంప్రదించండి.",
    unavailable: "సమాచారం ప్రస్తుతం అందుబాటులో లేదు. దయచేసి అధికారిక వెబ్‌సైట్‌ను సందర్శించండి.",
    search: "వెతకండి",
    searchPlaceholder: "పథకం, సేవ లేదా పంట",
    crop: "పంట",
    cropPlaceholder: "పంట పేరు",
    mandal: "మండలం",
    allMandals: "అన్ని మండలాలు",
    category: "వర్గం",
    allCategories: "అన్ని వర్గాలు",
    refresh: "నవీకరించు",
    announced: "ప్రకటించిన తేదీ",
    source: "మూలం",
    lastVerified: "చివరి ధృవీకరణ",
    status: "స్థితి",
    notVerified: "ఇంకా ధృవీకరించలేదు",
    officialLink: "అధికారిక లింకు",
    marketPrices: "మార్కెట్ ధరలు",
    marketPriceNotice: "ధరలు ఇవ్వబడలేదు.",
    noUnverifiedPrices: "ధృవీకరించని ధరలు ఈ పేజీలో చూపబడవు.",
    farmerHelp: "రైతు సహాయం",
    announcements: "ప్రకటనలు",
    departments: "శాఖలు & సేవా కేంద్రాలు",
    departmentNotice: "ధృవీకరించిన శాఖ పేర్లు, చిరునామాలు, ఫోన్ నంబర్లు లేదా మ్యాప్ కోఆర్డినేట్లు లేవు.",
    weatherNotice: "వాతావరణం ఆధారిత మార్గదర్శకం కోసం ధృవీకరించిన స్థానిక వాతావరణ సేవను చూడండి.",
    cropAdviceNotice: "పంట నిర్ణయాలు వాతావరణం, నేలు, నీరు, రోగం మరియు స్థానిక పరిస్థితులపై ఆధారపడి ఉంటాయి.",
    categories: {
      schemes: "పథకాలు & సంక్షేమం",
      advisory: "పంట సలహా & క్యాలెండర్",
      irrigation: "నీటిపారుదల",
      soil: "నేల పరీక్ష",
      inputs: "విత్తనాలు & ఎరువులు",
      training: "శిక్షణ",
      centres: "సేవా కేంద్రాలు",
      insurance: "పంట బీమా",
      subsidies: "సబ్సిడీలు",
      organic: "సేంద్రియ వ్యవసాయం",
      livestock: "పశుసంపద",
    },
    services: {
      farmerHelp: { title: "రైతు సహాయ మార్గం", description: "సంబంధిత అధికారిక శాఖను మరియు ధృవీకరించిన సేవా కేంద్రాన్ని వెతకండి." },
      cropCalendar: { title: "పంట కాలక్రమం", description: "ధృవీకరించిన స్థానిక పంట క్యాలెండర్ సమాచారం ఇంకా అందుబాటులో లేదు." },
      weather: { title: "వాతావరణ మార్గదర్శకం", description: "ధృవీకరించిన వాతావరణ ఆధారిత వ్యవసాయ సలహా ఇంకా అందుబాటులో లేదు." },
      market: { title: "మార్కెట్ ధరలు", description: "ధృవీకరించిన మార్కెట్ ధరలు మాత్రం అందుబాటులో లేదు." },
    },
  },
  en: {
    title: "Agriculture & Farmers",
    subtitle: "Guidance for schemes, welfare, crop calendars, weather, irrigation, soil testing, seeds, fertilisers, training, service centres, insurance, subsidies, organic farming and livestock.",
    independentNotice: "This is an independent public-help platform, not a government website.",
    safetyNotice: "Crop guidance is for general awareness only. Consult local agricultural officers for decisions suited to current local conditions.",
    unavailable: "Information currently unavailable. Please visit the official website.",
    search: "Search",
    searchPlaceholder: "Scheme, service or crop",
    crop: "Crop",
    cropPlaceholder: "Crop name",
    mandal: "Mandal",
    allMandals: "All mandals",
    category: "Category",
    allCategories: "All categories",
    refresh: "Refresh",
    announced: "Announced",
    source: "Source",
    lastVerified: "Last verified",
    status: "Status",
    notVerified: "Not yet verified",
    officialLink: "Official link",
    marketPrices: "Market prices",
    marketPriceNotice: "No prices are published.",
    noUnverifiedPrices: "Unverified prices are never shown on this page.",
    farmerHelp: "Farmer help",
    announcements: "Announcements",
    departments: "Departments & service centres",
    departmentNotice: "No verified department names, addresses, phone numbers or map coordinates are available.",
    weatherNotice: "Check an official, verified local weather service for weather-based guidance.",
    cropAdviceNotice: "Crop decisions depend on weather, soil, water, disease and current local conditions.",
    categories: {
      schemes: "Schemes & welfare",
      advisory: "Crop advisory & calendar",
      irrigation: "Irrigation",
      soil: "Soil testing",
      inputs: "Seeds & fertilisers",
      training: "Training",
      centres: "Service centres",
      insurance: "Crop insurance",
      subsidies: "Subsidies",
      organic: "Organic farming",
      livestock: "Livestock",
    },
    services: {
      farmerHelp: { title: "Farmer help pathway", description: "Find the relevant official department and a verified service centre." },
      cropCalendar: { title: "Crop calendar", description: "No verified local crop-calendar information is available." },
      weather: { title: "Weather guidance", description: "No verified weather-based farm guidance is available." },
      market: { title: "Market prices", description: "No verified market prices are available." },
    },
  },
  hi: {
    title: "कृषि और किसान सहायता",
    subtitle: "योजनाएँ, कल्याण, फसल कैलेंडर, मौसम मार्गदर्शन, सिंचाई, मिट्टी परीक्षण, बीज, उर्वरक, प्रशिक्षण, सेवा केंद्र, बीमा, सब्सिडी, जैविक खेती और पशुधन की जानकारी मार्गदर्शन।",
    independentNotice: "यह एक स्वतंत्र सार्वजनिक सहायता मंच है, सरकारी वेबसाइट नहीं।",
    safetyNotice: "फसल सलाह केवल सामान्य जागरूकता के लिए है। स्थानीय परिस्थितियों के लिए कृषि अधिकारियों से सलाह लें।",
    unavailable: "जानकारी अभी उपलब्ध नहीं है। कृपया आधिकारिक वेबसाइट पर जाएँ।",
    search: "खोजें",
    searchPlaceholder: "योजना, सेवा या फसल",
    crop: "फसल",
    cropPlaceholder: "फसल का नाम",
    mandal: "मंडल",
    allMandals: "सभी मंडल",
    category: "श्रेणी",
    allCategories: "सभी श्रेणियाँ",
    refresh: "रीफ़्रेश",
    announced: "घोषित",
    source: "स्रोत",
    lastVerified: "अंतिम सत्यापन",
    status: "स्थिति",
    notVerified: "अभी सत्यापित नहीं",
    officialLink: "आधिकारिक लिंक",
    marketPrices: "बाज़ार भाव",
    marketPriceNotice: "कोई भाव प्रकाशित नहीं है।",
    noUnverifiedPrices: "असत्यापित भाव इस पृष्ठ पर नहीं दिखाए जाते।",
    farmerHelp: "किसान सहायता",
    announcements: "घोषणाएँ",
    departments: "विभाग और सेवा केंद्र",
    departmentNotice: "सत्यापित विभाग नाम, पता, फ़ोन नंबर या मानचित्र निर्देशांक उपलब्ध नहीं हैं।",
    weatherNotice: "मौसम आधारित मार्गदर्शन के लिए आधिकारिक, सत्यापित स्थानीय मौसम सेवा देखें।",
    cropAdviceNotice: "फसल निर्णय मौसम, मिट्टी, पानी, रोग और मौजूदा स्थानीय परिस्थितियों पर निर्भर करते हैं।",
    categories: {
      schemes: "योजनाएँ और कल्याण",
      advisory: "फसल सलाह और कैलेंडर",
      irrigation: "सिंचाई",
      soil: "मिट्टी परीक्षण",
      inputs: "बीज और उर्वरक",
      training: "प्रशिक्षण",
      centres: "सेवा केंद्र",
      insurance: "फसल बीमा",
      subsidies: "सब्सिडी",
      organic: "जैविक खेती",
      livestock: "पशुधन",
    },
    services: {
      farmerHelp: { title: "किसान सहायता मार्ग", description: "संबंधित आधिकारिक विभाग और सत्यापित सेवा केंद्र खोजें।" },
      cropCalendar: { title: "फसल कैलेंडर", description: "सत्यापित स्थानीय फसल-कैलेंडर जानकारी उपलब्ध नहीं है।" },
      weather: { title: "मौसम मार्गदर्शन", description: "सत्यापित मौसम-आधारित कृषि सलाह उपलब्ध नहीं है।" },
      market: { title: "बाज़ार भाव", description: "सत्यापित बाज़ार भाव उपलब्ध नहीं हैं।" },
    },
  },
};
