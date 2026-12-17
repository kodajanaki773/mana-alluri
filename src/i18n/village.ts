export type VillageLanguage = "te" | "en" | "hi";
export type GrievanceStatus = "Submitted" | "Under Review" | "Assigned" | "In Progress" | "Resolved" | "Rejected";

interface VillageCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  dashboard: string;
  reportProblem: string;
  trackingTitle: string;
  noData: string;
  placeHeading: string;
  placeSelect: string;
  verifiedDirectorySelect: string;
  localDirectoryBadge: string;
  demoDataNotice: string;
  gpName: string;
  gpCode: string;
  villageCode: string;
  secretaryName: string;
  secretaryPhone: string;
  contactUnavailable: string;
  localSearchHint: string;
  localSearchEmpty: string;
  localSearchSelected: string;
  savedReportsTitle: string;
  noSavedReports: string;
  updated: string;
  localStorageError: string;
  enterVillageName: string;
  noVillageRecords: string;
  dashboardLocationsNote: string;
  sampleLocationLabel: string;
  customLocationLabel: string;
  verifiedLocationLabel: string;
  locationContext: string;
  dashboardSampleNotice: string;
  sampleDataBadge: string;
  viewDetails: string;
  closeDetails: string;
  reportIssue: string;
  placeSearch: string;
  searchPlaces: string;
  searchingPlaces: string;
  usePlace: string;
  geocodeNote: string;
  noPlaceMatches: string;
  loadingVillages: string;
  loadingDashboard: string;
  dashboardError: string;
  directoryUnavailable: string;
  refresh: string;
  retry: string;
  refreshing: string;
  source: string;
  lastUpdated: string;
  district: string;
  state: string;
  pinCode: string;
  coordinates: string;
  weather: string;
  loadingWeather: string;
  weatherError: string;
  humidity: string;
  windSpeed: string;
  rainProbability: string;
  forecast: string;
  projectsTitle: string;
  projectSearch: string;
  projectCategory: string;
  allCategories: string;
  projectCategoryLabels: Record<string, string>;
  projectEmpty: string;
  progress: string;
  budget: string;
  projectStatus: string;
  projectDates: string;
  reportsTitle: string;
  reportSearch: string;
  reportEmpty: string;
  complaintTitle: string;
  fullName: string;
  attachments: string;
  attachmentHint: string;
  officialChannels: string;
  officialChannelNote: string;
  officialChannelLink: string;
  department: string;
  assignedOfficer: string;
  dashboardItems: Record<string, string>;
  localOnlyDisclosure: string;
  localSavedDisclosure: string;
  saveOnDevice: string;
  category: string;
  chooseCategory: string;
  categories: Record<string, string>;
  mandal: string;
  village: string;
  description: string;
  descriptionHint: string;
  contact: string;
  contactOptional: string;
  submitComplaint: string;
  submitting: string;
  submittedSuccessfully: string;
  reference: string;
  saveReference: string;
  trackReference: string;
  trackComplaint: string;
  tracking: string;
  trackingError: string;
  submitError: string;
  status: string;
  submittedAt: string;
  statusHistory: string;
  statusLabels: Record<GrievanceStatus, string>;
}

