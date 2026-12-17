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
