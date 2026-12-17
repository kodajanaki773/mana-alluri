export type CommunityLanguage = "te" | "en" | "hi";
export type CommunityAudienceId = "women" | "youth" | "seniors" | "disability";

export interface CommunitySupportCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  unavailable: string;
  search: string;
  searchPlaceholder: string;
  audienceTitle: string;
  categoryTitle: string;
  mandalTitle: string;
  allMandals: string;
  allCategories: string;
  verifiedOnly: string;
  sourceLabel: string;
  updatedLabel: string;
  statusLabel: string;
  notVerified: string;
  officialLink: string;
  documents: string;
  guidanceTitle: string;
  guidance: string;
  privacy: string;
  audiences: Record<CommunityAudienceId, { title: string; description: string }>;
  categories: Record<string, string>;
}

export const communitySupportCopy: Record<CommunityLanguage, CommunitySupportCopy> = {
  te: {
    title: "మహిళలు, యువత, పెద్దలు & వైకల్య సహాయం",
    subtitle: "స్వయం సహాయక సంఘాలు, నైపుణ్యాలు, స్థానిక ఉపాధి, వృత్తి మార్గదర్శకం, చదువు, పరీక్ష సమాచారం మరియు ప్రత్యేక సహాయానికి మార్గదర్శకం.",
    independentNotice: "ఇది స్వతంత్ర ప్రజా సహాయ వేదిక; ప్రభుత్వ వెబ్‌సైట్ కాదు. అర్హత లేదా సహాయం హామీ ఇవ్వబడదు.",
    unavailable: "సమాచారం ప్రస్తుతం అందుబాటులో లేదు. దయచేసి అధికారిక వెబ్‌సైట్‌ను సందర్శించండి.",
    search: "వెతకండి",
    searchPlaceholder: "నైపుణ్యం, ఉపాధి లేదా సహాయం",
    audienceTitle: "సమూహం",
    categoryTitle: "వర్గం",
    mandalTitle: "మండలం",
    allMandals: "అన్ని మండలాలు",
    allCategories: "అన్ని వర్గాలు",
    verifiedOnly: "ధృవీకరించిన సమాచారం మాత్రమే",
    sourceLabel: "మూలం",
    updatedLabel: "చివరి నవీకరణ",
    statusLabel: "స్థితి",
    notVerified: "ఇంకా ధృవీకరించలేదు",
    officialLink: "అధికారిక లింకు",
    documents: "పత్రాల చెక్‌లిస్టు",
    guidanceTitle: "ప్రాథమిక మార్గదర్శకం",
    guidance: "కేంద్ర లేదా రాష్ట్ర సేవలకు సంబంధించిన పత్రాలు, అర్హతలు, తేదీలు లేదా ఫలితాలను ఈ పేజీలో ఊహించవద్దు. సంబంధిత అధికారిక కార్యాలయం లేదా వెబ్‌సైట్‌లో ధృవీకరించండి.",
    privacy: "ఆధార్ లేదా బ్యాంకు వివరాలను ఈ వేదికకు పంపవద్దు.",
    audiences: {
      women: { title: "మహిళలకు", description: "స్వయం సహాయక సంఘాలు, మహిళా సంక్షేమం, విన్యాసం, ఉపాధి మరియు విద్య సహాయం కోసం చూడండి." },
      youth: { title: "యువతకు", description: "నైపుణ్యాలు, ఉచిత అభ్యాసం, పరీక్ష సమాచారం, వృత్తి మార్గదర్శకం, ఉద్యోగాలు మరియు జాబ్ ఫేర్‌ల కోసం చూడండి." },
      seniors: { title: "పెద్దలకు", description: "పెన్షన్, ఆరోగ్యమైన వృద్ధాప్య మార్గదర్శనం మరియు స్థానిక పెద్దలకు సహాయ సేవలను కనుగొనండి." },
      disability: { title: "వైకల్య సహాయం", description: "వైకల్య సంక్షేమం, ప్రవేశం, నైపుణ్యాలు మరియు స్థానిక సహాయ మార్గదర్శకాన్ని కనుగొనండి." },
    },
    categories: {
      groups: "స్వయం సహాయక సంఘాలు",
      schemes: "సంక్షేమ పథకాలు",
      skills: "నైపుణ్యాలు",
      entrepreneurship: "వృత్తి ప్రారంభం",
      jobs: "స్థానిక ఉద్యోగాలు",
      scholarships: "స్కాలర్‌షిప్స్",
      learning: "ఉచిత అభ్యాసం",
      exams: "పరీక్ష సమాచారం",
      fairs: "జాబ్ ఫేర్‌లు",
      senior: "పెద్దల సహాయం",
      disability: "వైకల్య సహాయం",
    },
  },
  en: {
    title: "Women, Youth, Senior Citizens & Disability",
    subtitle: "Guidance for self-help groups, welfare schemes, skills, entrepreneurship, local jobs, scholarships, free learning, examinations, job fairs and dedicated support.",
    independentNotice: "This is an independent public-help platform, not a government website. Eligibility or benefits are not guaranteed.",
    unavailable: "Information currently unavailable. Please visit the official website.",
    search: "Search",
    searchPlaceholder: "Skill, job or support",
    audienceTitle: "Audience",
    categoryTitle: "Category",
    mandalTitle: "Mandal",
    allMandals: "All mandals",
    allCategories: "All categories",
    verifiedOnly: "Verified information only",
    sourceLabel: "Source",
    updatedLabel: "Last updated",
    statusLabel: "Status",
    notVerified: "Not yet verified",
    officialLink: "Official link",
    documents: "Document checklist",
    guidanceTitle: "General guidance",
    guidance: "Do not assume documents, eligibility, dates or outcomes for Central or State services. Confirm them with the relevant official office or website.",
    privacy: "Do not send Aadhaar or bank details to this platform.",
    audiences: {
      women: { title: "Women", description: "Explore self-help groups, women's welfare, entrepreneurship, skills and local employment pathways." },
      youth: { title: "Youth", description: "Explore skills, free learning, examination information, career guidance, jobs and job fairs." },
      seniors: { title: "Senior citizens", description: "Find guidance on pensions, healthy ageing and local support services for senior citizens." },
      disability: { title: "Disability support", description: "Explore disability welfare, accessibility, skills and local assistance pathways." },
    },
    categories: {
      groups: "Self-help groups",
      schemes: "Welfare schemes",
      skills: "Skills",
      entrepreneurship: "Entrepreneurship",
      jobs: "Local jobs",
      scholarships: "Scholarships",
      learning: "Free learning",
      exams: "Exam information",
      fairs: "Job fairs",
      senior: "Senior citizen support",
      disability: "Disability support",
    },
  },
  hi: {
    title: "महिला, युवा, वरिष्ठ नागरिक और दिव्यांग सहायता",
    subtitle: "स्वयं सहायता समूह, कल्याण योजनाएँ, कौशल, उद्यमिता, स्थानीय नौकरी, छात्रवृत्ति, निःशुल्क शिक्षा, परीक्षा जानकारी, जॉब फ़ेयर और विशेष सहायता मार्गदर्शन।",
    independentNotice: "यह एक स्वतंत्र सार्वजनिक सहायता मंच है, सरकारी वेबसाइट नहीं। पात्रता या लाभ की गारंटी नहीं है।",
    unavailable: "जानकारी अभी उपलब्ध नहीं है। कृपया आधिकारिक वेबसाइट पर जाएँ।",
    search: "खोजें",
    searchPlaceholder: "कौशल, नौकरी या सहायता",
    audienceTitle: "समूह",
    categoryTitle: "श्रेणी",
    mandalTitle: "मंडल",
    allMandals: "सभी मंडल",
    allCategories: "सभी श्रेणियाँ",
    verifiedOnly: "केवल सत्यापित जानकारी",
    sourceLabel: "स्रोत",
    updatedLabel: "अंतिम अपडेट",
    statusLabel: "स्थिति",
    notVerified: "अभी सत्यापित नहीं",
    officialLink: "आधिकारिक लिंक",
    documents: "दस्तावेज़ सूची",
    guidanceTitle: "सामान्य मार्गदर्शन",
    guidance: "केंद्र या राज्य सेवाओं के लिए दस्तावेज़, पात्रता, तिथि या परिणाम अनुमानित न करें। संबंधित आधिकारिक कार्यालय या वेबसाइट से पुष्टि करें।",
    privacy: "इस मंच पर आधार या बैंक विवरण न भेजें।",
    audiences: {
      women: { title: "महिला", description: "स्वयं सहायता समूह, महिला कल्याण, उद्यमिता, कौशल और स्थानीय रोज़गार मार्ग देखें।" },
      youth: { title: "युवा", description: "कौशल, निःशुल्क शिक्षा, परीक्षा जानकारी, करियर मार्गदर्शन, नौकरी और जॉब फ़ेयर देखें।" },
      seniors: { title: "वरिष्ठ नागरिक", description: "वरिष्ठ नागरिकों के लिए पेंशन, स्वास्थ्य और स्थानीय सहायता मार्ग खोजें।" },
      disability: { title: "दिव्यांग सहायता", description: "दिव्यांग कल्याण, पहुँच, कौशल और स्थानीय सहायता मार्ग देखें।" },
    },
    categories: {
      groups: "स्वयं सहायता समूह",
      schemes: "कल्याण योजनाएँ",
      skills: "कौशल",
      entrepreneurship: "उद्यमिता",
      jobs: "स्थानीय नौकरी",
      scholarships: "छात्रवृत्ति",
      learning: "निःशुल्क शिक्षा",
      exams: "परीक्षा जानकारी",
      fairs: "जॉब फ़ेयर",
      senior: "वरिष्ठ नागरिक सहायता",
      disability: "दिव्यांग सहायता",
    },
  },
};
