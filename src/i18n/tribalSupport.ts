export type TribalLanguage = "te" | "en" | "hi";

interface TribalSupportCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  safetyNotice: string;
  directoryTitle: string;
  directoryHint: string;
  noVerifiedCentres: string;
  lastChecked: string;
  mandal: string;
  centreFinderLink: string;
}

export const tribalSupportCopy: Record<TribalLanguage, TribalSupportCopy> = {
  te: {
    title: "గిరిజన సమాజ సహాయం",
    subtitle: "సంక్షేమం, విద్య, ఆరోగ్యం, జీవనోపాధి, హక్కులు మరియు స్థానిక సేవలకు సంబంధించిన ధృవీకరించిన సమాచారం ఇక్కడ ప్రచురించబడుతుంది.",
    independentNotice: "ఇది స్వతంత్ర సమాచార వేదిక. ఇది ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    safetyNotice: "ఇది సాధారణ సమాచార వేదిక మాత్రమే. వైద్య నిర్ధారణ లేదా పంట దిగుబడి హామీ ఇవ్వదు.",
    directoryTitle: "స్థానిక సహాయ కేంద్రాలు & వనరులు",
    directoryHint: "జిల్లా డేటాబేస్ నుంచి ధృవీకరించిన కేంద్రాలు లోడ్ అవుతాయి. అధికారిక మూలంతో నిర్వాహకుడు ధృవీకరించిన రికార్డులు మాత్రమే చూపబడతాయి; ప్రతి నిమిషం తాజా సమాచారం కోసం తనిఖీ చేస్తుంది.",
    noVerifiedCentres: "ఈ జిల్లాకు ధృవీకరించిన కేంద్రాల రికార్డులు ఇంకా ప్రచురించలేదు. అధికారిక మూలాన్ని జోడించి నిర్వాహకుడు ఆమోదించిన తర్వాత అవి ఇక్కడ కనిపిస్తాయి.",
    lastChecked: "చివరిగా తనిఖీ చేసిన సమయం",
    mandal: "మండలం",
    centreFinderLink: "సహాయ కేంద్రాల స్థితిని చూడండి",
  },
  en: {
    title: "Tribal Community Support",
    subtitle: "Verified information about welfare, education, health, livelihoods, rights and local services will be published here.",
    independentNotice: "This is an independent information service, not a government website.",
    safetyNotice: "This is an information service only. It does not provide medical diagnosis or guarantee crop outcomes.",
    directoryTitle: "Local help centres and resources",
    directoryHint: "Verified centres load from the district database. Only records approved by an administrator with an official source are shown; the list refreshes every minute.",
    noVerifiedCentres: "No verified centre records are published for this district yet. They will appear here after an administrator adds and approves an official source.",
    lastChecked: "Last checked",
    mandal: "Mandal",
    centreFinderLink: "Check help-centre availability",
  },
  hi: {
    title: "जनजातीय समुदाय सहायता",
    subtitle: "कल्याण, शिक्षा, स्वास्थ्य, आजीविका, अधिकार और स्थानीय सेवाओं की सत्यापित जानकारी यहाँ प्रकाशित होगी।",
    independentNotice: "यह एक स्वतंत्र सूचना सेवा है, सरकारी वेबसाइट नहीं।",
    safetyNotice: "यह केवल सूचना सेवा है। यह चिकित्सा निदान या फसल परिणाम की गारंटी नहीं देती।",
    directoryTitle: "स्थानीय सहायता केंद्र और संसाधन",
    directoryHint: "सत्यापित केंद्र जिला डेटाबेस से लोड होते हैं। केवल आधिकारिक स्रोत के साथ व्यवस्थापक द्वारा स्वीकृत रिकॉर्ड दिखते हैं; सूची हर मिनट ताज़ा होती है।",
    noVerifiedCentres: "इस जिले के लिए अभी कोई सत्यापित केंद्र रिकॉर्ड प्रकाशित नहीं है। व्यवस्थापक द्वारा आधिकारिक स्रोत जोड़कर स्वीकृत करने के बाद वे यहाँ दिखेंगे।",
    lastChecked: "अंतिम जाँच",
    mandal: "मंडल",
    centreFinderLink: "सहायता केंद्र की उपलब्धता देखें",
  },
};
