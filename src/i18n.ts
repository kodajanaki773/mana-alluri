export type Language = "te" | "en" | "hi";

export interface ServiceTranslation {
  id: string;
  title: string;
  description: string;
}

export interface Translation {
  serviceDirectory: string;
  serviceDirectoryHint: string;
  learnMore: string;
  emergencyHelp: string;
  emergencyTitle: string;
  emergencyDescription: string;
  serviceDetail: string;
  serviceUnavailable: string;
  findHelp: string;
  portalSubtitle: string;
  tagline: string;
  about: string;
  home: string;
  aboutDistrict: string;
  mandalsVillages: string;
  schemes: string;
  educationScholarships: string;
  tribalSupport: string;
  communitySupport: string;
  skillsDevelopment: string;
  agriculture: string;
  health: string;
  jobs: string;
  newsEvents: string;
  helpCenter: string;
  login: string;
  register: string;
  loginUnavailable: string;
  menu: string;
  closeMenu: string;
  districtAboutMenu: string;
  servicesMenu: string;
  opportunitiesMenu: string;
  weather: string;
  speakAsk: string;
  viewSchemes: string;
  knowVillage: string;
  viewWeather: string;
  voiceInputUnavailable: string;
  voiceListening: string;
  categories: string;
  saved: string;
  language: string;
  languageLabel: string;
  easyUse: string;
  easyUseHint: string;
  largerText: string;
  standardText: string;
  highContrast: string;
  normalContrast: string;
  eyebrow: string;
  headline: string;
  subtitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  search: string;
  explore: string;
  whereHelp: string;
  viewAll: string;
  suggested: string;
  popular: string;
  resources: string;
  sourceStatus: string;
  notVerified: string;
  lastVerified: string;
  savedResources: string;
  collection: string;
  savedHint: string;
  savedLoading: string;
  savedLoadError: string;
  savedUnavailable: string;
  savedEmpty: string;
  retry: string;
  readAloud: string;
  stopReading: string;
  voiceUnavailable: string;
  voiceStarted: string;
  voiceStopped: string;
  locationView: string;
  mapDataUnavailable: string;
  mapHint: string;
  loading: string;
  back: string;
  skipToContent: string;
  education: string;
  educationHint: string;
  healthcare: string;
  healthcareHint: string;
  employment: string;
  employmentHint: string;
  agricultureHint: string;
}

