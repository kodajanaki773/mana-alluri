import { AlertTriangle, ArrowRight, ExternalLink, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import type { Language } from "../i18n";
import { LiveDataNotice } from "./shared/LiveDataNotice";

const copy = {
  te: {
    aboutTitle:"మన అల్లూరి గురించి", aboutText:"మన అల్లూరి అనేది సర్వజనులకు స్వతంత్ర సహాయ వేదిక. పథకాలు, గ్రామ సేవలు, విద్య, ఉపాధి మరియు స్థానిక మార్గదర్శకానికి సహాయపడుతుంది. ఇది ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    districtTitle:"అల్లూరి జిల్లా గురించి", districtText:"జిల్లా వివరాలు, మండలాలు, గ్రామాలు మరియు సేవా కేంద్రాలను ధృవీకరించిన ఫలితాలతో చూడండి.",
    loginTitle:"లాగిన్ & నమోదు", loginText:"ప్రజా ఖాతా నమోదు అందుబాటులో లేదు. అనుమతించిన నిర్వాహకులు ఫిర్యాదులను పరిశీలించడానికి లాగిన్ చేయవచ్చు.", adminSignIn:"నిర్వాహక ఫిర్యాదు డాష్‌బోర్డ్",
    contactTitle:"సంప్రదించండి & సహాయం", contactText:"ధృవీకరించిన సహాయ కేంద్ర సంప్రదింపు వివరాలు అందుబాటులో లేవు. తక్షణ ప్రమాదంలో స్థానిక అత్యవసర సేవలను సంప్రదించండి.",
    privacyTitle:"గోప్యతా విధానం", privacyText:"సర్వర్ ఫిర్యాదులలో పేరు, ఫోన్, వర్గం, గ్రామం మరియు వివరణ ఈ అప్లికేషన్ MongoDBలో నిల్వ చేయబడతాయి; ప్రభుత్వ అధికారులకు పంపబడవు. API అందుబాటులో లేనప్పుడు పరికరంలో మాత్రమే సేవ్ చేస్తే ఫిర్యాదు వివరాలు బ్రౌజర్‌లో నిల్వ అవుతాయి, చిత్రాలు నిల్వ కావు. సర్వర్ రికార్డుల తొలగింపు గడువు కాన్ఫిగర్ చేయలేదు. ఆధార్ లేదా బ్యాంకు వివరాలు అడగబడవు.",
    disclaimerTitle:"నిరాకరణ", disclaimerText:"సమాచారం మార్గదర్శకానికి మాత్రమే. అర్హత, ప్రయోజనం లేదా ఫలితం హామీ కాదు.",
    emergencyTitle:"అత్యవసర సహాయం", emergencyText:"తక్షణ ప్రమాదం ఉంటే స్థానిక అత్యవసర సేవలను సంప్రదించండి. ఈ వేదిక ధృవీకరించిన అత్యవసర సంప్రదింపు వివరాలను అందించదు.",
    notFoundTitle:"పేజీ అందుబాటులో లేదు", notFoundText:"ఈ లింక్ చెల్లదు లేదా పేజీ ఇంకా అందుబాటులో లేదు.",
    unavailable:"సమాచారం ప్రస్తుతం అందుబాటులో లేదు. సంబంధిత అధికారిక వెబ్‌సైట్‌ను సందర్శించండి.",
    home:"హోమ్", district:"జిల్లా & మండలాలు", villages:"నా గ్రామం", emergency:"అత్యవసర నంబర్లు", services:"సేవలు",
  },
  en: {
    aboutTitle:"About Mana Alluri", aboutText:"Mana Alluri is an independent public-assistance platform for schemes, village services, education, employment and local guidance. It is not a government website.",
    districtTitle:"About the District", districtText:"Use verified district, mandal, village and service-centre information.",
    loginTitle:"Login & Registration", loginText:"Public account registration is unavailable. Authorized administrators can sign in to review complaints.", adminSignIn:"Administrator complaint dashboard",
    contactTitle:"Contact & Help", contactText:"Verified help-centre contact details are unavailable. For immediate danger, contact local emergency services.",
    privacyTitle:"Privacy Policy", privacyText:"Server complaint names, phone numbers, category, village and description are stored in this application's MongoDB and are not sent to government authorities. If the API is unavailable and you choose device-only storage, report text is kept in this browser; images are not saved. Server-record deletion is not configured. Aadhaar or bank details are not requested.",
    disclaimerTitle:"Disclaimer", disclaimerText:"Information is guidance only. Eligibility, benefits or outcomes are not guaranteed.",
    emergencyTitle:"Emergency Help", emergencyText:"For immediate danger, contact local emergency services. This platform does not provide verified emergency contact details.",
    notFoundTitle:"Page Not Found", notFoundText:"This link is invalid or the page is not available.",
    unavailable:"Information is currently unavailable. Visit the relevant official website.",
    home:"Home", district:"District & Mandals", villages:"My Village", emergency:"Emergency Contacts", services:"Services",
  },
  hi: {
    aboutTitle:"मन अल्लूरी के बारे में", aboutText:"मन अल्लूरी योजनाओं, गाँव सेवाओं, शिक्षा, रोज़गार और स्थानीय मार्गदर्शन के लिए एक स्वतंत्र सार्वजनिक सहायता मंच है। यह सरकारी वेबसाइट नहीं है।",
    districtTitle:"जिले के बारे में", districtText:"सत्यापित जिला, मंडल, गाँव और सेवा-केंद्र जानकारी देखें।",
    loginTitle:"लॉगिन और पंजीकरण", loginText:"सार्वजनिक खाता पंजीकरण उपलब्ध नहीं है। अधिकृत व्यवस्थापक शिकायतों की समीक्षा के लिए साइन इन कर सकते हैं।", adminSignIn:"व्यवस्थापक शिकायत डैशबोर्ड",
    contactTitle:"संपर्क और सहायता", contactText:"सत्यापित सहायता केंद्र संपर्क विवरण उपलब्ध नहीं हैं। तत्काल खतरे में स्थानीय आपातकालीन सेवाओं से संपर्क करें।",
    privacyTitle:"गोपनीयता नीति", privacyText:"सर्वर शिकायतों का नाम, फोन नंबर, श्रेणी, गाँव और विवरण इस एप्लिकेशन के MongoDB में संग्रहीत होते हैं; सरकारी अधिकारियों को नहीं भेजे जाते। API उपलब्ध न होने पर डिवाइस-केवल विकल्प चुनने से रिपोर्ट का पाठ इसी ब्राउज़र में रहता है; चित्र सहेजे नहीं जाते। सर्वर रिकॉर्ड हटाने की अवधि कॉन्फ़िगर नहीं है। आधार या बैंक विवरण नहीं माँगे जाते।",
    disclaimerTitle:"अस्वीकरण", disclaimerText:"जानकारी केवल मार्गदर्शन है। पात्रता, लाभ या परिणाम की गारंटी नहीं है।",
    emergencyTitle:"आपातकालीन सहायता", emergencyText:"तत्काल खतरे में स्थानीय आपातकालीन सेवाओं से संपर्क करें। यह मंच सत्यापित आपातकालीन संपर्क विवरण नहीं देता।",
    notFoundTitle:"पेज नहीं मिला", notFoundText:"यह लिंक अमान्य है या पेज उपलब्ध नहीं है।",
    unavailable:"जानकारी अभी उपलब्ध नहीं है। संबंधित आधिकारिक वेबसाइट देखें।",
    home:"मुख्य पृष्ठ", district:"जिला एवं मंडल", villages:"मेरा गाँव", emergency:"आपातकालीन संपर्क", services:"सेवाएँ",
  },
} as const;

function CrossLinks({ language }: { language: Language }) {
  const t = copy[language];
  return (
    <nav className="shared-page-links" aria-label={t.services}>
      <Link to="/">{t.home}<ArrowRight /></Link>
      <Link to="/district-finder">{t.district}<ArrowRight /></Link>
      <Link to="/my-village">{t.villages}<ArrowRight /></Link>
      <Link to="/emergency">{t.emergency}<ArrowRight /></Link>
    </nav>
  );
}

export function AboutPage({ language, district = false }: { language: Language; district?: boolean }) {
  const t = copy[language];
  return (
    <main className="shared-info-page" id="main-content">
      <h1>{district ? t.districtTitle : t.aboutTitle}</h1>
      <p>{district ? t.districtText : t.aboutText}</p>
      <CrossLinks language={language} />
    </main>
  );
}

export function ContactHelpPage({ language }: { language: Language }) {
  const t = copy[language];
  return (
    <main className="shared-info-page" id="main-content">
      <h1>{t.contactTitle}</h1>
      <p>{t.contactText}</p>
      <a
        className="shared-ai-assistant-link"
        href="https://share.gemini.google/hkqtbNq1WM0h"
        target="_blank"
        rel="noopener noreferrer"
      >
        AI సహాయం (Open Alluri Mitra AI) <ExternalLink aria-hidden="true" />
      </a>
      <LiveDataNotice language={language} />
      <CrossLinks language={language} />
    </main>
  );
}

export function PolicyPage({ language, kind }: { language: Language; kind: "privacy" | "disclaimer" }) {
  const t = copy[language];
  return (
    <main className="shared-info-page" id="main-content">
      <h1>{kind === "privacy" ? t.privacyTitle : t.disclaimerTitle}</h1>
      <p>{kind === "privacy" ? t.privacyText : t.disclaimerText}</p>
      <CrossLinks language={language} />
    </main>
  );
}

export function EmergencyHelpPage({ language }: { language: Language }) {
  const t = copy[language];
  return (
    <main className="shared-info-page emergency-info-page" id="main-content" role="alert">
      <AlertTriangle />
      <h1>{t.emergencyTitle}</h1>
      <p>{t.emergencyText}</p>
      <Link className="shared-primary-link" to="/emergency">{t.emergency}<ArrowRight /></Link>
    </main>
  );
}

export function NotFoundPage({ language }: { language: Language }) {
  const t = copy[language];
  return (
    <main className="shared-info-page" id="main-content">
      <h1>{t.notFoundTitle}</h1>
      <p>{t.notFoundText}</p>
      <CrossLinks language={language} />
    </main>
  );
}

export function LoginPage({ language }: { language: Language }) {
  const t = copy[language];
  return (
    <main className="shared-info-page" id="main-content">
      <ShieldCheck />
      <h1>{t.loginTitle}</h1>
      <p>{t.loginText}</p>
      <LiveDataNotice language={language} />
      <Link className="shared-primary-link" to="/admin-dashboard">{t.adminSignIn}<ArrowRight /></Link>
    </main>
  );
}
