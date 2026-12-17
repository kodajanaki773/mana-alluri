import type { GrievanceStatus } from "./village";
import type { VillageLanguage } from "./village";

interface AdminGrievanceCopy {
  title: string;
  subtitle: string;
  localOnly: string;
  loginHeading: string;
  email: string;
  password: string;
  signIn: string;
  signingIn: string;
  signOut: string;
  logoutError: string;
  loginError: string;
  accessDenied: string;
  loading: string;
  loadError: string;
  search: string;
  statusFilter: string;
  allStatuses: string;
  noRecords: string;
  reference: string;
  category: string;
  complaintTitle: string;
  fullName: string;
  mandal: string;
  village: string;
  description: string;
  contact: string;
  department: string;
  assignedOfficer: string;
  attachments: string;
  downloadAttachment: string;
  submittedAt: string;
  status: string;
  statusMessage: string;
  updateStatus: string;
  saving: string;
  updateError: string;
  history: string;
  previous: string;
  next: string;
  page: string;
  statusLabels: Record<GrievanceStatus, string>;
  statusMessages: Record<GrievanceStatus, string>;
}

export const adminGrievancesCopy: Record<VillageLanguage, AdminGrievanceCopy> = {
  en: {
    title: "Complaint administration",
    subtitle: "Review and update complaints stored by this application.",
    localOnly: "Server complaints, including names and contact details, are stored in this application's MongoDB and are not submitted to government authorities. On-device-only reports are not visible here.",
    loginHeading: "Authorized administrator sign-in",
    email: "Email",
    password: "Password",
    signIn: "Sign in",
    signingIn: "Signing in…",
    signOut: "Sign out",
    logoutError: "Local sign-out completed, but the server session could not be revoked.",
    loginError: "Unable to sign in. Check your credentials and administrator permissions.",
    accessDenied: "This account does not have permission to review complaints.",
    loading: "Loading complaints…",
    loadError: "Could not load complaints.",
    search: "Search reference, description or village",
    statusFilter: "Filter by status",
    allStatuses: "All statuses",
    noRecords: "No complaints match these filters.",
    reference: "Reference",
    category: "Category",
    complaintTitle: "Title",
    fullName: "Full name",
    mandal: "Mandal",
    village: "Village",
    description: "Description",
    contact: "Optional contact",
    department: "Department",
    assignedOfficer: "Assigned officer",
    attachments: "Supporting images",
    downloadAttachment: "Download",
    submittedAt: "Submitted",
    status: "Status",
    statusMessage: "Public status update (optional)",
    updateStatus: "Save status",
    saving: "Saving…",
    updateError: "Could not update the complaint status.",
    history: "Status history",
    previous: "Previous",
    next: "Next",
    page: "Page",
    statusLabels: { Submitted: "Submitted", "Under Review": "Under review", Assigned: "Assigned", "In Progress": "In progress", Resolved: "Resolved", Rejected: "Rejected" },
    statusMessages: {
      Submitted: "Your complaint is in the submitted state.",
      "Under Review": "An authorized administrator is reviewing your complaint.",
      Assigned: "The complaint was assigned for follow-up.",
      "In Progress": "Work on your complaint is in progress.",
      Resolved: "An authorized administrator marked your complaint as resolved.",
      Rejected: "An authorized administrator marked your complaint as rejected.",
    },
  },
  te: {
    title: "ఫిర్యాదుల నిర్వహణ",
    subtitle: "ఈ అప్లికేషన్‌లో నిల్వ చేసిన ఫిర్యాదులను పరిశీలించి స్థితిని నవీకరించండి.",
    localOnly: "పేరు, సంప్రదింపు వివరాలతో కూడిన సర్వర్ ఫిర్యాదులు ఈ అప్లికేషన్ MongoDBలో మాత్రమే ఉంటాయి; ప్రభుత్వ అధికారులకు పంపబడవు. పరికరంలో మాత్రమే సేవ్ చేసిన ఫిర్యాదులు ఇక్కడ కనిపించవు.",
    loginHeading: "అధికారిక నిర్వాహక లాగిన్",
    email: "ఇమెయిల్",
    password: "పాస్‌వర్డ్",
    signIn: "లాగిన్",
    signingIn: "లాగిన్ అవుతోంది…",
    signOut: "లాగౌట్",
    logoutError: "స్థానికంగా లాగౌట్ అయింది, కానీ సర్వర్ సెషన్‌ను రద్దు చేయలేకపోయాము.",
    loginError: "లాగిన్ కాలేదు. వివరాలు మరియు నిర్వాహక అనుమతులను తనిఖీ చేయండి.",
    accessDenied: "ఈ ఖాతాకు ఫిర్యాదులను పరిశీలించే అనుమతి లేదు.",
    loading: "ఫిర్యాదులు లోడ్ అవుతున్నాయి…",
    loadError: "ఫిర్యాదులను లోడ్ చేయలేకపోయాము.",
    search: "రిఫరెన్స్, వివరాలు లేదా గ్రామం వెతకండి",
    statusFilter: "స్థితి ఆధారంగా వడపోసండి",
    allStatuses: "అన్ని స్థితులు",
    noRecords: "ఈ వడపోతలకు సరిపోయే ఫిర్యాదులు లేవు.",
    reference: "రిఫరెన్స్",
    category: "వర్గం",
    complaintTitle: "శీర్షిక",
    fullName: "పూర్తి పేరు",
    mandal: "మండలం",
    village: "గ్రామం",
    description: "వివరాలు",
    contact: "ఐచ్ఛిక సంప్రదింపు",
    department: "విభాగం",
    assignedOfficer: "కేటాయించిన అధికారి",
    attachments: "ఆధార చిత్రాలు",
    downloadAttachment: "డౌన్‌లోడ్",
    submittedAt: "నమోదు తేదీ",
    status: "స్థితి",
    statusMessage: "ప్రజలకు కనిపించే స్థితి సందేశం (ఐచ్ఛికం)",
    updateStatus: "స్థితిని భద్రపరచండి",
    saving: "భద్రపరుస్తోంది…",
    updateError: "ఫిర్యాదు స్థితిని నవీకరించలేకపోయాము.",
    history: "స్థితి చరిత్ర",
    previous: "మునుపటి",
    next: "తదుపరి",
    page: "పేజీ",
    statusLabels: { Submitted: "నమోదైంది", "Under Review": "పరిశీలనలో", Assigned: "కేటాయించబడింది", "In Progress": "పని జరుగుతోంది", Resolved: "పరిష్కరించబడింది", Rejected: "తిరస్కరించబడింది" },
    statusMessages: {
      Submitted: "మీ ఫిర్యాదు నమోదు స్థితిలో ఉంది.",
      "Under Review": "అధికారిక నిర్వాహకుడు మీ ఫిర్యాదును పరిశీలిస్తున్నారు.",
      Assigned: "ఫిర్యాదు తదుపరి చర్య కోసం కేటాయించబడింది.",
      "In Progress": "మీ ఫిర్యాదుపై పని జరుగుతోంది.",
      Resolved: "అధికారిక నిర్వాహకుడు మీ ఫిర్యాదు పరిష్కరించబడిందని గుర్తించారు.",
      Rejected: "అధికారిక నిర్వాహకుడు మీ ఫిర్యాదును తిరస్కరించారు.",
    },
  },
  hi: {
    title: "शिकायत प्रशासन",
    subtitle: "इस एप्लिकेशन में संग्रहीत शिकायतों की समीक्षा करें और स्थिति अपडेट करें।",
    localOnly: "नाम और संपर्क विवरण सहित सर्वर शिकायतें केवल इस एप्लिकेशन के MongoDB में रहती हैं; वे सरकारी अधिकारियों को नहीं भेजी जातीं। केवल डिवाइस पर सहेजी गई रिपोर्ट यहाँ उपलब्ध नहीं हैं।",
    loginHeading: "अधिकृत व्यवस्थापक लॉगिन",
    email: "ईमेल",
    password: "पासवर्ड",
    signIn: "साइन इन",
    signingIn: "साइन इन हो रहा है…",
    signOut: "साइन आउट",
    logoutError: "स्थानीय साइन आउट पूरा हुआ, लेकिन सर्वर सत्र रद्द नहीं हो सका।",
    loginError: "साइन इन नहीं हुआ। विवरण और व्यवस्थापक अनुमतियाँ जाँचें।",
    accessDenied: "इस खाते को शिकायतों की समीक्षा की अनुमति नहीं है।",
    loading: "शिकायतें लोड हो रही हैं…",
    loadError: "शिकायतें लोड नहीं हो सकीं।",
    search: "संदर्भ, विवरण या गाँव खोजें",
    statusFilter: "स्थिति से फ़िल्टर करें",
    allStatuses: "सभी स्थितियाँ",
    noRecords: "इन फ़िल्टरों से मेल खाती शिकायतें नहीं हैं।",
    reference: "संदर्भ",
    category: "श्रेणी",
    complaintTitle: "शीर्षक",
    fullName: "पूरा नाम",
    mandal: "मंडल",
    village: "गाँव",
    description: "विवरण",
    contact: "वैकल्पिक संपर्क",
    department: "विभाग",
    assignedOfficer: "नियुक्त अधिकारी",
    attachments: "सहायक चित्र",
    downloadAttachment: "डाउनलोड",
    submittedAt: "जमा करने की तारीख",
    status: "स्थिति",
    statusMessage: "सार्वजनिक स्थिति संदेश (वैकल्पिक)",
    updateStatus: "स्थिति सहेजें",
    saving: "सहेजा जा रहा है…",
    updateError: "शिकायत की स्थिति अपडेट नहीं हो सकी।",
    history: "स्थिति इतिहास",
    previous: "पिछला",
    next: "अगला",
    page: "पृष्ठ",
    statusLabels: { Submitted: "जमा हुई", "Under Review": "समीक्षाधीन", Assigned: "नियुक्त", "In Progress": "प्रगति में", Resolved: "हल हुई", Rejected: "अस्वीकृत" },
    statusMessages: {
      Submitted: "आपकी शिकायत जमा स्थिति में है।",
      "Under Review": "अधिकृत व्यवस्थापक आपकी शिकायत की समीक्षा कर रहा है।",
      Assigned: "शिकायत को आगे की कार्रवाई के लिए सौंपा गया।",
      "In Progress": "आपकी शिकायत पर काम जारी है।",
      Resolved: "अधिकृत व्यवस्थापक ने आपकी शिकायत को हल चिह्नित किया है।",
      Rejected: "अधिकृत व्यवस्थापक ने आपकी शिकायत को अस्वीकृत चिह्नित किया है।",
    },
  },
};
