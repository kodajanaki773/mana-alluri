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
  verifiedRecordLabel: string;
  unverifiedRecordLabel: string;
  unverifiedRecordNotice: string;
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
  noGpVillageRecords: string;
  dashboardLocationsNote: string;
  sampleLocationLabel: string;
  customLocationLabel: string;
  verifiedLocationLabel: string;
  locationContext: string;
  dashboardSampleNotice: string;
  sampleDataBadge: string;
  viewDetails: string;
  closeDetails: string;
  backToVillage: string;
  searchFacilities: string;
  noFacilityMatches: string;
  adminUpdate: string;
  refreshFacilities: string;
  reportIssue: string;
  placeSearch: string;
  searchPlaces: string;
  searchingPlaces: string;
  usePlace: string;
  useMandal: string;
  useGramPanchayat: string;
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
    verifiedDirectorySelect: "ధృవీకరించిన గ్రామాల జాబితా",
    localDirectoryBadge: "మండలాలు, గ్రామ పంచాయతీలు, గ్రామాలు MongoDB నుంచి లోడ్ అవుతాయి; వినియోగదారు అందించిన జాబితాలు ధృవీకరించలేదని చూపబడతాయి.",
    verifiedRecordLabel: "అడ్మిన్ ధృవీకరించారు",
    unverifiedRecordLabel: "ధృవీకరించలేదు · వినియోగదారు అందించినది",
    unverifiedRecordNotice: "ఈ వివరాలు వినియోగదారు అందించిన జాబితా నుంచి వచ్చాయి; అధికారిక రికార్డుతో స్వతంత్రంగా ధృవీకరించలేదు.",
    demoDataNotice: "ధృవీకరించిన గ్రామాలు మరియు సేవా వివరాలు మాత్రమే చూపబడతాయి.",
    gpName: "గ్రామ పంచాయతీ",
    gpCode: "GP కోడ్ (డెమో)",
    villageCode: "గ్రామ కోడ్ (డెమో)",
    secretaryName: "పంచాయతీ కార్యదర్శి",
    secretaryPhone: "ఫోన్",
    contactUnavailable: "అందుబాటులో లేదు",
    localSearchHint: "గ్రామం, మండలం లేదా GPని వెతకండి; ధృవీకరణ స్థితి చూపబడుతుంది",
    localSearchEmpty: "ఈ శోధనకు మండలం, గ్రామ పంచాయతీ లేదా గ్రామ రికార్డులు లేవు.",
    localSearchSelected: "గ్రామ రికార్డు ఎంచుకోబడింది.",
    savedReportsTitle: "ఈ పరికరంలో సేవ్ చేసిన ఫిర్యాదులు",
    noSavedReports: "ఇంకా స్థానిక ఫిర్యాదులు సేవ్ చేయలేదు.",
    updated: "మండలాలు, గ్రామ రికార్డులు సర్వర్ నుంచి తాజాగా పొందబడ్డాయి.",
    localStorageError: "గ్రామ సమాచారాన్ని పొందలేకపోయాము.",
    enterVillageName: "గ్రామం పేరు నమోదు చేయండి",
    noVillageRecords: "ఈ మండలానికి గ్రామ రికార్డులు అందుబాటులో లేవు.",
    noGpVillageRecords: "ఈ గ్రామ పంచాయతీకి అనుసంధానించిన గ్రామ రికార్డులు ప్రస్తుతం లేవు.",
    dashboardLocationsNote: "గ్రామ పంచాయతీ పేర్లు, గ్రామ రికార్డులు MongoDB నుంచి వస్తాయి; మూల రికార్డుల్లో అనుసంధానం ఉన్నప్పుడే గ్రామాలు GP కింద చూపబడతాయి.",
    sampleLocationLabel: "నమూనా ప్రదేశం",
    customLocationLabel: "మీరు నమోదు చేసిన పేరు",
    verifiedLocationLabel: "ధృవీకరించిన రికార్డులు",
    locationContext: "ఎంచుకున్న ప్రదేశం",
    dashboardSampleNotice: "క్రింది వివరాలు UI డెమో కోసం కల్పించినవి; నిజమైన గ్రామానికి చెందిన గణాంకాలు కావు.",
    sampleDataBadge: "డెమో మాత్రమే · నిజమైన డేటా కాదు",
    viewDetails: "వివరాలు చూడండి",
    closeDetails: "వివరాలను మూసివేయండి",
    backToVillage: "గ్రామ డాష్‌బోర్డ్‌కు తిరిగి వెళ్లండి",
    searchFacilities: "సేవలు లేదా ప్రాజెక్టులను వెతకండి",
    noFacilityMatches: "ఈ శోధనకు ధృవీకరించిన రికార్డులు లేవు.",
    adminUpdate: "ధృవీకరణ కోసం అడ్మిన్ ప్యానెల్ తెరవండి",
    refreshFacilities: "ఈ సమాచారం రిఫ్రెష్ చేయండి",
    reportIssue: "సమస్యను నివేదించండి",
    placeSearch: "గ్రామ డైరెక్టరీలో వెతకండి",
    searchPlaces: "గ్రామాలను వెతకండి",
    searchingPlaces: "వెతుకుతోంది…",
    usePlace: "ఈ గ్రామాన్ని ఎంచుకోండి",
    useMandal: "మండలాన్ని ఎంచుకోండి",
    useGramPanchayat: "ఈ గ్రామ పంచాయతీని ఎంచుకోండి",
    geocodeNote: "శోధన ధృవీకరించిన గ్రామ రికార్డులపై పనిచేస్తుంది.",
    noPlaceMatches: "సరిపోలే ధృవీకరించిన గ్రామాలు లేవు.",
    loadingVillages: "మండలాలు, గ్రామ పంచాయతీలు, గ్రామ రికార్డులు లోడ్ అవుతున్నాయి…",
    loadingDashboard: "ధృవీకరించిన గ్రామ సేవలు లోడ్ అవుతున్నాయి…",
    dashboardError: "గ్రామ సేవల సమాచారాన్ని పొందలేకపోయాము.",
    directoryUnavailable: "API నుంచి గ్రామ డైరెక్టరీ సమాచారం లోడ్ కాలేదు.",
    refresh: "గ్రామ సమాచారం రిఫ్రెష్ చేయండి",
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
    localOnlyDisclosure: "ఫిర్యాదు ఈ అప్లికేషన్ డేటాబేస్‌లో నిల్వ అవుతుంది; ప్రభుత్వ అధికారులకు స్వయంచాలకంగా పంపబడదు. ట్రాకింగ్ రిఫరెన్స్‌ను భద్రంగా ఉంచండి.",
    localSavedDisclosure: "ఫిర్యాదు ఈ అప్లికేషన్ డేటాబేస్‌లో నిల్వ చేయబడింది; ప్రభుత్వ అధికారులకు పంపబడలేదు.",
    saveOnDevice: "ఈ పరికరంలో మాత్రమే సేవ్ చేయండి",
    category: "సమస్య వర్గం",
    chooseCategory: "వర్గాన్ని ఎంచుకోండి",
    categories: { Water: "తాగునీరు", Roads: "రోడ్లు & రవాణా", Electricity: "విద్యుత్", Drainage: "మురుగునీటి పారుదల", Sanitation: "పరిశుభ్రత", Education: "విద్య", Health: "ఆరోగ్యం / PHC", "Ration/Pension": "రేషన్ / పెన్షన్", "Website Feedback": "వెబ్‌సైట్ అభిప్రాయం", Other: "ఇతర" },
    mandal: "మండలం",
    village: "గ్రామం",
    description: "సమస్య వివరాలు",
    descriptionHint: "ఆధార్, బ్యాంక్ లేదా ఇతర సున్నితమైన వ్యక్తిగత వివరాలను నమోదు చేయవద్దు.",
    contact: "సంప్రదింపు ఫోన్ నంబర్",
    contactOptional: "ఐచ్ఛికం; అందిస్తే ఫిర్యాదు రికార్డులో నిల్వ అవుతుంది.",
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
    verifiedDirectorySelect: "Verified village directory",
    localDirectoryBadge: "Mandals, Gram Panchayats, and villages load from MongoDB; user-supplied lists are labeled unverified.",
    verifiedRecordLabel: "Admin verified",
    unverifiedRecordLabel: "Unverified · user-supplied",
    unverifiedRecordNotice: "This entry comes from a user-supplied list and has not been independently checked against an official record.",
    demoDataNotice: "Only verified village and service records are shown.",
    gpName: "Gram Panchayat",
    gpCode: "GP code (demo)",
    villageCode: "Village code (demo)",
    secretaryName: "Panchayat secretary",
    secretaryPhone: "Phone",
    contactUnavailable: "Not available",
    localSearchHint: "Search villages, mandals, or Gram Panchayats; verification status is shown",
    localSearchEmpty: "No mandal, Gram Panchayat, or village records match that search.",
    localSearchSelected: "Village record selected.",
    savedReportsTitle: "Reports saved on this device",
    noSavedReports: "No local reports have been saved yet.",
    updated: "Mandal directory and village records refreshed from the server.",
    localStorageError: "Could not load village information.",
    enterVillageName: "Enter a village name",
    noVillageRecords: "No village records are available for this mandal.",
    noGpVillageRecords: "No village records are currently linked to this Gram Panchayat.",
    dashboardLocationsNote: "Gram Panchayat names and village rows load from MongoDB; villages appear under a GP only when source records include that association.",
    sampleLocationLabel: "sample place",
    customLocationLabel: "custom name",
    verifiedLocationLabel: "verified records",
    locationContext: "Selected place",
    dashboardSampleNotice: "The details below are fictional UI demo values; they are not statistics for the selected real village.",
    sampleDataBadge: "Demo only · not real data",
    viewDetails: "View details",
    closeDetails: "Close details",
    backToVillage: "Back to village dashboard",
    searchFacilities: "Search services or projects",
    noFacilityMatches: "No verified records match this search.",
    adminUpdate: "Open the admin panel to add or verify records",
    refreshFacilities: "Refresh this information",
    reportIssue: "Report an issue",
    placeSearch: "Search the village directory",
    searchPlaces: "Search villages",
    searchingPlaces: "Searching…",
    usePlace: "Select this village",
    useMandal: "Select mandal",
    useGramPanchayat: "Select this Gram Panchayat",
    geocodeNote: "Search uses verified village records from the API.",
    noPlaceMatches: "No matching verified villages were found.",
    loadingVillages: "Loading mandals, Gram Panchayats, and village records…",
    loadingDashboard: "Loading verified village services…",
    dashboardError: "Could not load village services.",
    directoryUnavailable: "Could not load the village directory from the API.",
    refresh: "Refresh village information",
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
    localOnlyDisclosure: "The complaint is stored in this application's database; it is not automatically forwarded to government authorities. Keep the tracking reference private.",
    localSavedDisclosure: "The complaint is stored in this application's database; it has not been forwarded to government authorities.",
    saveOnDevice: "Save on this device only",
    category: "Issue category",
    chooseCategory: "Choose a category",
    categories: { Water: "Drinking Water", Roads: "Roads & Transport", Electricity: "Electricity", Drainage: "Drainage", Sanitation: "Sanitation", Education: "Education", Health: "Health / PHC", "Ration/Pension": "Ration / Pension", "Website Feedback": "Website Feedback", Other: "Other" },
    mandal: "Mandal",
    village: "Village",
    description: "Describe the issue",
    descriptionHint: "Do not include Aadhaar, bank, or other sensitive personal information.",
    contact: "Contact phone number",
    contactOptional: "Optional; if provided, it is stored with the complaint record.",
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
    verifiedDirectorySelect: "सत्यापित गाँव निर्देशिका",
    localDirectoryBadge: "मंडल, ग्राम पंचायत और गाँव MongoDB से लोड होते हैं; उपयोगकर्ता द्वारा दी गई सूचियाँ असत्यापित दिखाई जाती हैं।",
    verifiedRecordLabel: "व्यवस्थापक द्वारा सत्यापित",
    unverifiedRecordLabel: "असत्यापित · उपयोगकर्ता द्वारा दिया गया",
    unverifiedRecordNotice: "यह प्रविष्टि उपयोगकर्ता द्वारा दी गई सूची से है और आधिकारिक रिकॉर्ड से स्वतंत्र रूप से जाँची नहीं गई है।",
    demoDataNotice: "केवल सत्यापित गाँव और सेवा रिकॉर्ड दिखाए जाते हैं।",
    gpName: "ग्राम पंचायत",
    gpCode: "GP कोड (डेमो)",
    villageCode: "गाँव कोड (डेमो)",
    secretaryName: "पंचायत सचिव",
    secretaryPhone: "फ़ोन",
    contactUnavailable: "उपलब्ध नहीं",
    localSearchHint: "गाँव, मंडल या ग्राम पंचायत खोजें; सत्यापन स्थिति दिखाई जाएगी",
    localSearchEmpty: "इस खोज से कोई मंडल, ग्राम पंचायत या गाँव रिकॉर्ड मेल नहीं खाता।",
    localSearchSelected: "गाँव रिकॉर्ड चुना गया।",
    savedReportsTitle: "इस डिवाइस पर सेव की गई शिकायतें",
    noSavedReports: "अभी तक कोई स्थानीय शिकायत सेव नहीं की गई।",
    updated: "मंडल और गाँव रिकॉर्ड सर्वर से ताज़ा प्राप्त किए गए।",
    localStorageError: "गाँव की जानकारी लोड नहीं हो सकी।",
    enterVillageName: "गाँव का नाम दर्ज करें",
    noVillageRecords: "इस मंडल के लिए गाँव रिकॉर्ड उपलब्ध नहीं हैं।",
    noGpVillageRecords: "इस ग्राम पंचायत से जुड़े गाँव रिकॉर्ड अभी उपलब्ध नहीं हैं।",
    dashboardLocationsNote: "ग्राम पंचायत नाम और गाँव रिकॉर्ड MongoDB से आते हैं; स्रोत में संबंध होने पर ही गाँव GP के नीचे दिखते हैं।",
    sampleLocationLabel: "नमूना स्थान",
    customLocationLabel: "आपके द्वारा दर्ज नाम",
    verifiedLocationLabel: "सत्यापित रिकॉर्ड",
    locationContext: "चुना हुआ स्थान",
    dashboardSampleNotice: "नीचे दिए गए विवरण काल्पनिक UI डेमो मान हैं; ये चुने गए वास्तविक गाँव के आँकड़े नहीं हैं।",
    sampleDataBadge: "केवल डेमो · वास्तविक डेटा नहीं",
    viewDetails: "विवरण देखें",
    closeDetails: "विवरण बंद करें",
    backToVillage: "गाँव डैशबोर्ड पर वापस जाएँ",
    searchFacilities: "सेवाएँ या परियोजनाएँ खोजें",
    noFacilityMatches: "इस खोज से मेल खाता सत्यापित रिकॉर्ड नहीं मिला।",
    adminUpdate: "रिकॉर्ड जोड़ने या सत्यापित करने के लिए एडमिन पैनल खोलें",
    refreshFacilities: "यह जानकारी रीफ़्रेश करें",
    reportIssue: "समस्या रिपोर्ट करें",
    placeSearch: "गाँव निर्देशिका खोजें",
    searchPlaces: "गाँव खोजें",
    searchingPlaces: "खोज रहे हैं…",
    usePlace: "यह गाँव चुनें",
    useMandal: "मंडल चुनें",
    useGramPanchayat: "यह ग्राम पंचायत चुनें",
    geocodeNote: "खोज API से प्राप्त सत्यापित गाँव रिकॉर्ड पर चलती है।",
    noPlaceMatches: "कोई मेल खाता सत्यापित गाँव नहीं मिला।",
    loadingVillages: "मंडल, ग्राम पंचायत और गाँव रिकॉर्ड लोड हो रहे हैं…",
    loadingDashboard: "सत्यापित गाँव सेवाएँ लोड हो रही हैं…",
    dashboardError: "गाँव सेवाएँ लोड नहीं हो सकीं।",
    directoryUnavailable: "API से गाँव निर्देशिका लोड नहीं हो सकी।",
    refresh: "गाँव की जानकारी रीफ़्रेश करें",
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
    localOnlyDisclosure: "शिकायत इस एप्लिकेशन के डेटाबेस में संग्रहीत होती है; इसे सरकारी अधिकारियों को अपने आप नहीं भेजा जाता। ट्रैकिंग संदर्भ सुरक्षित रखें।",
    localSavedDisclosure: "शिकायत इस एप्लिकेशन के डेटाबेस में संग्रहीत है; इसे सरकारी अधिकारियों को नहीं भेजा गया है।",
    saveOnDevice: "केवल इस डिवाइस पर सहेजें",
    category: "समस्या की श्रेणी",
    chooseCategory: "श्रेणी चुनें",
    categories: { Water: "पीने का पानी", Roads: "सड़क और परिवहन", Electricity: "बिजली", Drainage: "जल निकासी", Sanitation: "स्वच्छता", Education: "शिक्षा", Health: "स्वास्थ्य / PHC", "Ration/Pension": "राशन / पेंशन", "Website Feedback": "वेबसाइट प्रतिक्रिया", Other: "अन्य" },
    mandal: "मंडल",
    village: "गाँव",
    description: "समस्या का विवरण",
    descriptionHint: "आधार, बैंक या अन्य संवेदनशील व्यक्तिगत जानकारी न दें।",
    contact: "संपर्क फ़ोन नंबर",
    contactOptional: "वैकल्पिक; देने पर शिकायत रिकॉर्ड के साथ संग्रहीत किया जाएगा।",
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