export const translations: Record<Language, Translation> = {
  te: {
    serviceDirectory:"మొత్తం సేవలు", serviceDirectoryHint:"మీకు కావలసిన సహాయాన్ని చిత్రాల ద్వారా ఎంచుకోండి",
    learnMore:"ఇంకా తెలుసుకోండి", emergencyHelp:"అత్యవసర సహాయం", emergencyTitle:"అత్యవసర సహాయం",
    emergencyDescription:"తక్షణ ప్రమాదం ఉంటే స్థానిక అత్యవసర సేవలను లేదా సమీప సహాయకులకు సంప్రదించండి.",
    serviceDetail:"సేవ వివరాలు",
    serviceUnavailable:"ఈ సేవకు ధృవీకరించిన సమాచారం అందుబాటులో లేదు.",
    findHelp:"సహాయం పొందండి", portalSubtitle:"అల్లూరి సీతారామరాజు జిల్లా డిజిటల్ సేవల పోర్టల్",
    tagline:"ప్రజలకు సాధికారత... మెరుగైన అల్లూరి నిర్మాణం... · మన జిల్లా – మన ప్రజలు – మన అభివృద్ధి. · Our District – Our People – Our Development.", about:"మనా అల్లూరి గురించి",
    home:"హోమ్", aboutDistrict:"జిల్లా గురించి", mandalsVillages:"మండలాలు & గ్రామాలు",
    schemes:"ప్రభుత్వ పథకాలు", educationScholarships:"విద్య & స్కాలర్షిప్లు", tribalSupport:"గిరిజన సహాయం", communitySupport:"మహిళలు, యువత & ప్రత్యేక సహాయం",
    skillsDevelopment:"నైపుణ్య అభివృద్ధి", agriculture:"వ్యవసాయం", health:"ఆరోగ్యం", jobs:"ఉద్యోగాలు",
    newsEvents:"వార్తలు & కార్యక్రమాలు", helpCenter:"సహాయ కేంద్రం", login:"ప్రవేశం", register:"నమోదు",
    loginUnavailable:"ప్రవేశ సేవ అనుసంధానించబడలేదు",
    menu:"మెను", closeMenu:"మెను మూసి", districtAboutMenu:"జిల్లా సమాచారం", servicesMenu:"సేవలు",
    opportunitiesMenu:"అవకాశాలు", weather:"వాతావరణం", speakAsk:"మాట్లాడి అడగండి", viewSchemes:"ప్రభుత్వ పథకాలు చూడండి",
    knowVillage:"నా గ్రామం తెలుసుకోండి", viewWeather:"వాతావరణ సమాచారం చూడండి",
    voiceInputUnavailable:"మైక్ అందుబాటులో లేదు లేదా ఆ భాషకు వాయిస్ లేదు.", voiceListening:"వినిస్తోంది...",
    categories:"వర్గాలు", saved:"సేవ్ చేసినవి", language:"భాష",
    languageLabel:"భాషను ఎంచండి", easyUse:"సులభంగా ఉపయోగించండి", easyUseHint:"సులభ పదాలు, స్పష్టమైన చిత్రాలు",
    largerText:"అక్షరాలు పెద్దగా", standardText:"సాధారణ అక్షరాలు", highContrast:"ముదురు రంగు", normalContrast:"సాధారణ రంగు",
    eyebrow:"స్వతంత్ర ప్రజా సహాయం వేదిక", headline:"నమస్కారం! మీకు ఏ సహాయం కావాలి?", subtitle:"సహాయం అంశాలను చూడండి. ధృవీకరించిన ప్రత్యక్ష రికార్డులు ప్రస్తుతం అందుబాటులో లేవు.",
    searchLabel:"మీకు ఏమి కావాలి?", searchPlaceholder:"ఉదా. 'విద్య' లేదా 'ఆరోగ్యం'", search:"వెతకండి",
    explore:"వర్గాల ద్వారా చూడండి", whereHelp:"ఏ సహాయం కావాలి?", viewAll:"అన్ని వర్గాలు",
    suggested:"ధృవీకరించిన వనరులు", popular:"వనరుల రికార్డులు", resources:"వనరులు",
    sourceStatus:"మూల స్థితి", notVerified:"ఇంకా నిర్ధారించలేదు", lastVerified:"చివరిగా నిర్ధారించిన తేదీ",
    savedResources:"సేవ్ చేసిన సేవలు", collection:"మీ జాబితా", savedHint:"సేవ్ చేసిన అంశాల ఐడీలు ఈ బ్రౌజర్‌లో ఉంటాయి; తాజా సమాచారం సర్వర్ నుంచి లోడ్ అవుతుంది.", savedLoading:"సేవ్ చేసిన అంశాలను లోడ్ చేస్తోంది...", savedLoadError:"సేవ్ చేసిన అంశాలను లోడ్ చేయలేకపోయాము. మళ్లీ ప్రయత్నించండి.", savedUnavailable:"కొన్ని అంశాలు ఇకపై ధృవీకరించబడిన రికార్డులుగా అందుబాటులో లేవు.", savedEmpty:"ఇంకా వనరులు సేవ్ చేయలేదు.", retry:"మళ్లీ ప్రయత్నించండి",
    readAloud:"చదివి వినిపించు", stopReading:"ఆపండి", voiceUnavailable:"ఈ భాషకు వాయిస్ అందుబాటులో లేదు. చదవడానికి పాఠం క్రింద ఉంది.",
    voiceStarted:"చదవడం మొదలైంది", voiceStopped:"చదవడం ఆగింది",
    locationView:"ప్రాంత వివరణ", mapDataUnavailable:"ధృవీకరించిన మ్యాప్ డేటా అందుబాటులో లేదు", mapHint:"ధృవీకరించిన ప్రదేశాలు అందుబాటులో లేవు.",
    loading:"లోడ్ అవుతోంది…", back:"వెనక్కి", skipToContent:"ప్రధాన విషయానికి వెళ్ళండి",
    education:"విద్య", educationHint:"చదువు సహాయం", healthcare:"ఆరోగ్యం", healthcareHint:"ఆరోగ్య సమాచారం",
    employment:"ఉద్యోగం", employmentHint:"ఉద్యోగాలు, నైపుణ్యాలు", agricultureHint:"వ్యవసాయ సమాచారం",
  },
  en: {
    serviceDirectory:"All Services", serviceDirectoryHint:"Choose the help you need through pictures",
    learnMore:"Learn More", emergencyHelp:"Emergency Help", emergencyTitle:"Emergency Help",
    emergencyDescription:"If there is immediate danger, contact your local emergency services or nearby support.",
    serviceDetail:"Service details",
    serviceUnavailable:"Verified information for this service is unavailable.",
    findHelp:"Find Help", portalSubtitle:"Alluri Sitharama Raju District Digital Services Portal",
    tagline:"Empowering People... Building a Better Alluri... · Our District – Our People – Our Development. · మన జిల్లా – మన ప్రజలు – మన అభివృద్ధి.", about:"About Mana Alluri",
    home:"Home", aboutDistrict:"About District", mandalsVillages:"Mandals & Villages",
    schemes:"Government Schemes", educationScholarships:"Education & Scholarships", tribalSupport:"Tribal Support", communitySupport:"Women, Youth & Special Support",
    skillsDevelopment:"Skills Development", agriculture:"Agriculture", health:"Health", jobs:"Jobs",
    newsEvents:"News & Events", helpCenter:"Help Center", login:"Sign in", register:"Register",
    loginUnavailable:"Sign-in service is not configured",
    menu:"Menu", closeMenu:"Close menu", districtAboutMenu:"District information", servicesMenu:"Services",
    opportunitiesMenu:"Opportunities", weather:"Weather", speakAsk:"Speak and ask", viewSchemes:"View government schemes",
    knowVillage:"Know my village", viewWeather:"View weather information", voiceInputUnavailable:"Voice input is unavailable.",
    voiceListening:"Listening...", categories:"Categories", saved:"Saved", language:"Language", languageLabel:"Choose language",
    easyUse:"Made for easy use", easyUseHint:"Simple words and clear pictures", largerText:"Make text larger", standardText:"Standard text",
    highContrast:"High contrast", normalContrast:"Normal contrast", eyebrow:"Independent public assistance platform",
    headline:"Welcome! What help do you need?", subtitle:"Browse support topics. Verified live records are not currently available.",
    searchLabel:"What are you looking for?", searchPlaceholder:"Try 'education' or 'health'", search:"Search",
    explore:"EXPLORE BY CATEGORY", whereHelp:"Where can we help?", viewAll:"View all categories",
    suggested:"VERIFIED RESOURCES", popular:"Resource records", resources:"Resources",
    sourceStatus:"Source status", notVerified:"Not yet verified", lastVerified:"Last verified",
    savedResources:"Saved resources", collection:"YOUR COLLECTION", savedHint:"Saved item IDs stay in this browser; current record details are loaded from the server.", savedLoading:"Loading saved resources…", savedLoadError:"Saved resources could not be loaded. Please try again.", savedUnavailable:"Some saved items are no longer available as verified records.", savedEmpty:"No resources have been saved yet.", retry:"Retry",
    readAloud:"Read aloud", stopReading:"Stop", voiceUnavailable:"No voice is available for this language. The text is shown below.",
    voiceStarted:"Reading started", voiceStopped:"Reading stopped", locationView:"LOCATION VIEW", mapDataUnavailable:"Verified map data is unavailable",
    mapHint:"Verified places are not available.", loading:"Loading…", back:"Back", skipToContent:"Skip to main content",
    education:"Education", educationHint:"Learning help", healthcare:"Healthcare", healthcareHint:"Health information",
    employment:"Employment", employmentHint:"Jobs and skills", agricultureHint:"Farm information",
  },
  hi: {
    serviceDirectory:"सभी सेवाएँ", serviceDirectoryHint:"चित्रों से अपनी आवश्यक सहायता चुनें",
    learnMore:"और जानें", emergencyHelp:"आपातकालीन सहायता", emergencyTitle:"आपातकालीन सहायता",
    emergencyDescription:"तत्काल खतरा हो तो स्थानीय आपातकालीन सेवाओं या आसपास के सहायकों से संपर्क करें।",
    serviceDetail:"सेवा विवरण",
    serviceUnavailable:"इस सेवा की सत्यापित जानकारी उपलब्ध नहीं है।",
    findHelp:"मदद खोजें", portalSubtitle:"अल्लूरी सीताराम राजू जिला डिजिटल सेवा पोर्टल",
    tagline:"लोगों को सशक्त बनाना... बेहतर अल्लूरी का निर्माण... · Our District – Our People – Our Development. · మన జిల్లా – మన ప్రజలు – మన అభివృద్ధి.", about:"मना अल्लूरी के बारे में",
    home:"मुख्य पृष्ठ", aboutDistrict:"जिले के बारे में", mandalsVillages:"मंडल और गाँव",
    schemes:"सरकारी योजनाएँ", educationScholarships:"शिक्षा और छात्रवृत्ति", tribalSupport:"जनजातीय सहायता", communitySupport:"महिला, युवा और विशेष सहायता",
    skillsDevelopment:"कौशल विकास", agriculture:"कृषि", health:"स्वास्थ्य", jobs:"रोज़गार",
    newsEvents:"समाचार और कार्यक्रम", helpCenter:"सहायता केंद्र", login:"साइन इन", register:"पंजीकरण",
    loginUnavailable:"साइन-इन सेवा कॉन्फ़िगर नहीं है",
    menu:"मेन्यू", closeMenu:"मेन्यू बंद करें", districtAboutMenu:"जिले की जानकारी", servicesMenu:"सेवाएँ",
    opportunitiesMenu:"अवसर", weather:"मौसम", speakAsk:"बोलकर पूछें", viewSchemes:"सरकारी योजनाएँ देखें",
    knowVillage:"अपना गाँव जानें", viewWeather:"मौसम की जानकारी देखें", voiceInputUnavailable:"आवाज़ दर्ज नहीं हो सकती।",
    voiceListening:"सुन रहा है...", categories:"श्रेणियाँ", saved:"सहेजे गए", language:"भाषा", languageLabel:"भाषा चुनें",
    easyUse:"आसान उपयोग के लिए", easyUseHint:"सरल शब्द और स्पष्ट चित्र", largerText:"अक्षर बड़े करें", standardText:"सामान्य अक्षर",
    highContrast:"उच्च कंट्रास्ट", normalContrast:"सामान्य कंट्रास्ट", eyebrow:"स्वतंत्र सार्वजनिक सहायता मंच",
    headline:"नमस्कार! आपको किस प्रकार की मदद चाहिए?", subtitle:"सहायता विषय देखें। सत्यापित लाइव रिकॉर्ड अभी उपलब्ध नहीं हैं।",
    searchLabel:"आप क्या खोज रहे हैं?", searchPlaceholder:"जैसे 'शिक्षा' या 'स्वास्थ्य'", search:"खोजें",
    explore:"श्रेणी से खोजें", whereHelp:"हम कहाँ मदद कर सकते हैं?", viewAll:"सभी श्रेणियाँ",
    suggested:"सत्यापित संसाधन", popular:"संसाधन रिकॉर्ड", resources:"संसाधन",
    sourceStatus:"स्रोत स्थिति", notVerified:"अभी सत्यापित नहीं", lastVerified:"अंतिम सत्यापन",
    savedResources:"सहेजे गए संसाधन", collection:"आपकी सूची", savedHint:"सहेजे गए आइटम की आईडी इसी ब्राउज़र में रहती हैं; नवीनतम विवरण सर्वर से लोड होते हैं।", savedLoading:"सहेजे गए संसाधन लोड हो रहे हैं...", savedLoadError:"सहेजे गए संसाधन लोड नहीं हो सके। फिर से प्रयास करें।", savedUnavailable:"कुछ सहेजे गए आइटम अब सत्यापित रिकॉर्ड के रूप में उपलब्ध नहीं हैं।", savedEmpty:"अभी तक कोई संसाधन सहेजा नहीं गया है।", retry:"फिर प्रयास करें",
    readAloud:"आवाज़ में पढ़ें", stopReading:"रोकें", voiceUnavailable:"इस भाषा के लिए आवाज उपलब्ध नहीं है। पाठ नीचे दिया गया है।",
    voiceStarted:"पढ़ना शुरू हुआ", voiceStopped:"पढ़ना रुका", locationView:"स्थान दृश्य", mapDataUnavailable:"सत्यापित मानचित्र डेटा उपलब्ध नहीं है",
    mapHint:"सत्यापित स्थान उपलब्ध नहीं हैं।", loading:"लोड हो रहा है…", back:"पीछे", skipToContent:"मुख्य सामग्री पर जाएँ",
    education:"शिक्षा", educationHint:"अध्ययन सहायता", healthcare:"स्वास्थ्य", healthcareHint:"स्वास्थ्य जानकारी",
    employment:"रोज़गार", employmentHint:"नौकरी और कौशल", agricultureHint:"खेती की जानकारी",
  },
};