export const villageCopy: Record<VillageLanguage, VillageCopy> = {
  te: {
    title: "నా గ్రామం & ఫిర్యాదులు",
    subtitle: "ఈ అప్లికేషన్‌లో నిల్వ చేసే గ్రామ సమస్యల ఫిర్యాదులను నమోదు చేసి ట్రాక్ చేయండి.",
    independentNotice: "ఇది స్వతంత్ర ప్రజా సహాయ వేదిక; ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    dashboard: "గ్రామ డాష్‌బోర్డ్",
    reportProblem: "సమస్యను నివేదించండి",
    trackingTitle: "ఫిర్యాదు ట్రాకింగ్",
    noData: "ధృవీకరించిన గ్రామ సమాచారం అందుబాటులో లేదు.",
    placeHeading: "గ్రామాన్ని ఎంచుకోండి",
    placeSelect: "ధృవీకరించిన గ్రామ రికార్డు",
    verifiedDirectorySelect: "స్థానిక నమూనా గ్రామాల జాబితా",
    localDirectoryBadge: "స్థానిక డెమో డైరెక్టరీ · అధికారిక LGD డేటా కాదు",
    demoDataNotice: "ఈ పేజీలోని గ్రామాలు, కోడ్‌లు, సంప్రదింపులు, మౌలిక సదుపాయ వివరాలు అన్నీ కల్పిత నమూనాలు మాత్రమే. అధికారిక రికార్డులుగా ఉపయోగించవద్దు.",
    gpName: "గ్రామ పంచాయతీ",
    gpCode: "GP కోడ్ (డెమో)",
    villageCode: "గ్రామ కోడ్ (డెమో)",
    secretaryName: "పంచాయతీ కార్యదర్శి",
    secretaryPhone: "ఫోన్",
    contactUnavailable: "ధృవీకరించిన ఫోన్ నంబరు అందుబాటులో లేదు",
    localSearchHint: "గ్రామం, GP పేరు లేదా డెమో కోడ్‌తో వెతకండి",
    localSearchEmpty: "ఈ పేరుతో సరిపోలే నమూనా గ్రామాలు లేవు.",
    localSearchSelected: "స్థానిక నమూనా గ్రామం ఎంచుకోబడింది.",
    savedReportsTitle: "ఈ పరికరంలో సేవ్ చేసిన ఫిర్యాదులు",
    noSavedReports: "ఇంకా స్థానిక ఫిర్యాదులు సేవ్ చేయలేదు.",
    updated: "స్థానిక సమాచారం నవీకరించబడింది.",
    localStorageError: "ఈ పరికరంలో డేటా చదవలేకపోయాము. బ్రౌజర్ నిల్వ సెట్టింగులను తనిఖీ చేయండి.",
    enterVillageName: "గ్రామం పేరు నమోదు చేయండి",
    noVillageRecords: "ఇంకా ధృవీకరించిన గ్రామ రికార్డులు లేవు.",
    dashboardLocationsNote: "జాబితాలోని 11 మండలాల కోసం కల్పిత నమూనా గ్రామాలు మాత్రమే.",
    sampleLocationLabel: "నమూనా ప్రదేశం",
    customLocationLabel: "మీరు నమోదు చేసిన పేరు",
    verifiedLocationLabel: "స్థానిక డెమో రికార్డు",
    locationContext: "ఎంచుకున్న ప్రదేశం",
    dashboardSampleNotice: "క్రింది వివరాలు UI డెమో కోసం కల్పించినవి; నిజమైన గ్రామానికి చెందిన గణాంకాలు కావు.",
    sampleDataBadge: "డెమో మాత్రమే · నిజమైన డేటా కాదు",
    viewDetails: "వివరాలు చూడండి",
    closeDetails: "వివరాలను మూసివేయండి",
    reportIssue: "సమస్యను నివేదించండి",
    placeSearch: "స్థానిక గ్రామ డేటాలో వెతకండి",
    searchPlaces: "గ్రామాలను వెతకండి",
    searchingPlaces: "వెతుకుతోంది…",
    usePlace: "ఈ గ్రామాన్ని ఎంచుకోండి",
    geocodeNote: "శోధన ఈ పేజీలోని స్థానిక డెమో డేటాపైనే పనిచేస్తుంది; ఇంటర్నెట్ లేదా API అవసరం లేదు.",
    noPlaceMatches: "సరిపోలే స్థానిక నమూనా గ్రామాలు లేవు.",
    loadingVillages: "స్థానిక డెమో డైరెక్టరీ సిద్ధంగా ఉంది.",
    loadingDashboard: "స్థానిక గ్రామ సమాచారం చూపిస్తోంది…",
    dashboardError: "స్థానిక గ్రామ సమాచారాన్ని చూపలేకపోయాము.",
    directoryUnavailable: "స్థానిక డెమో డేటా అందుబాటులో లేదు.",
    refresh: "స్థానిక సమాచారం రిఫ్రెష్ చేయండి",
    retry: "మళ్లీ ప్రయత్నించండి",
    refreshing: "నవీకరిస్తోంది…",
    source: "మూలం",
    lastUpdated: "చివరిగా నవీకరించిన సమయం",
    district: "జిల్లా",
    state: "రాష్ట్రం",
    pinCode: "పిన్ కోడ్",
    coordinates: "అక్షాంశం / రేఖాంశం",
    weather: "వాతావరణం",
    loadingWeather: "వాతావరణ సమాచారం లోడ్ అవుతోంది…",
    weatherError: "వాతావరణ సమాచారాన్ని పొందలేకపోయాము.",
    humidity: "తేమ",
    windSpeed: "గాలి వేగం",
    rainProbability: "వర్షం అవకాశం",
    forecast: "7 రోజుల వాతావరణ సూచన",
    projectsTitle: "గ్రామ అభివృద్ధి ప్రాజెక్టులు",
    projectSearch: "ప్రాజెక్టులను వెతకండి",
    projectCategory: "ప్రాజెక్టు వర్గం",
    allCategories: "అన్ని వర్గాలు",
    projectCategoryLabels: {
      "All": "అన్ని కేటగిరీలు",
      "Roads & Connectivity": "రోడ్లు & రవాణా సౌకర్యాలు",
      "Drinking Water & Sanitation": "తాగునీరు & పారిశుద్ధ్యం",
      "Education & Schools": "విద్య & పాఠశాలలు",
      "Health & Hospitals": "ఆరోగ్యం & ఆసుపత్రులు",
      "Agriculture & Irrigation": "వ్యవసాయం & నీటిపారుదల",
      "Electricity & Street Lights": "విద్యుత్ & వీధి దీపాలు",
      "Housing & Welfare": "గృహ నిర్మాణం & సంక్షేమం",
    },
    projectEmpty: "ఈ గ్రామానికి ధృవీకరించిన ప్రాజెక్టులు అందుబాటులో లేవు.",
    progress: "పురోగతి",
    budget: "ధృవీకరించిన బడ్జెట్",
    projectStatus: "స్థితి",
    projectDates: "ప్రారంభం / అంచనా పూర్తి",
    reportsTitle: "నివేదించిన గ్రామ సమస్యలు",
    reportSearch: "సమస్యలను వెతకండి",
    reportEmpty: "ధృవీకరించిన గ్రామ సమస్యల నివేదికలు అందుబాటులో లేవు.",
    complaintTitle: "ఫిర్యాదు శీర్షిక",
    fullName: "పూర్తి పేరు",
    attachments: "ఆధార చిత్రాలు",
    attachmentHint: "గరిష్ఠంగా 3 JPEG, PNG లేదా WebP చిత్రాలు; ఒక్కొక్కటి 2 MB లోపు.",
    officialChannels: "అధికారిక ఫిర్యాదు మార్గం",
    officialChannelNote: "ఈ అప్లికేషన్ ఫిర్యాదును ప్రభుత్వ అధికారులకు పంపదు. అవసరమైన ప్రభుత్వ విభాగాన్ని అధికారిక పోర్టల్‌లో ఎంచుకోండి.",
    officialChannelLink: "భారత ప్రభుత్వ CPGRAMS పోర్టల్",
    department: "విభాగం",
    assignedOfficer: "కేటాయించిన అధికారి",
    dashboardItems: {
      water: "నీరు",
      roads: "రోడ్లు",
      electricity: "విద్యుత్",
      schools: "పాఠశాలలు",
      health: "ఆరోగ్య కేంద్రాలు",
      sanitation: "పరిశుభ్రత",
      centres: "సేవా కేంద్రాలు",
      projects: "ప్రాజెక్టులు",
      reported: "నివేదించిన సమస్యలు",
    },
    localOnlyDisclosure: "పేరు, ఫోన్ నంబర్ సహా ఫిర్యాదు ఈ బ్రౌజర్‌లోని localStorageలో మాత్రమే సేవ్ అవుతుంది; సర్వర్‌కు లేదా ప్రభుత్వ అధికారులకు పంపబడదు. ట్రాకింగ్ రిఫరెన్స్‌ను భద్రపరచండి.",
    localSavedDisclosure: "ఈ ఫిర్యాదు వివరాలు ఈ బ్రౌజర్‌లో మాత్రమే భద్రపరచబడ్డాయి; జోడించిన చిత్రాలు సేవ్ కావు. సర్వర్‌కు లేదా ప్రభుత్వ అధికారులకు పంపబడలేదు; ఈ పరికరంలోనే ట్రాక్ చేయండి.",
    saveOnDevice: "ఈ పరికరంలో మాత్రమే సేవ్ చేయండి",
    category: "సమస్య వర్గం",
    chooseCategory: "వర్గాన్ని ఎంచుకోండి",
    categories: { Water: "తాగునీరు", Roads: "రోడ్లు & రవాణా", Electricity: "విద్యుత్", Drainage: "మురుగునీటి పారుదల", Sanitation: "పరిశుభ్రత", Education: "విద్య", Health: "ఆరోగ్యం / PHC", "Ration/Pension": "రేషన్ / పెన్షన్", "Website Feedback": "వెబ్‌సైట్ అభిప్రాయం", Other: "ఇతర" },
    mandal: "మండలం",
    village: "గ్రామం",
    description: "సమస్య వివరాలు",
    descriptionHint: "ఆధార్, బ్యాంక్ లేదా ఇతర సున్నితమైన వ్యక్తిగత వివరాలను నమోదు చేయవద్దు.",
    contact: "సంప్రదింపు ఫోన్ నంబర్",
    contactOptional: "తప్పనిసరి; ఈ బ్రౌజర్‌లో మాత్రమే నిల్వ అవుతుంది.",
    submitComplaint: "ఫిర్యాదును నమోదు చేయండి",
    submitting: "నమోదు చేస్తోంది…",
    submittedSuccessfully: "ఫిర్యాదు ఈ అప్లికేషన్‌లో నమోదు చేయబడింది. ఇది ప్రభుత్వ అధికారులకు పంపబడలేదు.",
    reference: "ఫిర్యాదు రిఫరెన్స్",
    saveReference: "స్థితిని తెలుసుకోవడానికి ఈ రిఫరెన్స్‌ను భద్రపరచండి.",
    trackReference: "ఫిర్యాదు రిఫరెన్స్",
    trackComplaint: "ఫిర్యాదును ట్రాక్ చేయండి",
    tracking: "స్థితిని తనిఖీ చేస్తోంది…",
    trackingError: "ఈ రిఫరెన్స్‌తో ఫిర్యాదు కనుగొనబడలేదు.",
    submitError: "ఫిర్యాదును నమోదు చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.",
    status: "స్థితి",
    submittedAt: "నమోదు చేసిన తేదీ",
    statusHistory: "స్థితి చరిత్ర",
    statusLabels: { Submitted: "నమోదైంది", "Under Review": "పరిశీలనలో", Assigned: "కేటాయించబడింది", "In Progress": "పని జరుగుతోంది", Resolved: "పరిష్కరించబడింది", Rejected: "తిరస్కరించబడింది" },
  },
  en: {
    title: "My Village & Grievances",
    subtitle: "Submit and track village issue reports stored within this application.",
    independentNotice: "This is an independent public-help platform, not a government website.",
    dashboard: "Village dashboard",
    reportProblem: "Report a problem",
    trackingTitle: "Complaint tracking",
    noData: "Verified village information is currently unavailable.",
    placeHeading: "Choose your village",
    placeSelect: "Verified village record",
    verifiedDirectorySelect: "Local demo village list",
    localDirectoryBadge: "Local demo directory · not official LGD data",
    demoDataNotice: "All village names, codes, contacts, and infrastructure details on this page are fictional demo data. Do not use them as official records.",
    gpName: "Gram Panchayat",
    gpCode: "GP code (demo)",
    villageCode: "Village code (demo)",
    secretaryName: "Panchayat secretary",
    secretaryPhone: "Phone",
    contactUnavailable: "No verified phone number is available",
    localSearchHint: "Search by village, GP name, or demo code",
    localSearchEmpty: "No demo villages match that search.",
    localSearchSelected: "Local demo village selected.",
    savedReportsTitle: "Reports saved on this device",
    noSavedReports: "No local reports have been saved yet.",
    updated: "Local information updated.",
    localStorageError: "Could not read data on this device. Check your browser storage settings.",
    enterVillageName: "Enter a village name",
    noVillageRecords: "No local village records are available.",
    dashboardLocationsNote: "Fictional demo villages are provided for the eleven listed mandals.",
    sampleLocationLabel: "sample place",
    customLocationLabel: "custom name",
    verifiedLocationLabel: "local demo record",
    locationContext: "Selected place",
    dashboardSampleNotice: "The details below are fictional UI demo values; they are not statistics for the selected real village.",
    sampleDataBadge: "Demo only · not real data",
    viewDetails: "View details",
    closeDetails: "Close details",
    reportIssue: "Report an issue",
    placeSearch: "Search local village data",
    searchPlaces: "Search villages",
    searchingPlaces: "Searching…",
    usePlace: "Select this village",
    geocodeNote: "Search runs only against this page's local demo data; no internet or API is required.",
    noPlaceMatches: "No matching local demo villages were found.",
    loadingVillages: "Local demo directory is ready.",
    loadingDashboard: "Showing local village information…",
    dashboardError: "Could not show local village information.",
    directoryUnavailable: "Local demo data is unavailable.",
    refresh: "Refresh local data",
    retry: "Retry",
    refreshing: "Updating…",
    source: "Source",
    lastUpdated: "Last updated",
    district: "District",
    state: "State",
    pinCode: "PIN code",
    coordinates: "Latitude / longitude",
    weather: "Weather",
    loadingWeather: "Loading weather…",
    weatherError: "Could not load weather information.",
    humidity: "Humidity",
    windSpeed: "Wind speed",
    rainProbability: "Rain probability",
    forecast: "7-day forecast",
    projectsTitle: "Village development projects",
    projectSearch: "Search projects",
    projectCategory: "Project category",
    allCategories: "All categories",
    projectCategoryLabels: {
      "All": "All Categories",
      "Roads & Connectivity": "Roads & Connectivity",
      "Drinking Water & Sanitation": "Drinking Water & Sanitation",
      "Education & Schools": "Education & Schools",
      "Health & Hospitals": "Health & Hospitals",
      "Agriculture & Irrigation": "Agriculture & Irrigation",
      "Electricity & Street Lights": "Electricity & Street Lights",
      "Housing & Welfare": "Housing & Welfare",
    },
    projectEmpty: "No verified projects are available for this village.",
    progress: "Progress",
    budget: "Verified budget",
    projectStatus: "Status",
    projectDates: "Start / expected completion",
    reportsTitle: "Reported village problems",
    reportSearch: "Search reports",
    reportEmpty: "No verified village problem reports are available.",
    complaintTitle: "Complaint title",
    fullName: "Full name",
    attachments: "Supporting images",
    attachmentHint: "Up to 3 JPEG, PNG, or WebP images; each under 2 MB.",
    officialChannels: "Official grievance channel",
    officialChannelNote: "This application does not send complaints to government authorities. Choose the appropriate government department on its official portal.",
    officialChannelLink: "Government of India CPGRAMS portal",
    department: "Department",
    assignedOfficer: "Assigned officer",
    dashboardItems: {
      water: "Water",
      roads: "Roads",
      electricity: "Electricity",
      schools: "Schools",
      health: "Health centres",
      sanitation: "Sanitation",
      centres: "Service centres",
      projects: "Projects",
      reported: "Reported problems",
    },
    localOnlyDisclosure: "The complaint, including your name and phone number, is saved only in this browser's local storage; it is not sent to a server or government authority. Keep the tracking reference private.",
    localSavedDisclosure: "This report's text is saved in this browser only; attached images are not saved. It was not sent to a server or government authority; track it on this device.",
    saveOnDevice: "Save on this device only",
    category: "Issue category",
    chooseCategory: "Choose a category",
    categories: { Water: "Drinking Water", Roads: "Roads & Transport", Electricity: "Electricity", Drainage: "Drainage", Sanitation: "Sanitation", Education: "Education", Health: "Health / PHC", "Ration/Pension": "Ration / Pension", "Website Feedback": "Website Feedback", Other: "Other" },
    mandal: "Mandal",
    village: "Village",
    description: "Describe the issue",
    descriptionHint: "Do not include Aadhaar, bank, or other sensitive personal information.",
    contact: "Contact phone number",
    contactOptional: "Required; stored only in this browser.",
    submitComplaint: "Submit complaint",
    submitting: "Submitting…",
    submittedSuccessfully: "Complaint stored in this application. It has not been submitted to government authorities.",
    reference: "Complaint reference",
    saveReference: "Save this reference to check for status updates.",
    trackReference: "Complaint reference",
    trackComplaint: "Track complaint",
    tracking: "Checking status…",
    trackingError: "No complaint was found for this reference.",
    submitError: "The complaint could not be submitted. Please try again.",
    status: "Status",
    submittedAt: "Submitted",
    statusHistory: "Status history",
    statusLabels: { Submitted: "Submitted", "Under Review": "Under review", Assigned: "Assigned", "In Progress": "In progress", Resolved: "Resolved", Rejected: "Rejected" },
  },
  hi: {
    title: "मेरा गाँव और शिकायतें",
    subtitle: "इस एप्लिकेशन में संग्रहीत गाँव की समस्याओं की शिकायतें जमा करें और ट्रैक करें।",
    independentNotice: "यह एक स्वतंत्र सार्वजनिक सहायता मंच है, सरकारी वेबसाइट नहीं।",
    dashboard: "गाँव डैशबोर्ड",
    reportProblem: "समस्या रिपोर्ट करें",
    trackingTitle: "शिकायत ट्रैकिंग",
    noData: "सत्यापित गाँव की जानकारी अभी उपलब्ध नहीं है।",
    placeHeading: "अपना गाँव चुनें",
    placeSelect: "सत्यापित गाँव रिकॉर्ड",
    verifiedDirectorySelect: "स्थानीय डेमो गाँव सूची",
    localDirectoryBadge: "स्थानीय डेमो निर्देशिका · आधिकारिक LGD डेटा नहीं",
    demoDataNotice: "इस पृष्ठ के सभी गाँव, कोड, संपर्क और बुनियादी ढाँचे के विवरण काल्पनिक डेमो डेटा हैं। इन्हें आधिकारिक रिकॉर्ड न मानें।",
    gpName: "ग्राम पंचायत",
    gpCode: "GP कोड (डेमो)",
    villageCode: "गाँव कोड (डेमो)",
    secretaryName: "पंचायत सचिव",
    secretaryPhone: "फ़ोन",
    contactUnavailable: "सत्यापित फ़ोन नंबर उपलब्ध नहीं है",
    localSearchHint: "गाँव, GP नाम या डेमो कोड से खोजें",
    localSearchEmpty: "इस खोज से कोई डेमो गाँव मेल नहीं खाता।",
    localSearchSelected: "स्थानीय डेमो गाँव चुना गया।",
    savedReportsTitle: "इस डिवाइस पर सेव की गई शिकायतें",
    noSavedReports: "अभी तक कोई स्थानीय शिकायत सेव नहीं की गई।",
    updated: "स्थानीय जानकारी अपडेट की गई।",
    localStorageError: "इस डिवाइस पर डेटा नहीं पढ़ा जा सका। ब्राउज़र स्टोरेज सेटिंग जांचें।",
    enterVillageName: "गाँव का नाम दर्ज करें",
    noVillageRecords: "कोई स्थानीय गाँव रिकॉर्ड उपलब्ध नहीं है।",
    dashboardLocationsNote: "सूचीबद्ध 11 मंडलों के लिए केवल काल्पनिक डेमो गाँव दिए गए हैं।",
    sampleLocationLabel: "नमूना स्थान",
    customLocationLabel: "आपके द्वारा दर्ज नाम",
    verifiedLocationLabel: "स्थानीय डेमो रिकॉर्ड",
    locationContext: "चुना हुआ स्थान",
    dashboardSampleNotice: "नीचे दिए गए विवरण काल्पनिक UI डेमो मान हैं; ये चुने गए वास्तविक गाँव के आँकड़े नहीं हैं।",
    sampleDataBadge: "केवल डेमो · वास्तविक डेटा नहीं",
    viewDetails: "विवरण देखें",
    closeDetails: "विवरण बंद करें",
    reportIssue: "समस्या रिपोर्ट करें",
    placeSearch: "स्थानीय गाँव डेटा खोजें",
    searchPlaces: "गाँव खोजें",
    searchingPlaces: "खोज रहे हैं…",
    usePlace: "यह गाँव चुनें",
    geocodeNote: "खोज केवल इस पृष्ठ के स्थानीय डेमो डेटा में चलती है; इंटरनेट या API की आवश्यकता नहीं है।",
    noPlaceMatches: "कोई मेल खाता स्थानीय डेमो गाँव नहीं मिला।",
    loadingVillages: "स्थानीय डेमो निर्देशिका तैयार है।",
    loadingDashboard: "स्थानीय गाँव की जानकारी दिखाई जा रही है…",
    dashboardError: "स्थानीय गाँव की जानकारी नहीं दिखाई जा सकी।",
    directoryUnavailable: "स्थानीय डेमो डेटा उपलब्ध नहीं है।",
    refresh: "स्थानीय जानकारी रीफ़्रेश करें",
    retry: "फिर से प्रयास करें",
    refreshing: "अपडेट हो रहा है…",
    source: "स्रोत",
    lastUpdated: "अंतिम अपडेट",
    district: "ज़िला",
    state: "राज्य",
    pinCode: "पिन कोड",
    coordinates: "अक्षांश / देशांतर",
    weather: "मौसम",
    loadingWeather: "मौसम लोड हो रहा है…",
    weatherError: "मौसम की जानकारी नहीं मिल सकी।",
    humidity: "नमी",
    windSpeed: "हवा की गति",
    rainProbability: "बारिश की संभावना",
    forecast: "7-दिन का पूर्वानुमान",
    projectsTitle: "गाँव विकास परियोजनाएँ",
    projectSearch: "परियोजनाएँ खोजें",
    projectCategory: "परियोजना श्रेणी",
    allCategories: "सभी श्रेणियाँ",
    projectCategoryLabels: {
      "All": "सभी श्रेणियाँ",
      "Roads & Connectivity": "सड़क और कनेक्टिविटी",
      "Drinking Water & Sanitation": "पीने का पानी और स्वच्छता",
      "Education & Schools": "शिक्षा और विद्यालय",
      "Health & Hospitals": "स्वास्थ्य और अस्पताल",
      "Agriculture & Irrigation": "कृषि और सिंचाई",
      "Electricity & Street Lights": "बिजली और स्ट्रीट लाइट",
      "Housing & Welfare": " आवास और कल्याण",
    },
    projectEmpty: "इस गाँव के लिए कोई सत्यापित परियोजना उपलब्ध नहीं है।",
    progress: "प्रगति",
    budget: "सत्यापित बजट",
    projectStatus: "स्थिति",
    projectDates: "शुरुआत / अनुमानित समापन",
    reportsTitle: "रिपोर्ट की गई गाँव की समस्याएँ",
    reportSearch: "रिपोर्ट खोजें",
    reportEmpty: "कोई सत्यापित गाँव समस्या रिपोर्ट उपलब्ध नहीं है।",
    complaintTitle: "शिकायत शीर्षक",
    fullName: "पूरा नाम",
    attachments: "सहायक चित्र",
    attachmentHint: "अधिकतम 3 JPEG, PNG या WebP चित्र; प्रत्येक 2 MB से कम।",
    officialChannels: "आधिकारिक शिकायत माध्यम",
    officialChannelNote: "यह एप्लिकेशन शिकायतें सरकारी अधिकारियों को नहीं भेजता। आधिकारिक पोर्टल पर उचित सरकारी विभाग चुनें।",
    officialChannelLink: "भारत सरकार CPGRAMS पोर्टल",
    department: "विभाग",
    assignedOfficer: "नियुक्त अधिकारी",
    dashboardItems: {
      water: "पानी",
      roads: "सड़कें",
      electricity: "बिजली",
      schools: "विद्यालय",
      health: "स्वास्थ्य केंद्र",
      sanitation: "स्वच्छता",
      centres: "सेवा केंद्र",
      projects: "परियोजनाएँ",
      reported: "रिपोर्ट की गई समस्याएँ",
    },
    localOnlyDisclosure: "नाम और फोन नंबर सहित शिकायत केवल इस ब्राउज़र के localStorage में सहेजी जाती है; यह किसी सर्वर या सरकारी अधिकारी को नहीं भेजी जाती। ट्रैकिंग संदर्भ सुरक्षित रखें।",
    localSavedDisclosure: "रिपोर्ट का पाठ केवल इस ब्राउज़र में सहेजा गया है; संलग्न चित्र सहेजे नहीं जाते। इसे सर्वर या सरकारी अधिकारी को नहीं भेजा गया; इसी डिवाइस पर ट्रैक करें।",
    saveOnDevice: "केवल इस डिवाइस पर सहेजें",
    category: "समस्या की श्रेणी",
    chooseCategory: "श्रेणी चुनें",
    categories: { Water: "पीने का पानी", Roads: "सड़क और परिवहन", Electricity: "बिजली", Drainage: "जल निकासी", Sanitation: "स्वच्छता", Education: "शिक्षा", Health: "स्वास्थ्य / PHC", "Ration/Pension": "राशन / पेंशन", "Website Feedback": "वेबसाइट प्रतिक्रिया", Other: "अन्य" },
    mandal: "मंडल",
    village: "गाँव",
    description: "समस्या का विवरण",
    descriptionHint: "आधार, बैंक या अन्य संवेदनशील व्यक्तिगत जानकारी न दें।",
    contact: "संपर्क फ़ोन नंबर",
    contactOptional: "आवश्यक; केवल इसी ब्राउज़र में संग्रहीत।",
    submitComplaint: "शिकायत जमा करें",
    submitting: "जमा हो रही है…",
    submittedSuccessfully: "शिकायत इस एप्लिकेशन में संग्रहीत हुई। यह सरकारी अधिकारियों को नहीं भेजी गई।",
    reference: "शिकायत संदर्भ",
    saveReference: "स्थिति देखने के लिए यह संदर्भ सुरक्षित रखें।",
    trackReference: "शिकायत संदर्भ",
    trackComplaint: "शिकायत ट्रैक करें",
    tracking: "स्थिति जाँची जा रही है…",
    trackingError: "इस संदर्भ के लिए कोई शिकायत नहीं मिली।",
    submitError: "शिकायत जमा नहीं हो सकी। कृपया फिर से प्रयास करें।",
    status: "स्थिति",
    submittedAt: "जमा करने की तारीख",
    statusHistory: "स्थिति इतिहास",
    statusLabels: { Submitted: "जमा हुई", "Under Review": "समीक्षाधीन", Assigned: "नियुक्त", "In Progress": "प्रगति में", Resolved: "हल हुई", Rejected: "अस्वीकृत" },
  },
};
