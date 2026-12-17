import type { EducationCategory } from "../data/educationRecords";

export type EducationLanguage = "te" | "en" | "hi";

interface EducationCopy {
  title: string;
  subtitle: string;
  loading: string;
  loadError: string;
  institutionsTitle: string;
  institutionsHint: string;
  scholarshipsTitle: string;
  scholarshipsHint: string;
  search: string;
  mandalFilter: string;
  allMandals: string;
  tabs: Record<EducationCategory, string>;
  noInstitutions: string;
  noScholarships: string;
  recordDetails: string;
  type: string;
  location: string;
  details: string;
  contact: string;
  contactNotProvided: string;
  eligibility: string;
  benefit: string;
  source: string;
  suppliedDate: string;
  sourceNotice: string;
  apply: string;
  close: string;
}

export const educationCopy: Record<EducationLanguage, EducationCopy> = {
  te: {
    title: "విద్య మరియు స్కాలర్‌షిప్స్",
    subtitle: "అల్లూరి సీతారామరాజు జిల్లా విద్యాసంస్థలు మరియు విద్యార్థి ఆర్థిక సహాయ సమాచారం.",
    loading: "విద్యా వివరాలు లోడ్ అవుతున్నాయి…",
    loadError: "విద్యా వివరాలు లోడ్ కాలేదు. మళ్లీ ప్రయత్నించండి.",
    institutionsTitle: "పాఠశాలలు, కళాశాలలు & వసతిగృహాలు",
    institutionsHint: "వర్గం, మండలం ద్వారా చూడండి లేదా పేరు/వివరాలతో వెతకండి.",
    scholarshipsTitle: "స్కాలర్‌షిప్‌లు",
    scholarshipsHint: "అర్హత, ప్రయోజనం మరియు దరఖాస్తు మూలాలను పరిశీలించండి.",
    search: "సంస్థలు లేదా స్కాలర్‌షిప్‌లను వెతకండి",
    mandalFilter: "మండలం",
    allMandals: "అన్ని మండలాలు",
    tabs: {
      schools: "పాఠశాలలు",
      colleges: "కళాశాలలు",
      hostels: "వసతిగృహాలు & రెసిడెన్షియల్ పాఠశాలలు",
    },
    noInstitutions: "ఈ ఎంపికలకు సరిపోయే సంస్థలు లేవు.",
    noScholarships: "ఈ వెతుకులాటకు సరిపోయే స్కాలర్‌షిప్‌లు లేవు.",
    recordDetails: "వివరాలు",
    type: "రకం",
    location: "ప్రాంతం",
    details: "వివరాలు",
    contact: "సంప్రదింపు",
    contactNotProvided: "సంప్రదింపు వివరాలు అందించలేదు.",
    eligibility: "అర్హత",
    benefit: "ప్రయోజనం / మొత్తం",
    source: "అధికారిక మూలం",
    suppliedDate: "జాబితాలో తెలిపిన తేదీ",
    sourceNotice: "ఈ వివరాలు అందించిన జాబితా ఆధారంగా ఉన్నాయి; అధికారిక మూలాలతో స్వతంత్రంగా ధృవీకరించలేదు. దరఖాస్తుకు ముందు తాజా నిబంధనలు, అర్హత, మొత్తాలను అధికారిక పోర్టల్‌లో నిర్ధారించండి.",
    apply: "దరఖాస్తు / అర్హత పరిశీలన",
    close: "మూసివేయండి",
  },
  en: {
    title: "Education and Scholarships",
    subtitle: "Education institutions and student financial-support information for Alluri Sitharama Raju District.",
    loading: "Loading education records…",
    loadError: "Education records could not be loaded. Please try again.",
    institutionsTitle: "Schools, Colleges & Hostels",
    institutionsHint: "Browse by category and mandal, or search names and details.",
    scholarshipsTitle: "Scholarships",
    scholarshipsHint: "Review eligibility, benefits and application sources.",
    search: "Search institutions or scholarships",
    mandalFilter: "Mandal",
    allMandals: "All Mandals",
    tabs: {
      schools: "Schools",
      colleges: "Colleges",
      hostels: "Hostels & Residential Schools",
    },
    noInstitutions: "No institutions match these filters.",
    noScholarships: "No scholarships match this search.",
    recordDetails: "Details",
    type: "Type",
    location: "Location",
    details: "Details",
    contact: "Contact",
    contactNotProvided: "Contact details were not provided.",
    eligibility: "Eligibility",
    benefit: "Benefit / Amount",
    source: "Official source",
    suppliedDate: "Date stated in supplied list",
    sourceNotice: "Details are based on the supplied list and have not been independently verified against official sources. Confirm current rules, eligibility and amounts on the official portal before applying.",
    apply: "Apply / Check Eligibility",
    close: "Close",
  },
  hi: {
    title: "शिक्षा और छात्रवृत्तियाँ",
    subtitle: "अल्लूरी सीताराम राजू जिले के शिक्षण संस्थानों और छात्र सहायता की जानकारी।",
    loading: "शिक्षा रिकॉर्ड लोड हो रहे हैं…",
    loadError: "शिक्षा रिकॉर्ड लोड नहीं हो सके। फिर प्रयास करें।",
    institutionsTitle: "विद्यालय, कॉलेज और छात्रावास",
    institutionsHint: "श्रेणी और मंडल से देखें या नाम/विवरण खोजें।",
    scholarshipsTitle: "छात्रवृत्तियाँ",
    scholarshipsHint: "पात्रता, लाभ और आवेदन स्रोत देखें।",
    search: "संस्थान या छात्रवृत्ति खोजें",
    mandalFilter: "मंडल",
    allMandals: "सभी मंडल",
    tabs: {
      schools: "विद्यालय",
      colleges: "कॉलेज",
      hostels: "छात्रावास और आवासीय विद्यालय",
    },
    noInstitutions: "इन फ़िल्टर से मेल खाते संस्थान नहीं मिले।",
    noScholarships: "इस खोज से छात्रवृत्तियाँ नहीं मिलीं।",
    recordDetails: "विवरण",
    type: "प्रकार",
    location: "स्थान",
    details: "विवरण",
    contact: "संपर्क",
    contactNotProvided: "संपर्क विवरण उपलब्ध नहीं कराए गए।",
    eligibility: "पात्रता",
    benefit: "लाभ / राशि",
    source: "आधिकारिक स्रोत",
    suppliedDate: "दी गई सूची में बताई तारीख",
    sourceNotice: "यह जानकारी दी गई सूची पर आधारित है और आधिकारिक स्रोतों से स्वतंत्र रूप से सत्यापित नहीं है। आवेदन से पहले आधिकारिक पोर्टल पर वर्तमान नियम, पात्रता और राशि की पुष्टि करें।",
    apply: "आवेदन / पात्रता जाँचें",
    close: "बंद करें",
  },
};
