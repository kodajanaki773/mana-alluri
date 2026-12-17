export type ChittiLanguage = "te" | "en" | "hi";

interface ChittiCopy {
  title: string;
  subtitle: string;
  privacy: string;
}

export const chittiCopy: Record<ChittiLanguage, ChittiCopy> = {
  te: {
    title: "చిట్టి AI వాయిస్ సహాయకుడు",
    subtitle: "ప్రత్యక్ష AI సమాధాన సేవ అనుసంధానించబడలేదు. ధృవీకరించిన సమాచారం మాత్రమే చూపించేందుకు ఈ సహాయకుడు ప్రస్తుతం అందుబాటులో లేదు.",
    privacy: "ఈ పేజీ మీ మైక్రోఫోన్‌ను యాక్సెస్ చేయదు. భవిష్యత్తులో బ్రౌజర్ వాయిస్ గుర్తింపు అందుబాటులో ఉంటే, ఆడియో బ్రౌజర్ ప్రదాతకు పంపబడవచ్చు.",
  },
  en: {
    title: "CHITTI AI Voice Assistant",
    subtitle: "A live AI answer service is not configured. This assistant is unavailable until it can provide verified information.",
    privacy: "This page does not access your microphone. If browser speech recognition is added in the future, audio may be sent to the browser provider.",
  },
  hi: {
    title: "चिट्टी AI वॉयस सहायक",
    subtitle: "लाइव AI उत्तर सेवा कॉन्फ़िगर नहीं है। सत्यापित जानकारी उपलब्ध होने तक यह सहायक काम नहीं करता।",
    privacy: "यह पृष्ठ आपके माइक्रोफ़ोन तक पहुँच नहीं करता। भविष्य में ब्राउज़र वॉयस पहचान जोड़ने पर ऑडियो ब्राउज़र प्रदाता को भेजा जा सकता है।",
  },
};
