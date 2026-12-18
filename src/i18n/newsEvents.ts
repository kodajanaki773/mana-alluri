export type NewsLanguage = "te" | "en" | "hi";
export type NewsCategoryId =
  | "district" | "mandal" | "village" | "program" | "health"
  | "education" | "farmer" | "job" | "skill" | "cultural"
  | "sports" | "community" | "awareness";

export interface NewsEventsCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  unavailable: string;
  search: string;
  searchPlaceholder: string;
  category: string;
  allCategories: string;
  date: string;
  allDates: string;
  mandal: string;
  allMandals: string;
  village: string;
  villagePlaceholder: string;
  district: string;
  department: string;
  publishedAt: string;
  additionalPhotos: string;
  officialSource: string;
  readMore: string;
  back: string;
  pageOf: string;
  previous: string;
  next: string;
  illustration: string;
  detailsUnavailable: string;
  noEvents: string;
  refresh: string;
  notifications: string;
  notificationHint: string;
  latest: string;
  eventDate: string;
  venue: string;
  organizer: string;
  source: string;
  lastVerified: string;
  officialLink: string;
  notVerified: string;
  noNotifications: string;
  officialUpdates: string;
  officialUpdatesHint: string;
  officialUpdatesError: string;
  officialUpdatesStale: string;
  noOfficialUpdates: string;
  complaintStatus: string;
  categories: Record<NewsCategoryId, string>;
  notificationsLabels: Record<string, string>;
}

