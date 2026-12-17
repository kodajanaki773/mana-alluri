export type HealthLanguage = "te" | "en" | "hi";
export type HealthCategoryId = "hospital" | "phc" | "chc" | "govHospital" | "doctor" | "camp" | "scheme" | "ambulance" | "maternal" | "child" | "prevention";

export interface HealthCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  medicalNotice: string;
  unavailable: string;
  categoryTitle: string;
  mandal: string;
  allMandals: string;
  search: string;
  searchPlaceholder: string;
  verifiedOnly: string;
  source: string;
  lastVerified: string;
  status: string;
  verified: string;
  notVerified: string;
  contact: string;
  address: string;
  officialLink: string;
  directions: string;
  viewFacilities: string;
  awareness: string;
  emergencyTitle: string;
  emergencyNotice: string;
  ambulanceNotice: string;
  doctorNotice: string;
  mapNotice: string;
  categories: Record<HealthCategoryId, string>;
}

export const healthCopy: Record<HealthLanguage, HealthCopy> = {
  te: {
    title: "ఆరోగ్యం & డిజిటల్ హెల్త్ కేంద్రం",
    subtitle: "కేటగిరీ ఎంచుకుని ధృవీకరించిన ఆరోగ్య కేంద్రం, మార్గదర్శకం, అధికారిక లింకు మరియు దిశలను చూడండి.",
    independentNotice: "ఇది స్వతంత్ర సహాయ వేదిక; ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    medicalNotice: "ఇది వైద్య నిర్ధారణ లేదా చికిత్స సలహా కాదు. తీవ్రమైన లక్షణాలకు స్థానిక అత్యవసర లేదా ఆరోగ్య సేవలను సంప్రదించండి.",
    unavailable: "సమాచారం ప్రస్తుతం అందుబాటులో లేదు. దయచేసి అధికారిక వెబ్‌సైట్‌ను సందర్శించండి.",
    categoryTitle: "ఆరోగ్య కేటగిరీ",
    mandal: "మండలం",
    allMandals: "అన్ని మండలాలు",
    search: "వెతకండి",
    searchPlaceholder: "సదుపాయం లేదా సేవ",
    verifiedOnly: "ధృవీకరించిన సదుపాయాలు మాత్రమే",
    source: "మూలం",
    lastVerified: "చివరి ధృవీకరణ",
    status: "స్థితి",
    verified: "Verified",
    notVerified: "ఇంకా ధృవీకరించలేదు",
    contact: "సంప్రదింపు",
    address: "చిరునామా",
    officialLink: "అధికారిక లింకు",
    directions: "మార్గం",
    viewFacilities: "సదుపాయాలు చూడండి",
    awareness: "ఆరోగ్య అవగాహన",
    emergencyTitle: "అత్యవసర సమాచారం",
    emergencyNotice: "నిజమైన అత్యవసర నంబర్లు లేదా ఆటోమేటిక్ పథకం సృష్టించబడలేదు.",
    ambulanceNotice: "అంబులెన్స్ వివరాలు ధృవీకరించిన తర్వాత మాత్రమే చూపబడతాయి.",
    doctorNotice: "డాక్టర్ పేర్లు మరియు సంప్రదింపులు ధృవీకరించిన తర్వాత మాత్రమే చూపబడతాయి.",
    mapNotice: "ధృవీకరించిన కోఆర్డినేట్లు ఉన్న సదుపాయాలు మాత్రమే మ్యాప్‌లో చూపబడతాయి.",
    categories: {
      hospital:"ఆసుపత్రులు",phc:"PHC",chc:"CHC",govHospital:"ప్రభుత్వ ఆసుపత్రులు",
      doctor:"వైద్యులు",camp:"ఆరోగ్య శిబిరాలు",scheme:"ఆరోగ్య పథకాలు",ambulance:"అంబులెన్స్",
      maternal:"తల్లుల ఆరోగ్యం",child:"పిల్లల ఆరోగ్యం",prevention:"నివారణ",
    },
  },
  en: {
    title: "Health & Digital Health Centre",
    subtitle: "Choose a category to find verified facilities, guidance, official links and directions.",
    independentNotice: "This is an independent public-help platform, not a government website.",
    medicalNotice: "This is not a diagnosis or treatment advice. For urgent symptoms, contact local emergency or health services.",
    unavailable: "Information currently unavailable. Please visit the official website.",
    categoryTitle: "Health category",
    mandal: "Mandal",
    allMandals: "All mandals",
    search: "Search",
    searchPlaceholder: "Facility or service",
    verifiedOnly: "Verified facilities only",
    source: "Source",
    lastVerified: "Last verified",
    status: "Status",
    verified: "Verified",
    notVerified: "Not yet verified",
    contact: "Contact",
    address: "Address",
    officialLink: "Official link",
    directions: "Directions",
    viewFacilities: "View facilities",
    awareness: "Health awareness",
    emergencyTitle: "Emergency information",
    emergencyNotice: "No real emergency numbers or automatic routing are provided.",
    ambulanceNotice: "Ambulance details are shown only after verification.",
    doctorNotice: "Doctor names and contact details are shown only after verification.",
    mapNotice: "Only facilities with verified coordinates are shown on the map.",
    categories: {
      hospital:"Hospitals",phc:"Primary Health Centres",chc:"Community Health Centres",govHospital:"Government hospitals",
      doctor:"Doctors",camp:"Health camps",scheme:"Health schemes",ambulance:"Ambulance",
      maternal:"Maternal health",child:"Child health",prevention:"Prevention",
    },
  },
  hi: {
    title: "स्वास्थ्य और डिजिटल स्वास्थ्य केंद्र",
    subtitle: "श्रेणी चुनकर सत्यापित सुविधा, मार्गदर्शन, आधिकारिक लिंक और दिशा देखें।",
    independentNotice: "यह एक स्वतंत्र सार्वजनिक सहायता मंच है, सरकारी वेबसाइट नहीं।",
    medicalNotice: "यह निदान या उपचार सलाह नहीं है। गंभीर लक्षणों पर स्थानीय आपातकालीन या स्वास्थ्य सेवाओं से संपर्क करें।",
    unavailable: "जानकारी अभी उपलब्ध नहीं है। कृपया आधिकारिक वेबसाइट पर जाएँ।",
    categoryTitle: "स्वास्थ्य श्रेणी",
    mandal: "मंडल",
    allMandals: "सभी मंडल",
    search: "खोजें",
    searchPlaceholder: "सुविधा या सेवा",
    verifiedOnly: "केवल सत्यापित सुविधाएँ",
    source: "स्रोत",
    lastVerified: "अंतिम सत्यापन",
    status: "स्थिति",
    verified: "Verified",
    notVerified: "अभी सत्यापित नहीं",
    contact: "संपर्क",
    address: "पता",
    officialLink: "आधिकारिक लिंक",
    directions: "दिशा",
    viewFacilities: "सुविधाएँ देखें",
    awareness: "स्वास्थ्य जागरूकता",
    emergencyTitle: "आपातकालीन जानकारी",
    emergencyNotice: "कोई वास्तविक आपातकालीन नंबर या स्वचालित मार्ग नहीं दिया गया है।",
    ambulanceNotice: "एम्बुलेंस विवरण केवल सत्यापन के बाद दिखाए जाते हैं।",
    doctorNotice: "डॉक्टर नाम और संपर्क केवल सत्यापन के बाद दिखाए जाते हैं।",
    mapNotice: "केवल सत्यापित निर्देशांक वाली सुविधाएँ मानचित्र पर दिखती हैं।",
    categories: {
      hospital:"अस्पताल",phc:"प्राथमिक स्वास्थ्य केंद्र",chc:"समुदायिक स्वास्थ्य केंद्र",govHospital:"सरकारी अस्पताल",
      doctor:"डॉक्टर",camp:"स्वास्थ्य शिविर",scheme:"स्वास्थ्य योजनाएँ",ambulance:"एम्बुलेंस",
      maternal:"मातृ स्वास्थ्य",child:"बाल स्वास्थ्य",prevention:"रोकथाम",
    },
  },
};
