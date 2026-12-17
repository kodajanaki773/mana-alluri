export type EmergencyLanguage = "te" | "en" | "hi";
export type EmergencyCategoryId =
  | "national"
  | "policeSafety"
  | "medical"
  | "fireRescue"
  | "womenSafety"
  | "childProtection"
  | "senior"
  | "cybercrime"
  | "mentalHealth"
  | "disaster"
  | "railway"
  | "roadAccident"
  | "electricityGas"
  | "consumer"
  | "legal"
  | "government";

export interface EmergencyContactsCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  dangerNotice: string;
  noNumbersNotice: string;
  unavailable: string;
  category: string;
  allCategories: string;
  search: string;
  searchPlaceholder: string;
  source: string;
  lastVerified: string;
  status: string;
  verified: string;
  notVerified: string;
  officialLink: string;
  call: string;
  copy: string;
  copied: string;
  copyFailed: string;
  sos: string;
  sosTitle: string;
  sosNotice: string;
  call112: string;
  useLocation: string;
  locationReady: string;
  locationFailed: string;
  noDelivery: string;
  districtsUnavailable: string;
  categories: Record<EmergencyCategoryId, string>;
}

export const emergencyContactsCopy: Record<EmergencyLanguage, EmergencyContactsCopy> = {
  en: {
    title: "Emergency help",
    subtitle: "Verified emergency contact information with source links. District facilities and additional helplines remain unavailable until verified.",
    independentNotice: "This is an independent public-help platform, not a government website.",
    dangerNotice: "If you or someone else is in immediate danger, call the verified emergency number below. Do not rely on this website to dispatch help.",
    noNumbersNotice: "Only numbers checked against an official source are shown as verified. Other numbers and local facilities are not yet verified.",
    unavailable: "No verified contact matches this search. Check another category or use the official source links.",
    category: "Category",
    allCategories: "All categories",
    search: "Search",
    searchPlaceholder: "Search service or number",
    source: "Source",
    lastVerified: "Last verified",
    status: "Status",
    verified: "Verified",
    notVerified: "Not yet verified",
    officialLink: "Official source",
    call: "Call",
    copy: "Copy number",
    copied: "Number copied",
    copyFailed: "Could not copy. You can select the number and copy it manually.",
    sos: "SOS assistance",
    sosTitle: "Choose an emergency action",
    sosNotice: "This website cannot contact emergency services or notify saved contacts. No alert or message will be sent.",
    call112: "Call 112",
    useLocation: "Show my location",
    locationReady: "Location is shown only on this device. Copy or share it yourself if you choose.",
    locationFailed: "Location was not available. No location was shared.",
    noDelivery: "This action does not send an alert. Your phone may ask you to confirm before placing the call.",
    districtsUnavailable: "District hospitals, police/fire stations, blood banks and support offices are not listed because their official contact details have not been verified yet.",
    categories: {
      national: "National emergency",
      policeSafety: "Police & public safety",
      medical: "Medical & ambulance",
      fireRescue: "Fire & rescue",
      womenSafety: "Women safety",
      childProtection: "Child protection",
      senior: "Senior citizen assistance",
      cybercrime: "Cybercrime & online fraud",
      mentalHealth: "Mental health support",
      disaster: "Disaster management",
      railway: "Railway emergency",
      roadAccident: "Road accident assistance",
      electricityGas: "Electricity & gas emergency",
      consumer: "Consumer protection",
      legal: "Legal assistance",
      government: "Government helplines",
    },
  },
  te: {
    title: "అత్యవసర సహాయం",
    subtitle: "మూల లింకులతో ధృవీకరించిన అత్యవసర సంప్రదింపు సమాచారం. ధృవీకరణ పూర్తయ్యే వరకు జిల్లా కేంద్రాలు, ఇతర హెల్ప్‌లైన్‌లు అందుబాటులో ఉండవు.",
    independentNotice: "ఇది స్వతంత్ర ప్రజా సహాయ వేదిక; ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    dangerNotice: "మీకు లేదా మరొకరికి తక్షణ ప్రమాదం ఉంటే, క్రింద ధృవీకరించిన అత్యవసర నంబరుకు కాల్ చేయండి. సహాయం పంపడానికి ఈ వెబ్‌సైట్‌పై ఆధారపడవద్దు.",
    noNumbersNotice: "అధికారిక మూలంతో తనిఖీ చేసిన నంబర్లనే ధృవీకరించినవిగా చూపిస్తాము. ఇతర నంబర్లు, స్థానిక కేంద్రాలు ఇంకా ధృవీకరించబడలేదు.",
    unavailable: "ఈ శోధనకు ధృవీకరించిన సంప్రదింపు లేదు. మరో వర్గాన్ని ఎంచుకోండి లేదా అధికారిక మూలాన్ని చూడండి.",
    category: "వర్గం",
    allCategories: "అన్ని వర్గాలు",
    search: "వెతకండి",
    searchPlaceholder: "సేవ లేదా నంబరు వెతకండి",
    source: "మూలం",
    lastVerified: "చివరి ధృవీకరణ",
    status: "స్థితి",
    verified: "ధృవీకరించబడింది",
    notVerified: "ఇంకా ధృవీకరించలేదు",
    officialLink: "అధికారిక మూలం",
    call: "కాల్ చేయండి",
    copy: "నంబరు కాపీ",
    copied: "నంబరు కాపీ అయింది",
    copyFailed: "కాపీ చేయలేకపోయాం. నంబరును ఎంచుకుని చేతితో కాపీ చేయండి.",
    sos: "SOS సహాయం",
    sosTitle: "అత్యవసర చర్యను ఎంచుకోండి",
    sosNotice: "ఈ వెబ్‌సైట్ అత్యవసర సేవలను సంప్రదించదు లేదా సేవ్ చేసిన పరిచయాలకు తెలియజేయదు. ఎలాంటి అలర్ట్ లేదా సందేశం పంపబడదు.",
    call112: "112కు కాల్ చేయండి",
    useLocation: "నా స్థానాన్ని చూపించు",
    locationReady: "స్థానం ఈ పరికరంలో మాత్రమే చూపబడుతుంది. మీరు ఎంచుకుంటే దాన్ని మీరే కాపీ లేదా షేర్ చేయండి.",
    locationFailed: "స్థానం అందుబాటులో లేదు. స్థానం షేర్ చేయలేదు.",
    noDelivery: "ఈ చర్య అలర్ట్ పంపదు. కాల్ చేయడానికి ముందు మీ ఫోన్ నిర్ధారణ అడగవచ్చు.",
    districtsUnavailable: "అధికారిక సంప్రదింపు వివరాలు ఇంకా ధృవీకరించనందున జిల్లా ఆసుపత్రులు, పోలీస్/అగ్నిమాపక కేంద్రాలు, రక్తనిధులు మరియు సహాయ కార్యాలయాలు చూపించబడలేదు.",
    categories: {
      national: "జాతీయ అత్యవసరం",
      policeSafety: "పోలీస్ & ప్రజా భద్రత",
      medical: "వైద్యం & అంబులెన్స్",
      fireRescue: "అగ్నిమాపక & రక్షణ",
      womenSafety: "మహిళల భద్రత",
      childProtection: "శిశు రక్షణ",
      senior: "వృద్ధుల సహాయం",
      cybercrime: "సైబర్ నేరం & ఆన్‌లైన్ మోసం",
      mentalHealth: "మానసిక ఆరోగ్య సహాయం",
      disaster: "విపత్తు నిర్వహణ",
      railway: "రైల్వే అత్యవసరం",
      roadAccident: "రోడ్డు ప్రమాద సహాయం",
      electricityGas: "విద్యుత్ & గ్యాస్ అత్యవసరం",
      consumer: "వినియోగదారుల రక్షణ",
      legal: "న్యాయ సహాయం",
      government: "ప్రభుత్వ హెల్ప్‌లైన్‌లు",
    },
  },
  hi: {
    title: "आपातकालीन सहायता",
    subtitle: "स्रोत लिंक सहित सत्यापित आपातकालीन संपर्क। जिला सुविधाएँ और अन्य हेल्पलाइन सत्यापन तक उपलब्ध नहीं हैं।",
    independentNotice: "यह एक स्वतंत्र सार्वजनिक सहायता मंच है, सरकारी वेबसाइट नहीं।",
    dangerNotice: "यदि आप या कोई अन्य व्यक्ति तत्काल खतरे में है, तो नीचे दिए सत्यापित आपातकालीन नंबर पर कॉल करें। सहायता भेजने के लिए इस वेबसाइट पर निर्भर न रहें।",
    noNumbersNotice: "केवल आधिकारिक स्रोत से जाँचे गए नंबर सत्यापित दिखाए जाते हैं। अन्य नंबर और स्थानीय सुविधाएँ अभी सत्यापित नहीं हैं।",
    unavailable: "इस खोज से मेल खाता कोई सत्यापित संपर्क नहीं है। दूसरी श्रेणी चुनें या आधिकारिक स्रोत देखें।",
    category: "श्रेणी",
    allCategories: "सभी श्रेणियाँ",
    search: "खोजें",
    searchPlaceholder: "सेवा या नंबर खोजें",
    source: "स्रोत",
    lastVerified: "अंतिम सत्यापन",
    status: "स्थिति",
    verified: "सत्यापित",
    notVerified: "अभी सत्यापित नहीं",
    officialLink: "आधिकारिक स्रोत",
    call: "कॉल करें",
    copy: "नंबर कॉपी करें",
    copied: "नंबर कॉपी हुआ",
    copyFailed: "कॉपी नहीं हो सका। नंबर चुनकर मैन्युअल रूप से कॉपी करें।",
    sos: "SOS सहायता",
    sosTitle: "आपातकालीन कार्रवाई चुनें",
    sosNotice: "यह वेबसाइट आपातकालीन सेवाओं से संपर्क या सहेजे गए संपर्कों को सूचित नहीं कर सकती। कोई अलर्ट या संदेश नहीं भेजा जाएगा।",
    call112: "112 पर कॉल करें",
    useLocation: "मेरा स्थान दिखाएँ",
    locationReady: "स्थान केवल इसी डिवाइस पर दिखता है। चाहें तो स्वयं कॉपी या साझा करें।",
    locationFailed: "स्थान उपलब्ध नहीं था। कोई स्थान साझा नहीं किया गया।",
    noDelivery: "इस कार्रवाई से अलर्ट नहीं भेजा जाता। कॉल करने से पहले आपका फ़ोन पुष्टि माँग सकता है।",
    districtsUnavailable: "आधिकारिक संपर्क विवरण सत्यापित न होने के कारण जिला अस्पताल, पुलिस/अग्निशमन केंद्र, ब्लड बैंक और सहायता कार्यालय सूचीबद्ध नहीं हैं।",
    categories: {
      national: "राष्ट्रीय आपातकाल",
      policeSafety: "पुलिस एवं सार्वजनिक सुरक्षा",
      medical: "चिकित्सा एवं एम्बुलेंस",
      fireRescue: "अग्निशमन एवं बचाव",
      womenSafety: "महिला सुरक्षा",
      childProtection: "बाल संरक्षण",
      senior: "वरिष्ठ नागरिक सहायता",
      cybercrime: "साइबर अपराध एवं ऑनलाइन धोखाधड़ी",
      mentalHealth: "मानसिक स्वास्थ्य सहायता",
      disaster: "आपदा प्रबंधन",
      railway: "रेलवे आपातकाल",
      roadAccident: "सड़क दुर्घटना सहायता",
      electricityGas: "बिजली एवं गैस आपातकाल",
      consumer: "उपभोक्ता संरक्षण",
      legal: "कानूनी सहायता",
      government: "सरकारी हेल्पलाइन",
    },
  },
};
