export type PoorFamilyLanguage = "te" | "en" | "hi";

interface PoorFamilyCopy {
  title: string;
  subtitle: string;
  independentNotice: string;
  privacyNotice: string;
  documentGuidanceTitle: string;
  documentGuidance: string;
  officialHelpTitle: string;
  officialHelpGuidance: string;
  helpCentreLink: string;
}

export const poorFamilyHelpCopy: Record<PoorFamilyLanguage, PoorFamilyCopy> = {
  te: {
    title: "పేద కుటుంబాలకు సహాయం",
    subtitle: "సంక్షేమ సమాచారం మరియు సహాయ మార్గాలు ప్రస్తుతం ప్రత్యక్షంగా అందుబాటులో లేవు.",
    independentNotice: "ఇది స్వతంత్ర సహాయ వేదిక; ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    privacyNotice: "ఈ వేదికకు ఆధార్, బ్యాంకు వివరాలు లేదా పత్రాల ప్రతులు పంపవద్దు. మేము పత్రాలు సేకరించము.",
    documentGuidanceTitle: "పత్రాల గురించి",
    documentGuidance: "పత్రాల అవసరాలు ఒక్కో అధికారిక సేవకు మారవచ్చు. ధృవీకరించిన చెక్‌లిస్టు ఇక్కడ లేదు. పత్రాలు సమర్పించే ముందు సంబంధిత అధికారిక కార్యాలయం లేదా వెబ్‌సైట్‌లో నిర్ధారించండి.",
    officialHelpTitle: "అధికారిక సహాయం ఎక్కడ పొందాలి",
    officialHelpGuidance: "సంబంధిత అధికారిక శాఖ వెబ్‌సైట్‌ను సందర్శించండి లేదా స్థానిక ప్రజా సేవా కార్యాలయాన్ని సంప్రదించండి. నిర్దిష్ట కార్యాలయ వివరాలు ధృవీకరించలేదు.",
    helpCentreLink: "సహాయ కేంద్రాల స్థితిని చూడండి",
  },
  en: {
    title: "Help for Low-Income Families",
    subtitle: "Live welfare information and support pathways are not currently available.",
    independentNotice: "This is an independent help platform, not a government website.",
    privacyNotice: "Do not send Aadhaar, bank details or document copies to this platform. We do not collect documents.",
    documentGuidanceTitle: "About documents",
    documentGuidance: "Document requirements vary by official service. No checklist is verified here. Confirm requirements with the relevant official office or website before submitting documents.",
    officialHelpTitle: "Where to seek official help",
    officialHelpGuidance: "Visit the relevant official department website or contact a local public-service office. Specific office details have not been verified here.",
    helpCentreLink: "Check help-centre availability",
  },
  hi: {
    title: "कम आय वाले परिवारों के लिए सहायता",
    subtitle: "लाइव कल्याण जानकारी और सहायता मार्ग अभी उपलब्ध नहीं हैं।",
    independentNotice: "यह एक स्वतंत्र सहायता मंच है, सरकारी वेबसाइट नहीं।",
    privacyNotice: "इस मंच पर आधार, बैंक विवरण या दस्तावेज़ों की प्रतियाँ न भेजें। हम दस्तावेज़ एकत्र नहीं करते।",
    documentGuidanceTitle: "दस्तावेज़ों के बारे में",
    documentGuidance: "दस्तावेज़ों की आवश्यकता हर आधिकारिक सेवा के लिए अलग हो सकती है। यहाँ कोई सूची सत्यापित नहीं है। दस्तावेज़ जमा करने से पहले संबंधित आधिकारिक कार्यालय या वेबसाइट से पुष्टि करें।",
    officialHelpTitle: "आधिकारिक सहायता कहाँ लें",
    officialHelpGuidance: "संबंधित आधिकारिक विभाग की वेबसाइट देखें या स्थानीय जन-सेवा कार्यालय से संपर्क करें। विशिष्ट कार्यालय विवरण यहाँ सत्यापित नहीं हैं।",
    helpCentreLink: "सहायता केंद्र की उपलब्धता देखें",
  },
};
