import type { Language } from "../../i18n";

const copy: Record<Language, { title: string; description: string; sourceLink: string }> = {
  te: {
    title: "ప్రత్యక్ష సమాచారం మూలం ఆధారంగా చూపబడుతుంది",
    description: "API నడుస్తున్నప్పుడు వాతావరణ అభ్యర్థనలు Open-Meteoకు వెళ్తాయి. గ్రామ డైరెక్టరీ, డాష్‌బోర్డ్‌లో నిర్వాహకులు ధృవీకరించిన API రికార్డులు మాత్రమే కనిపిస్తాయి; రికార్డులు లేకపోతే ఖాళీ స్థితి చూపబడుతుంది.",
    sourceLink: "అధికారిక మూలాన్ని తెరవండి",
  },
  en: {
    title: "Live information depends on its data source",
    description: "Weather requests use Open-Meteo when the API is running. The village directory and dashboard show only administrator-verified API records; when none are available, an empty state is shown.",
    sourceLink: "Open official source",
  },
  hi: {
    title: "लाइव जानकारी उसके डेटा स्रोत पर निर्भर करती है",
    description: "API चलने पर मौसम अनुरोध Open-Meteo का उपयोग करते हैं। गाँव निर्देशिका और डैशबोर्ड में केवल व्यवस्थापक द्वारा सत्यापित API रिकॉर्ड दिखते हैं; रिकॉर्ड न होने पर खाली स्थिति दिखाई जाती है।",
    sourceLink: "आधिकारिक स्रोत खोलें",
  },
};

const localVillageCopy: Record<Language, { title: string; description: string; sourceLink: string }> = {
  te: {
    title: "గ్రామ పంచాయతీ, గ్రామ పేర్ల ధృవీకరణ స్థితి స్పష్టంగా చూపబడుతుంది",
    description: "వినియోగదారు అందించిన పేర్లు ధృవీకరించలేదని గుర్తించబడతాయి. గ్రామ సేవలు, ధృవీకరించిన వివరాలు అడ్మిన్ ఆమోదం తర్వాతే చూపబడతాయి. ఫిర్యాదులు అప్లికేషన్ డేటాబేస్‌లో నిల్వ అవుతాయి; ప్రభుత్వ అధికారులకు స్వయంచాలకంగా పంపబడవు.",
    sourceLink: "",
  },
  en: {
    title: "Gram Panchayat and village names show their verification status",
    description: "User-supplied names are labeled unverified. Village services and verified details appear only after administrator approval. Complaints stay in this application's database and are not automatically forwarded to government authorities.",
    sourceLink: "",
  },
  hi: {
    title: "ग्राम पंचायत और गाँव के नामों की सत्यापन स्थिति स्पष्ट दिखाई जाती है",
    description: "उपयोगकर्ता द्वारा दिए गए नाम असत्यापित के रूप में चिह्नित हैं। गाँव सेवाएँ और सत्यापित विवरण व्यवस्थापक की मंज़ूरी के बाद ही दिखते हैं। शिकायतें इसी एप्लिकेशन के डेटाबेस में रहती हैं और सरकारी अधिकारियों को अपने आप नहीं भेजी जातीं।",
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
