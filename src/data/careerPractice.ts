import type { Language } from "../i18n";

export type PracticeCategory = "english" | "aptitude" | "reasoning" | "computer";

export interface PracticeQuestion {
  id: string;
  prompt: Record<Language, string>;
  options: Record<Language, string[]>;
  answerIndex: number;
  explanation: Record<Language, string>;
}

export const practiceQuestions: Record<PracticeCategory, PracticeQuestion[]> = {
  english: [
    {
      id: "english-correct-sentence",
      prompt: {
        en: "Choose the grammatically correct sentence.",
        te: "వ్యాకరణపరంగా సరైన వాక్యాన్ని ఎంచుకోండి.",
        hi: "व्याकरण की दृष्टि से सही वाक्य चुनें।",
      },
      options: {
        en: ["She walk to work.", "She walks to work.", "She walking to work."],
        te: ["She walk to work.", "She walks to work.", "She walking to work."],
        hi: ["She walk to work.", "She walks to work.", "She walking to work."],
      },
      answerIndex: 1,
      explanation: {
        en: "With “she” in the simple present, the verb takes -s: “walks.”",
        te: "సాధారణ వర్తమాన కాలంలో “she” తర్వాత క్రియకు -s చేరుతుంది: “walks.”",
        hi: "सामान्य वर्तमान काल में “she” के साथ क्रिया में -s जुड़ता है: “walks।”",
      },
    },
    {
      id: "english-ready",
      prompt: {
        en: "Choose the best word: “They ___ ready.”",
        te: "సరైన పదాన్ని ఎంచుకోండి: “They ___ ready.”",
        hi: "सही शब्द चुनें: “They ___ ready।”",
      },
      options: {
        en: ["is", "am", "are"],
        te: ["is", "am", "are"],
        hi: ["is", "am", "are"],
      },
      answerIndex: 2,
      explanation: {
        en: "“They” is paired with “are”: “They are ready.”",
        te: "“They” తో “are” ఉపయోగిస్తారు: “They are ready.”",
        hi: "“They” के साथ “are” आता है: “They are ready।”",
      },
    },
    {
      id: "english-borrow",
      prompt: {
        en: "What does “borrow” mean?",
        te: "“Borrow” అనే ఆంగ్ల పదానికి అర్థం ఏమిటి?",
        hi: "“Borrow” का अर्थ क्या है?",
      },
      options: {
        en: ["To take something and return it later", "To give something away forever", "To make something smaller"],
        te: ["ఒక వస్తువును తీసుకుని తర్వాత తిరిగి ఇవ్వడం", "ఒక వస్తువును శాశ్వతంగా ఇచ్చేయడం", "ఒక వస్తువును చిన్నదిగా చేయడం"],
        hi: ["कोई चीज़ लेकर बाद में लौटाना", "कोई चीज़ हमेशा के लिए दे देना", "किसी चीज़ को छोटा करना"],
      },
      answerIndex: 0,
      explanation: {
        en: "To borrow is to receive something temporarily and return it.",
        te: "Borrow అంటే ఒక వస్తువును తాత్కాలికంగా తీసుకుని తిరిగి ఇవ్వడం.",
        hi: "Borrow का अर्थ है कोई चीज़ कुछ समय के लिए लेना और लौटाना।",
      },
    },
  ],
  aptitude: [
    {
      id: "aptitude-notebooks",
      prompt: {
        en: "One notebook costs ₹18. What is the cost of 4 notebooks at the same price?",
        te: "ఒక నోట్‌బుక్ ధర ₹18. అదే ధరతో 4 నోట్‌బుక్‌ల ధర ఎంత?",
        hi: "एक नोटबुक की कीमत ₹18 है। उसी कीमत पर 4 नोटबुक की कुल कीमत कितनी होगी?",
      },
      options: {
        en: ["₹62", "₹72", "₹82"],
        te: ["₹62", "₹72", "₹82"],
        hi: ["₹62", "₹72", "₹82"],
      },
      answerIndex: 1,
      explanation: {
        en: "Multiply 18 by 4: 18 × 4 = 72.",
        te: "18 ను 4 తో గుణించండి: 18 × 4 = 72.",
        hi: "18 को 4 से गुणा करें: 18 × 4 = 72।",
      },
    },
    {
      id: "aptitude-percent",
      prompt: {
        en: "What is 25% of 80?",
        te: "80 లో 25% ఎంత?",
        hi: "80 का 25% कितना है?",
      },
      options: {
        en: ["15", "20", "25"],
        te: ["15", "20", "25"],
        hi: ["15", "20", "25"],
      },
      answerIndex: 1,
      explanation: {
        en: "25% is one quarter. One quarter of 80 is 20.",
        te: "25% అంటే నాలుగో వంతు. 80 లో నాలుగో వంతు 20.",
        hi: "25% एक चौथाई है। 80 का एक चौथाई 20 है।",
      },
    },
    {
      id: "aptitude-apples",
      prompt: {
        en: "A basket has 30 apples. If 12 are taken out, how many remain?",
        te: "ఒక బుట్టలో 30 ఆపిల్స్ ఉన్నాయి. వాటిలో 12 తీస్తే ఎన్ని మిగులుతాయి?",
        hi: "एक टोकरी में 30 सेब हैं। 12 निकालने पर कितने बचेंगे?",
      },
      options: {
        en: ["18", "22", "42"],
        te: ["18", "22", "42"],
        hi: ["18", "22", "42"],
      },
      answerIndex: 0,
      explanation: {
        en: "Subtract 12 from 30: 30 − 12 = 18.",
        te: "30 నుంచి 12 తీసివేయండి: 30 − 12 = 18.",
        hi: "30 में से 12 घटाएँ: 30 − 12 = 18।",
      },
    },
  ],
  reasoning: [
    {
      id: "reasoning-doubling-sequence",
      prompt: {
        en: "What number comes next? 2, 4, 8, 16, ___",
        te: "తర్వాత వచ్చే సంఖ్య ఏది? 2, 4, 8, 16, ___",
        hi: "अगली संख्या कौन-सी है? 2, 4, 8, 16, ___",
      },
      options: {
        en: ["24", "30", "32"],
        te: ["24", "30", "32"],
        hi: ["24", "30", "32"],
      },
      answerIndex: 2,
      explanation: {
        en: "Each number doubles: 16 × 2 = 32.",
        te: "ప్రతి సంఖ్య రెండింతలు అవుతోంది: 16 × 2 = 32.",
        hi: "हर संख्या दोगुनी हो रही है: 16 × 2 = 32।",
      },
    },
    {
      id: "reasoning-days",
      prompt: {
        en: "A pattern lists Monday, Wednesday, Friday. Which day comes next if it continues the same way?",
        te: "సోమవారం, బుధవారం, శుక్రవారం అనే క్రమం ఉంది. ఇదే విధంగా కొనసాగితే తర్వాత ఏ రోజు వస్తుంది?",
        hi: "क्रम में सोमवार, बुधवार, शुक्रवार हैं। यही क्रम जारी रहे तो अगला दिन कौन-सा होगा?",
      },
      options: {
        en: ["Saturday", "Sunday", "Tuesday"],
        te: ["శనివారం", "ఆదివారం", "మంగళవారం"],
        hi: ["शनिवार", "रविवार", "मंगलवार"],
      },
      answerIndex: 1,
      explanation: {
        en: "The pattern skips one day each time: Monday, Wednesday, Friday, Sunday.",
        te: "ప్రతి సారి ఒక రోజును వదులుతోంది: సోమవారం, బుధవారం, శుక్రవారం, ఆదివారం.",
        hi: "हर बार बीच का एक दिन छोड़ा गया है: सोमवार, बुधवार, शुक्रवार, रविवार।",
      },
    },
    {
      id: "reasoning-turn",
      prompt: {
        en: "You face north and turn left. Which direction are you facing now?",
        te: "మీరు ఉత్తరం వైపు చూస్తూ ఎడమవైపు తిరిగారు. ఇప్పుడు ఏ దిశలో చూస్తున్నారు?",
        hi: "आप उत्तर की ओर मुख करके बाएँ मुड़ते हैं। अब आप किस दिशा में हैं?",
      },
      options: {
        en: ["East", "West", "South"],
        te: ["తూర్పు", "పడమర", "దక్షిణం"],
        hi: ["पूर्व", "पश्चिम", "दक्षिण"],
      },
      answerIndex: 1,
      explanation: {
        en: "Turning left from north points west.",
        te: "ఉత్తరం నుంచి ఎడమవైపు తిరిగితే పడమర దిశ వస్తుంది.",
        hi: "उत्तर से बाएँ मुड़ने पर पश्चिम दिशा होती है।",
      },
    },
  ],
  computer: [
    {
      id: "computer-hardware",
      prompt: {
        en: "Which term means the physical parts of a computer?",
        te: "కంప్యూటర్‌లో చేతితో తాకగల భాగాలను ఏ పదం సూచిస్తుంది?",
        hi: "कंप्यूटर के भौतिक भागों के लिए कौन-सा शब्द है?",
      },
      options: {
        en: ["Hardware", "Website", "Password"],
        te: ["హార్డ్‌వేర్", "వెబ్‌సైట్", "పాస్‌వర్డ్"],
        hi: ["हार्डवेयर", "वेबसाइट", "पासवर्ड"],
      },
      answerIndex: 0,
      explanation: {
        en: "Hardware means the physical components, such as a keyboard or screen.",
        te: "కీబోర్డ్ లేదా స్క్రీన్ వంటి భౌతిక భాగాలను హార్డ్‌వేర్ అంటారు.",
        hi: "कीबोर्ड या स्क्रीन जैसे भौतिक हिस्सों को हार्डवेयर कहते हैं।",
      },
    },
    {
      id: "computer-password",
      prompt: {
        en: "Which is a safer password habit?",
        te: "పాస్‌వర్డ్ విషయంలో ఏ అలవాటు మరింత సురక్షితం?",
        hi: "पासवर्ड के लिए कौन-सी आदत अधिक सुरक्षित है?",
      },
      options: {
        en: ["Share it with a stranger", "Use a long, unique password and keep it private", "Reuse a very short password everywhere"],
        te: ["తెలియని వ్యక్తితో పంచుకోవడం", "పొడవైన ప్రత్యేక పాస్‌వర్డ్ వాడి రహస్యంగా ఉంచడం", "ప్రతిచోటా ఒక చిన్న పాస్‌వర్డ్ వాడడం"],
        hi: ["किसी अनजान व्यक्ति से साझा करना", "लंबा, अलग पासवर्ड बनाकर निजी रखना", "हर जगह एक छोटा पासवर्ड दोहराना"],
      },
      answerIndex: 1,
      explanation: {
        en: "A long, unique password that is not shared is harder to guess and limits reuse risk.",
        te: "పొడవైన ప్రత్యేక పాస్‌వర్డ్‌ను పంచుకోకపోతే ఊహించడం కష్టం; ఇతర చోట్ల పాస్‌వర్డ్ వాడే ప్రమాదం తగ్గుతుంది.",
        hi: "लंबा, अलग और निजी पासवर्ड अनुमान लगाना कठिन बनाता है और दोबारा उपयोग का जोखिम घटाता है।",
      },
    },
    {
      id: "computer-backspace",
      prompt: {
        en: "On a typical keyboard, which key removes the character just before the cursor?",
        te: "సాధారణ కీబోర్డ్‌లో కర్సర్‌కు ముందు ఉన్న అక్షరాన్ని ఏ కీ తొలగిస్తుంది?",
        hi: "सामान्य कीबोर्ड पर कर्सर से ठीक पहले का अक्षर कौन-सी कुंजी हटाती है?",
      },
      options: {
        en: ["Backspace", "Enter", "Shift"],
        te: ["Backspace", "Enter", "Shift"],
        hi: ["Backspace", "Enter", "Shift"],
      },
      answerIndex: 0,
      explanation: {
        en: "Backspace usually deletes the character before the cursor.",
        te: "Backspace సాధారణంగా కర్సర్‌కు ముందు ఉన్న అక్షరాన్ని తొలగిస్తుంది.",
        hi: "Backspace आमतौर पर कर्सर से पहले का अक्षर हटाती है।",
      },
    },
  ],
};