export const newsEventsCopy: Record<NewsLanguage, NewsEventsCopy> = {
  te: {
    title: "వార్తలు, కార్యక్రమాలు & నోటిఫికేషన్లు",
    subtitle: "జిల్లా, మండల మరియు గ్రామ notices, ప్రజా కార్యక్రమాలు, ఆరోగ్య, విద్య, రైతు, ఉద్యోగ మరియు సామాజిక కార్యక్రమాలను చూడండి.",
    independentNotice: "ఇది స్వతంత్ర ప్రజా సహాయ వేదిక; ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    unavailable: "సమాచారం ప్రస్తుతం అందుబాటులో లేదు. దయచేసి అధికారిక వెబ్‌సైట్‌ను సందర్శించండి.",
    search: "వెతకండి",
    searchPlaceholder: "శీర్షిక లేదా కార్యక్రమం",
    category: "వర్గం",
    allCategories: "అన్ని వర్గాలు",
    date: "తేదీ",
    allDates: "అన్ని తేదీలు",
    mandal: "మండలం",
    allMandals: "అన్ని మండలాలు",
    village: "గ్రామం",
    villagePlaceholder: "గ్రామం పేరు",
    district: "జిల్లా",
    department: "శాఖ",
    publishedAt: "ప్రచురించిన తేదీ",
    additionalPhotos: "అదనపు చిత్రాలు",
    officialSource: "అధికారిక మూలం",
    readMore: "మరింత చదవండి",
    back: "వార్తలకు తిరిగి వెళ్లండి",
    pageOf: "లో",
    previous: "మునుపటి",
    next: "తదుపరి",
    illustration: "చిత్రాత్మక దృశ్యం",
    detailsUnavailable: "ఈ వార్త ప్రస్తుతం అందుబాటులో లేదు.",
    noEvents: "ప్రస్తుతం ధృవీకరించిన వార్తలు లేదా కార్యక్రమాలు లేవు.",
    refresh: "నవీకరించు",
    notifications: "నోటిఫికేషన్ కేంద్రం",
    notificationHint: "ధృవీకరించిన వార్తలు లేదా ప్రతి స్థితులు ఇక్కడ జతచేయబడుతాయి.",
    latest: "తాజా",
    eventDate: "కార్యక్రమ తేదీ",
    venue: "స్థలం",
    organizer: "నిర్వాహకులు",
    source: "మూలం",
    lastVerified: "చివరి ధృవీకరణ",
    officialLink: "అధికారిక లింకు",
    notVerified: "ఇంకా ధృవీకరించలేదు",
    noNotifications: "ప్రస్తుతం ధృవీకరించిన నోటిఫికేషన్లు లేవు.",
    officialUpdates: "అధికారిక జిల్లా వెబ్‌సైట్ తాజా సమాచారం",
    officialUpdatesHint: "జిల్లా అధికారిక వెబ్‌సైట్‌లో జాబితా చేసిన నోటీసులు మాత్రమే. అక్కడ ప్రచురించని తేదీలను మేము చూపించము.",
    officialUpdatesError: "అధికారిక జిల్లా వెబ్‌సైట్ తాజా సమాచారాన్ని పొందలేకపోయాము. కొంతసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.",
    officialUpdatesStale: "అధికారిక వెబ్‌సైట్‌ను ప్రస్తుతం నవీకరించలేకపోయాము. చివరిగా పొందిన సమాచారం చూపిస్తున్నాము.",
    noOfficialUpdates: "ప్రస్తుతం అధికారిక వెబ్‌సైట్‌లో నోటీసులు లేవు.",
    complaintStatus: "ఫిర్యాదు స్థితి",
    categories: {
      district:"జిల్లా notices",mandal:"మండల notices",village:"గ్రామ notices",program:"ప్రభుత్వ కార్యక్రమాలు",
      health:"ఆరోగ్య",education:"విద్య",farmer:"రైతు",job:"ఉద్యోగాలు",skill:"నైపుణ్యాలు",
      cultural:"సాంస్కృతిక",sports:"క్రీడలు",community:"సమాజం",awareness:"అవగాహన",
    },
    notificationsLabels: {
      schemes:"పథకాలు",agriculture:"వ్యవసాయం",weather:"వాతావరణం",healthCamps:"ఆరోగ్య శిబిరాలు",
      jobs:"ఉద్యోగాలు",education:"విద్య",sports:"క్రీడలు",travel:"ప్రయాణం",
      villageNotices:"గ్రామ notices",complaintStatus:"ఫిర్యాదు స్థితి",
    },
  },
  en: {
    title: "News, Events & Notifications",
    subtitle: "District, mandal and village notices, public programmes and health, education, farmer, job and community events.",
    independentNotice: "This is an independent public-help platform, not a government website.",
    unavailable: "Information currently unavailable. Please visit the official website.",
    search: "Search",
    searchPlaceholder: "Title or event",
    category: "Category",
    allCategories: "All categories",
    date: "Date",
    allDates: "All dates",
    mandal: "Mandal",
    allMandals: "All mandals",
    village: "Village",
    villagePlaceholder: "Village name",
    district: "District",
    department: "Department",
    publishedAt: "Published",
    additionalPhotos: "Additional photos",
    officialSource: "Official source",
    readMore: "Read more",
    back: "Back to news",
    pageOf: "of",
    previous: "Previous",
    next: "Next",
    illustration: "Illustration",
    detailsUnavailable: "This news item is currently unavailable.",
    noEvents: "There are no verified news items or events at the moment.",
    refresh: "Refresh",
    notifications: "Notification centre",
    notificationHint: "Verified updates and status items appear here.",
    latest: "Latest",
    eventDate: "Event date",
    venue: "Venue",
    organizer: "Organizer",
    source: "Source",
    lastVerified: "Last verified",
    officialLink: "Official link",
    notVerified: "Not yet verified",
    noNotifications: "No verified notifications are currently available.",
    officialUpdates: "Official district website updates",
    officialUpdatesHint: "Notices listed on the district website. Dates are shown only when the source publishes them.",
    officialUpdatesError: "Could not load current updates from the official district website. Please try again shortly.",
    officialUpdatesStale: "The official website could not be refreshed. Showing the last successfully fetched notices.",
    noOfficialUpdates: "There are no notices currently listed on the official district website.",
    complaintStatus: "Complaint status",
    categories: {
      district:"District notices",mandal:"Mandal notices",village:"Village notices",program:"Government programmes",
      health:"Health",education:"Education",farmer:"Farmer",job:"Jobs",skill:"Skills",
      cultural:"Cultural",sports:"Sports",community:"Community",awareness:"Awareness",
    },
    notificationsLabels: {
      schemes:"Schemes",agriculture:"Agriculture",weather:"Weather",healthCamps:"Health camps",
      jobs:"Jobs",education:"Education",sports:"Sports",travel:"Travel",
      villageNotices:"Village notices",complaintStatus:"Complaint status",
    },
  },
  hi: {
    title: "समाचार, कार्यक्रम और सूचनाएँ",
    subtitle: "जिला, मंडल और गाँव की सूचनाएँ, सार्वजनिक कार्यक्रम और स्वास्थ्य, शिक्षा, किसान, नौकरी तथा सामुदायिक कार्यक्रम देखें।",
    independentNotice: "यह एक स्वतंत्र सार्वजनिक सहायता मंच है, सरकारी वेबसाइट नहीं।",
    unavailable: "जानकारी अभी उपलब्ध नहीं है। कृपया आधिकारिक वेबसाइट पर जाएँ।",
    search: "खोजें",
    searchPlaceholder: "शीर्षक या कार्यक्रम",
    category: "श्रेणी",
    allCategories: "सभी श्रेणियाँ",
    date: "तिथि",
    allDates: "सभी तिथियाँ",
    mandal: "मंडल",
    allMandals: "सभी मंडल",
    village: "गाँव",
    villagePlaceholder: "गाँव का नाम",
    district: "जिला",
    department: "विभाग",
    publishedAt: "प्रकाशित",
    additionalPhotos: "अतिरिक्त तस्वीरें",
    officialSource: "आधिकारिक स्रोत",
    readMore: "और पढ़ें",
    back: "समाचार पर वापस जाएँ",
    pageOf: "में से",
    previous: "पिछला",
    next: "अगला",
    illustration: "चित्रात्मक दृश्य",
    detailsUnavailable: "यह समाचार अभी उपलब्ध नहीं है।",
    noEvents: "इस समय कोई सत्यापित समाचार या कार्यक्रम नहीं है।",
    refresh: "रीफ़्रेश",
    notifications: "सूचना केंद्र",
    notificationHint: "सत्यापित अपडेट और स्थिति आइटम यहाँ दिखाई देंगे।",
    latest: "ताज़ा",
    eventDate: "कार्यक्रम तिथि",
    venue: "स्थान",
    organizer: "आयोजक",
    source: "स्रोत",
    lastVerified: "अंतिम सत्यापन",
    officialLink: "आधिकारिक लिंक",
    notVerified: "अभी सत्यापित नहीं",
    noNotifications: "इस समय कोई सत्यापित सूचना उपलब्ध नहीं है।",
    officialUpdates: "आधिकारिक जिला वेबसाइट के अपडेट",
    officialUpdatesHint: "जिला वेबसाइट पर सूचीबद्ध सूचनाएँ। तारीखें केवल तभी दिखाई जाती हैं जब स्रोत उन्हें प्रकाशित करता है।",
    officialUpdatesError: "आधिकारिक जिला वेबसाइट से वर्तमान अपडेट नहीं मिल सके। कृपया थोड़ी देर बाद फिर प्रयास करें।",
    officialUpdatesStale: "आधिकारिक वेबसाइट को रीफ़्रेश नहीं किया जा सका। पिछली बार सफलतापूर्वक प्राप्त सूचनाएँ दिखाई जा रही हैं।",
    noOfficialUpdates: "आधिकारिक जिला वेबसाइट पर अभी कोई सूचना सूचीबद्ध नहीं है।",
    complaintStatus: "शिकायत स्थिति",
    categories: {
      district:"जिला सूचना",mandal:"मंडल सूचना",village:"गाँव सूचना",program:"सरकारी कार्यक्रम",
      health:"स्वास्थ्य",education:"शिक्षा",farmer:"किसान",job:"नौकरी",skill:"कौशल",
      cultural:"सांस्कृतिक",sports:"खेल",community:"सामुदायिक",awareness:"जागरूकता",
    },
    notificationsLabels: {
      schemes:"योजनाएँ",agriculture:"कृषि",weather:"मौसम",healthCamps:"स्वास्थ्य शिविर",
      jobs:"नौकरी",education:"शिक्षा",sports:"खेल",travel:"यात्रा",
      villageNotices:"गाँव सूचना",complaintStatus:"शिकायत स्थिति",
    },
  },
};
