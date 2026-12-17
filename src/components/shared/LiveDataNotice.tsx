import type { Language } from "../../i18n";

const copy: Record<Language, { title: string; description: string; sourceLink: string }> = {
  te: {
    title: "ప్రత్యక్ష సమాచారం మూలం ఆధారంగా చూపబడుతుంది",
    description: "API నడుస్తున్నప్పుడు వాతావరణ అభ్యర్థనలు Open-Meteoకు వెళ్తాయి. గ్రామ డైరెక్టరీలో అందించిన పేర్లు, కోడ్‌లు యథాతథంగా చూపబడతాయి; పూర్తి కోడ్ లేని చోట — కనిపిస్తుంది. గ్రామ డాష్‌బోర్డ్ గణాంకాలు నమూనా మాత్రమే.",
    sourceLink: "అధికారిక మూలాన్ని తెరవండి",
  },
  en: {
    title: "Live information depends on its data source",
    description: "Weather requests use Open-Meteo when the API is running. Village directory names and codes are shown as supplied; entries without a complete code show a dash. Village dashboard figures are samples.",
    sourceLink: "Open official source",
  },
  hi: {
    title: "लाइव जानकारी उसके डेटा स्रोत पर निर्भर करती है",
    description: "API चलने पर मौसम अनुरोध Open-Meteo का उपयोग करते हैं। गाँव निर्देशिका के नाम और कोड उपलब्ध सूची के अनुसार दिखाए जाते हैं; पूरे कोड के बिना प्रविष्टियों में डैश है। गाँव डैशबोर्ड के आँकड़े नमूने हैं।",
    sourceLink: "आधिकारिक स्रोत खोलें",
  },
};

const localVillageCopy: Record<Language, { title: string; description: string; sourceLink: string }> = {
  te: {
    title: "స్థానిక గ్రామ డెమో · API అవసరం లేదు",
    description: "ఈ పేజీ గ్రామ ఎంపికలు, శోధన, డాష్‌బోర్డ్, ఫిర్యాదులను ఈ బ్రౌజర్‌లోనే నిర్వహిస్తుంది. చూపే గ్రామాలు, కోడ్‌లు, మౌలిక సదుపాయ వివరాలు కల్పిత నమూనాలు; ఫిర్యాదులు ఈ పరికరంలో మాత్రమే ఉంటాయి.",
    sourceLink: "",
  },
  en: {
    title: "Local village demo · no API required",
    description: "Village selection, search, dashboard, and reports run in this browser. Village names, codes, and infrastructure details are fictional demo data; reports stay on this device only.",
    sourceLink: "",
  },
  hi: {
    title: "स्थानीय गाँव डेमो · API की आवश्यकता नहीं",
    description: "गाँव चयन, खोज, डैशबोर्ड और शिकायतें इसी ब्राउज़र में चलती हैं। गाँव के नाम, कोड और बुनियादी ढाँचे के विवरण काल्पनिक डेमो डेटा हैं; शिकायतें केवल इस डिवाइस पर रहती हैं।",
    sourceLink: "",
  },
};

export function LiveDataNotice({ language, sourceUrl, localVillage = false }: { language: Language; sourceUrl?: string; localVillage?: boolean }) {
  const text = localVillage ? localVillageCopy[language] : copy[language];
  const isHttpUrl = (value: string) => {
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  };

  return (
    <aside className="live-data-notice" role="status">
      <strong>{text.title}</strong>
      <p>{text.description}</p>
      {!localVillage && sourceUrl && isHttpUrl(sourceUrl) && (
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer">{text.sourceLink}</a>
      )}
    </aside>
  );
}