export function getInitialLanguage(): Language {
  const saved = localStorage.getItem("seva-language");
  return saved === "en" || saved === "hi" || saved === "te" ? saved : "te";
}

export const servicesCatalog: Record<Language, ServiceTranslation[]> = {
  te: [
    { id:"poor-families", title:"పేద కుటుంబాలకు సహాయం", description:"అవసర ఉన్న కుటుంబాలకు ప్రాథమిక సహాయం మరియు మార్గదర్శకత్వం." },
    { id:"government-schemes", title:"ప్రభుత్వ పథకాలు", description:"ప్రజా సేవల గురించి సరళమైన వివరాలు చూడండి." },
    { id:"farmers", title:"రైతులకు సహాయం", description:"రైతులకు సాధారణ సమాచారం మరియు మద్దతు మార్గాలు." },
    { id:"weather", title:"వాతావరణ సమాచారం", description:"ధృవీకరించిన ప్రత్యక్ష వాతావరణ సమాచారం ఇంకా అనుసంధానించబడలేదు." },
    { id:"women", title:"మహిళలకు సహాయం", description:"మహిళలకు అవసరమైన సమాజ సేవలు మరియు మార్గదర్శకత్వం." },
    { id:"students", title:"విద్యార్థులకు సహాయం", description:"చదువు, పరీక్షలు మరియు ముందడుగు కోసం సహాయక సమాచారం." },
    { id:"health-services", title:"ఆరోగ్య సేవలు", description:"సాధారణ ఆరోగ్య సమాచారం; వైద్య నిర్ణయాలు కాదు." },
    { id:"jobs-employment", title:"ఉద్యోగాలు మరియు ఉపాధి", description:"నైపుణ్యం, శిక్షణ మరియు ఉద్యోగ అన్వేషణకు సమాచారం." },
    { id:"sports-travel", title:"క్రీడలు మరియు ప్రయాణం", description:"క్రీడలు మరియు ప్రయాణానికి ధృవీకరించిన వివరాలు అందుబాటులో లేవు." },
    { id:"village-issues", title:"గ్రామ సమస్యలు", description:"గ్రామంలో ఎదురయ్యే సాధారణ సమస్యలను గుర్తించడంలో సహాయం." },
    { id:"local-news", title:"స్థానిక వార్తలు", description:"ధృవీకరించిన స్థానిక వార్తా మూలం ఇంకా అనుసంధానించబడలేదు." },
    { id:"digital-health", title:"డిజిటల్ హెల్త్ సెంటర్", description:"ఆరోగ్య ప్రశ్నల కోసం సాధారణ డిజిటల్ మార్గదర్శకత్వం." },
    { id:"education-scholarships", title:"విద్య మరియు స్కాలర్‌షిప్స్", description:"చదువు మరియు ఆర్థిక సహాయ కార్యక్రమాల గురించి తెలుసుకోండి." },
    { id:"tribal-support", title:"గిరిజన సమాజ సహాయం", description:"గిరిజన కుటుంబాలకు సంబంధిత సముదాయ సహాయం." },
    { id:"community-support", title:"మహిళలు, యువత & ప్రత్యేక సహాయం", description:"మహిళలు, యువత, పెద్దలు మరియు వైకల్య సహాయ మార్గదర్శకం." },
    { id:"digital-help-centres", title:"డిజిటల్ సహాయ కేంద్రాలు", description:"ధృవీకరించిన ప్రజా సేవా కేంద్రాల చిరునామా, ఫోన్, గంటలు మరియు మ్యాప్ చూడండి." },
    { id:"chitti", title:"చిట్టి AI వాయిస్ సహాయకుడు", description:"ప్రత్యక్ష AI సేవ ఇంకా అనుసంధానించబడలేదు." },
    { id:"skills-development", title:"నైపుణ్య అభివృద్ధి", description:"ధృవీకరించిన కోర్సులు మరియు శిక్షణ వివరాలు అందుబాటులో లేవు." },
  ],
  en: [
    { id:"poor-families", title:"Help for Poor Families", description:"Basic guidance and support pathways for families in need." },
    { id:"government-schemes", title:"Government Schemes", description:"Simple information about public assistance services." },
    { id:"farmers", title:"Help for Farmers", description:"General information and support options for farmers." },
    { id:"weather", title:"Weather Information", description:"Verified live weather data is not connected." },
    { id:"women", title:"Help for Women", description:"Community services and guidance relevant to women." },
    { id:"students", title:"Help for Students", description:"Information for learning, examinations, and next steps." },
    { id:"health-services", title:"Health Services", description:"General health information, not a medical diagnosis." },
    { id:"jobs-employment", title:"Jobs and Employment", description:"Information for skills, training, and job search." },
    { id:"sports-travel", title:"Sports and Travel", description:"Verified local sports and travel details are unavailable." },
    { id:"village-issues", title:"Village Issues", description:"A simple way to understand common village concerns." },
    { id:"local-news", title:"Local News", description:"A verified local news feed is not configured." },
    { id:"digital-health", title:"Digital Health Center", description:"Basic digital guidance for health questions." },
    { id:"education-scholarships", title:"Education and Scholarships", description:"Information about study support and scholarship programs." },
    { id:"tribal-support", title:"Tribal Community Support", description:"Community support information for tribal families." },
    { id:"community-support", title:"Women, Youth & Special Support", description:"Guidance for women, youth, senior citizens and disability support." },
    { id:"digital-help-centres", title:"Digital Help Centres", description:"Find verified public-service addresses, phones, hours and map directions." },
    { id:"chitti", title:"CHITTI AI Voice Assistant", description:"A live AI service is not configured." },
    { id:"skills-development", title:"Skills Development", description:"Verified course and training details are unavailable." },
  ],
  hi: [
    { id:"poor-families", title:"गरीब परिवारों के लिए सहायता", description:"जरूरतमंद परिवारों के लिए बुनियादी मार्गदर्शन।" },
    { id:"government-schemes", title:"सरकारी योजनाएँ", description:"सार्वजनिक सहायता सेवाओं की सरल जानकारी।" },
    { id:"farmers", title:"किसानों के लिए सहायता", description:"किसानों के लिए सामान्य जानकारी और सहायता विकल्प।" },
    { id:"weather", title:"मौसम की जानकारी", description:"सत्यापित लाइव मौसम डेटा कनेक्ट नहीं है।" },
    { id:"women", title:"महिलाओं के लिए सहायता", description:"महिलाओं से संबंधित सामुदायिक सेवाएँ और मार्गदर्शन।" },
    { id:"students", title:"छात्रों के लिए सहायता", description:"पढ़ाई, परीक्षा और आगे की योजना की जानकारी।" },
    { id:"health-services", title:"स्वास्थ्य सेवाएँ", description:"सामान्य स्वास्थ्य जानकारी; चिकित्सा निदान नहीं।" },
    { id:"jobs-employment", title:"नौकरी और रोज़गार", description:"कौशल, प्रशिक्षण और नौकरी खोज की जानकारी।" },
    { id:"sports-travel", title:"खेल और यात्रा", description:"सत्यापित स्थानीय खेल और यात्रा विवरण उपलब्ध नहीं हैं।" },
    { id:"village-issues", title:"गाँव की समस्याएँ", description:"सामान्य गाँव संबंधी चिंताओं को समझने का सरल तरीका।" },
    { id:"local-news", title:"स्थानीय समाचार", description:"सत्यापित स्थानीय समाचार फ़ीड कॉन्फ़िगर नहीं है।" },
    { id:"digital-health", title:"डिजिटल स्वास्थ्य केंद्र", description:"स्वास्थ्य प्रश्नों के लिए बुनियादी डिजिटल मार्गदर्शन।" },
    { id:"education-scholarships", title:"शिक्षा और छात्रवृत्ति", description:"अध्ययन सहायता और छात्रवृत्ति कार्यक्रमों की जानकारी।" },
    { id:"tribal-support", title:"जनजातीय समुदाय सहायता", description:"जनजातीय परिवारों के लिए सामुदायिक सहायता।" },
    { id:"community-support", title:"महिला, युवा और विशेष सहायता", description:"महिला, युवा, वरिष्ठ नागरिक और दिव्यांग सहायता का मार्गदर्शन।" },
    { id:"digital-help-centres", title:"डिजिटल सहायता केंद्र", description:"सत्यापित सार्वजनिक सेवा केंद्रों का पता, फोन, समय और मानचित्र खोजें।" },
    { id:"chitti", title:"चिट्टी AI वॉयस सहायक", description:"लाइव AI सेवा कॉन्फ़िगर नहीं है।" },
    { id:"skills-development", title:"कौशल विकास", description:"सत्यापित कोर्स और प्रशिक्षण विवरण उपलब्ध नहीं हैं।" },
  ],
};
