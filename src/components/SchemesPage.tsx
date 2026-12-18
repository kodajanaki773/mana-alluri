import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Home, Landmark, RefreshCw, Search } from "lucide-react";
import { AudioButton } from "./shared";
import { WhatsAppShare } from "./shared/WhatsAppShare";
import {
  schemeService,
  type SchemeBeneficiary,
  type SchemeCategory,
  type SchemeRecord,
} from "../services/schemeService";
import { usePortalDataRevision } from "../services/liveUpdates";

type Language = "te" | "en" | "hi";
type SchemeCopy = {
  title: string;
  subtitle: string;
  loading: string;
  error: string;
  errorHint: string;
  noRecords: string;
  eligibilityNotice: string;
  home: string;
  search: string;
  searchPlaceholder: string;
  category: string;
  allCategories: string;
  beneficiary: string;
  allBeneficiaries: string;
  viewDetails: string;
  officialWebsite: string;
  informationSource: string;
  beneficiaries: string;
  readAloud: string;
  stopReading: string;
  voiceUnavailable: string;
  eligibility: string;
  benefits: string;
  documents: string;
  applicationProcess: string;
  department: string;
  lastVerified: string;
  back: string;
  retry: string;
  refresh: string;
  noResults: string;
  notFound: string;
};

const copy: Record<Language, SchemeCopy> = {
  te: {
    title: "ప్రభుత్వ పథకాలు",
    subtitle: "అధికారిక మూలాల ఆధారంగా పథకాల వివరాలు. అర్హత మరియు ప్రయోజనాలు ప్రస్తుత అధికారిక మార్గదర్శకాలపై ఆధారపడి ఉంటాయి.",
    loading: "పథక రికార్డులు లోడ్ అవుతున్నాయి…",
    error: "పథక సమాచారాన్ని లోడ్ చేయలేకపోయాము.",
    errorHint: "API మరియు MongoDB నడుస్తున్నాయో, పథక రికార్డులు సీడ్ అయ్యాయో తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.",
    noRecords: "పథక రికార్డులు ప్రస్తుతం అందుబాటులో లేవు.",
    eligibilityNotice: "ఈ వేదిక అర్హతను నిర్ణయించదు లేదా ప్రయోజనాలను హామీ ఇవ్వదు. దరఖాస్తు చేయడానికి ముందు అధికారిక వెబ్‌సైట్‌లో తాజా నియమాలను తనిఖీ చేయండి.",
    home: "హోమ్",
    search: "పథకాన్ని వెతకండి",
    searchPlaceholder: "పేరు, వర్గం లేదా కీలక పదంతో వెతకండి",
    category: "వర్గం",
    allCategories: "అన్ని వర్గాలు",
    beneficiary: "లబ్ధిదారులు",
    allBeneficiaries: "అందరూ",
    viewDetails: "వివరాలు చూడండి",
    officialWebsite: "అధికారిక వెబ్‌సైట్",
    informationSource: "సమాచార మూలం",
    beneficiaries: "ఎవరికి",
    readAloud: "వినండి",
    stopReading: "ఆపండి",
    voiceUnavailable: "ఈ బ్రౌజర్‌లో చదివి వినిపించడం అందుబాటులో లేదు",
    eligibility: "అర్హత",
    benefits: "ప్రయోజనాలు",
    documents: "అవసరమైన పత్రాలు",
    applicationProcess: "దరఖాస్తు విధానం",
    department: "శాఖ",
    lastVerified: "చివరిగా ధృవీకరించినది",
    back: "పథకాల జాబితాకు తిరిగి వెళ్లండి",
    retry: "మళ్లీ ప్రయత్నించండి",
    refresh: "తాజా సమాచారం",
    noResults: "ఎంచుకున్న శోధన, వర్గం లేదా లబ్ధిదారుల ఎంపికకు పథకాలు లేవు.",
    notFound: "ఈ పథకం దొరకలేదు. పథకాల జాబితా నుంచి ఒక పథకాన్ని ఎంచుకోండి.",
  },
  en: {
    title: "Government schemes",
    subtitle: "Scheme information from official sources. Eligibility and benefits depend on the latest official guidelines.",
    loading: "Loading scheme records…",
    error: "Scheme information could not be loaded.",
    errorHint: "Check that the API and MongoDB are running and scheme records have been seeded, then try again.",
    noRecords: "No scheme records are currently available.",
    eligibilityNotice: "This platform does not determine eligibility or guarantee benefits. Check the latest rules on the official website before applying.",
    home: "Home",
    search: "Search schemes",
    searchPlaceholder: "Search by name, category or keyword",
    category: "Category",
    allCategories: "All categories",
    beneficiary: "Beneficiary",
    allBeneficiaries: "All groups",
    viewDetails: "View details",
    officialWebsite: "Official website",
    informationSource: "Official information source",
    beneficiaries: "Beneficiaries",
    readAloud: "Read aloud",
    stopReading: "Stop reading",
    voiceUnavailable: "Read aloud is unavailable in this browser",
    eligibility: "Eligibility",
    benefits: "Benefits",
    documents: "Required documents",
    applicationProcess: "How to apply",
    department: "Department",
    lastVerified: "Last verified",
    back: "Back to schemes",
    retry: "Try again",
    refresh: "Refresh",
    noResults: "No schemes found for the selected search, category or beneficiary.",
    notFound: "That scheme could not be found. Choose a scheme from the list.",
  },
  hi: {
    title: "सरकारी योजनाएँ",
    subtitle: "आधिकारिक स्रोतों पर आधारित योजना की जानकारी। पात्रता और लाभ नवीनतम आधिकारिक दिशानिर्देशों पर निर्भर करते हैं।",
    loading: "योजना रिकॉर्ड लोड हो रहे हैं…",
    error: "योजना की जानकारी लोड नहीं हो सकी।",
    errorHint: "API और MongoDB चालू हैं तथा योजना रिकॉर्ड सीड किए गए हैं या नहीं जाँचें, फिर दोबारा प्रयास करें।",
    noRecords: "अभी कोई योजना रिकॉर्ड उपलब्ध नहीं है।",
    eligibilityNotice: "यह मंच पात्रता निर्धारित नहीं करता और लाभ की गारंटी नहीं देता। आवेदन से पहले आधिकारिक वेबसाइट पर नवीनतम नियम देखें।",
    home: "होम",
    search: "योजनाएँ खोजें",
    searchPlaceholder: "नाम, श्रेणी या कीवर्ड से खोजें",
    category: "श्रेणी",
    allCategories: "सभी श्रेणियाँ",
    beneficiary: "लाभार्थी",
    allBeneficiaries: "सभी समूह",
    viewDetails: "विवरण देखें",
    officialWebsite: "आधिकारिक वेबसाइट",
    informationSource: "आधिकारिक जानकारी का स्रोत",
    beneficiaries: "लाभार्थी",
    readAloud: "ज़ोर से पढ़ें",
    stopReading: "पढ़ना रोकें",
    voiceUnavailable: "इस ब्राउज़र में ज़ोर से पढ़ना उपलब्ध नहीं है",
    eligibility: "पात्रता",
    benefits: "लाभ",
    documents: "आवश्यक दस्तावेज़",
    applicationProcess: "आवेदन कैसे करें",
    department: "विभाग",
    lastVerified: "अंतिम सत्यापन",
    back: "योजनाओं पर वापस जाएँ",
    retry: "फिर प्रयास करें",
    refresh: "रीफ़्रेश करें",
    noResults: "चुनी गई खोज, श्रेणी या लाभार्थी के लिए कोई योजना नहीं मिली।",
    notFound: "यह योजना नहीं मिली। सूची से कोई योजना चुनें।",
  },
};

const categories: SchemeCategory[] = [
  "Agriculture",
  "Education",
  "Healthcare",
  "Tribal Welfare",
  "Women Welfare",
  "Pension",
  "Housing",
  "Employment and Skill Development",
  "Health",
  "Women and Child",
  "Financial Inclusion",
  "Entrepreneurship",
  "Employment",
  "Social Security",
  "Rural Development",
];

const beneficiaryGroups: SchemeBeneficiary[] = [
  "Farmers",
  "Students",
  "Women",
  "Tribal Communities",
  "Senior Citizens",
  "Disabled Persons",
  "General Public",
];

const categoryLabels: Record<Language, Record<SchemeCategory, string>> = {
  en: {
    Agriculture: "Agriculture",
    Education: "Education",
    Healthcare: "Healthcare",
    "Tribal Welfare": "Tribal welfare",
    "Women Welfare": "Women welfare",
    Pension: "Pension",
    Housing: "Housing",
    "Employment and Skill Development": "Employment and skill development",
    Health: "Health",
    "Women and Child": "Women and child",
    "Financial Inclusion": "Financial inclusion",
    Entrepreneurship: "Entrepreneurship",
    Employment: "Employment",
    "Social Security": "Social security",
    "Rural Development": "Rural development",
  },
  te: {
    Agriculture: "వ్యవసాయం",
    Education: "విద్య",
    Healthcare: "ఆరోగ్య సంరక్షణ",
    "Tribal Welfare": "గిరిజన సంక్షేమం",
    "Women Welfare": "మహిళా సంక్షేమం",
    Pension: "పింఛను",
    Housing: "గృహ నిర్మాణం",
    "Employment and Skill Development": "ఉపాధి, నైపుణ్యాభివృద్ధి",
    Health: "ఆరోగ్యం",
    "Women and Child": "మహిళలు, పిల్లలు",
    "Financial Inclusion": "ఆర్థిక సేవలు",
    Entrepreneurship: "వ్యాపార అభివృద్ధి",
    Employment: "ఉపాధి",
    "Social Security": "సామాజిక భద్రత",
    "Rural Development": "గ్రామీణ అభివృద్ధి",
  },
  hi: {
    Agriculture: "कृषि",
    Education: "शिक्षा",
    Healthcare: "स्वास्थ्य सेवा",
    "Tribal Welfare": "आदिवासी कल्याण",
    "Women Welfare": "महिला कल्याण",
    Pension: "पेंशन",
    Housing: "आवास",
    "Employment and Skill Development": "रोज़गार और कौशल विकास",
    Health: "स्वास्थ्य",
    "Women and Child": "महिला और बाल",
    "Financial Inclusion": "वित्तीय समावेशन",
    Entrepreneurship: "उद्यमिता",
    Employment: "रोज़गार",
    "Social Security": "सामाजिक सुरक्षा",
    "Rural Development": "ग्रामीण विकास",
  },
};

const beneficiaryLabels: Record<Language, Record<SchemeBeneficiary, string>> = {
  en: {
    Farmers: "Farmers",
    Students: "Students",
    Women: "Women",
    "Tribal Communities": "Tribal communities",
    "Senior Citizens": "Senior citizens",
    "Disabled Persons": "Disabled persons",
    "General Public": "General public",
  },
  te: {
    Farmers: "రైతులు",
    Students: "విద్యార్థులు",
    Women: "మహిళలు",
    "Tribal Communities": "గిరిజనులు",
    "Senior Citizens": "వృద్ధులు",
    "Disabled Persons": "దివ్యాంగులు",
    "General Public": "ప్రజలందరూ",
  },
  hi: {
    Farmers: "किसान",
    Students: "विद्यार्थी",
    Women: "महिलाएँ",
    "Tribal Communities": "आदिवासी समुदाय",
    "Senior Citizens": "वरिष्ठ नागरिक",
    "Disabled Persons": "दिव्यांगजन",
    "General Public": "सामान्य नागरिक",
  },
};

function formatVerifiedDate(value: string, language: Language) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat({ te: "te-IN", en: "en-IN", hi: "hi-IN" }[language], { dateStyle: "medium" }).format(date);
}

function SchemeList({ values, label }: { values: string[]; label: string }) {
  return (
    <div className="scheme-card-section">
      <h3>{label}</h3>
      <ul>{values.map((value, index) => <li key={`${index}-${value}`}>{value}</li>)}</ul>
    </div>
  );
}

function SchemeRecordCard({ scheme, language }: { scheme: SchemeRecord; language: Language }) {
  const t = copy[language];
  const spokenText = [
    scheme.name,
    scheme.description,
    `${t.eligibility}: ${scheme.eligibility.join(". ")}`,
    `${t.benefits}: ${scheme.benefits.join(". ")}`,
    `${t.documents}: ${scheme.documents.join(". ")}`,
    `${t.applicationProcess}: ${scheme.applicationProcess.join(". ")}`,
  ].join(". ");

  return (
    <article className="scheme-card">
      <div className="scheme-card-top">
        <div className="scheme-card-meta">
          <span>{categoryLabels[language][scheme.category]}</span>
          <span>{scheme.scope === "Andhra Pradesh" ? "Andhra Pradesh" : "Central"}</span>
        </div>
        <Landmark aria-hidden="true" />
      </div>
      <h2>{scheme.name}</h2>
      <p className="scheme-card-description">{scheme.description}</p>
      <SchemeList label={t.beneficiaries} values={scheme.beneficiaries.map((group) => beneficiaryLabels[language][group])} />
      <SchemeList label={t.eligibility} values={scheme.eligibility} />
      <SchemeList label={t.benefits} values={scheme.benefits} />
      <SchemeList label={t.documents} values={scheme.documents} />
      <SchemeList label={t.applicationProcess} values={scheme.applicationProcess} />
      <dl className="scheme-summary">
        <div><dt>{t.department}</dt><dd>{scheme.department}</dd></div>
        <div><dt>{t.lastVerified}</dt><dd>{formatVerifiedDate(scheme.verifiedAt, language)}</dd></div>
      </dl>
      <div className="scheme-card-actions">
        <Link className="learn-more" to={`/schemes/${scheme.id}`}>{t.viewDetails}<span aria-hidden="true">→</span></Link>
        <a className="scheme-official-link" href={scheme.officialLink} target="_blank" rel="noopener noreferrer">
          {t.officialWebsite}<ExternalLink aria-hidden="true" />
        </a>
        <a className="scheme-official-link" href={scheme.sourceLink} target="_blank" rel="noopener noreferrer">
          {t.informationSource}: {scheme.sourceName}<ExternalLink aria-hidden="true" />
        </a>
        <WhatsAppShare title={scheme.name} text={scheme.description} />
      </div>
      <AudioButton text={spokenText} language={language} playLabel={t.readAloud} stopLabel={t.stopReading} unavailableLabel={t.voiceUnavailable} />
    </article>
  );
}

function HomeButton({ language }: { language: Language }) {
  return <Link className="scheme-home-link" to="/"><Home aria-hidden="true" />{copy[language].home}</Link>;
}

export default function SchemesPage({ language }: { language: Language }) {
  const dataRevision = usePortalDataRevision();
  const t = copy[language];
  const [schemes, setSchemes] = useState<SchemeRecord[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<SchemeCategory | "All">("All");
  const [beneficiary, setBeneficiary] = useState<SchemeBeneficiary | "All">("All");
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const timerId = window.setTimeout(() => {
      setState("loading");
      setLoadError("");
      void schemeService.search(search, category, beneficiary)
        .then((items) => {
          if (active) {
            setSchemes(items);
            setState("ready");
          }
        })
        .catch((error: unknown) => {
          if (active) {
            setLoadError(schemeService.errorMessage(error, t.error));
            setState("error");
          }
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [search, category, beneficiary, retry, dataRevision, t.error]);

  return (
    <main className="schemes-page" id="main-content">
      <div className="schemes-page-top"><HomeButton language={language} /></div>
      <section className="schemes-heading">
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
        <p>{t.eligibilityNotice}</p>
      </section>
      <section className="scheme-tools" aria-label={t.search}>
        <label className="scheme-search">
          <Search aria-hidden="true" />
          <span className="sr-only">{t.search}</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.searchPlaceholder} />
        </label>
        <label className="scheme-category-filter">
          <span>{t.category}</span>
          <select value={category} onChange={(event) => {
            const value = event.target.value;
            setCategory(value === "All" || categories.includes(value as SchemeCategory) ? value as SchemeCategory | "All" : "All");
          }}>
            <option value="All">{t.allCategories}</option>
            {categories.map((item) => <option key={item} value={item}>{categoryLabels[language][item]}</option>)}
          </select>
        </label>
        <label className="scheme-category-filter">
          <span>{t.beneficiary}</span>
          <select value={beneficiary} onChange={(event) => {
            const value = event.target.value;
            setBeneficiary(value === "All" || beneficiaryGroups.includes(value as SchemeBeneficiary) ? value as SchemeBeneficiary | "All" : "All");
          }}>
            <option value="All">{t.allBeneficiaries}</option>
            {beneficiaryGroups.map((item) => <option key={item} value={item}>{beneficiaryLabels[language][item]}</option>)}
          </select>
        </label>
        <button
          className="scheme-refresh"
          type="button"
          onClick={() => setRetry((value) => value + 1)}
          disabled={state === "loading"}
        >
          <RefreshCw aria-hidden="true" className={state === "loading" ? "scheme-refresh-spinning" : ""} />
          {t.refresh}
        </button>
      </section>
      {state === "loading" ? (
        <div className="scheme-loading" role="status" aria-live="polite"><span className="scheme-spinner" />{t.loading}</div>
      ) : state === "error" ? (
        <section className="scheme-message scheme-error" role="alert">
          <p>{loadError || t.error}</p>
          <p>{t.errorHint}</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)}>{t.retry}</button>
        </section>
      ) : schemes.length === 0 ? (
        <p className="scheme-message" role="status">{search.trim() || category !== "All" || beneficiary !== "All" ? t.noResults : t.noRecords}</p>
      ) : (
        <section className="scheme-results" aria-label={t.title} aria-live="polite">
          {schemes.map((scheme) => <SchemeRecordCard key={scheme.id} scheme={scheme} language={language} />)}
        </section>
      )}
    </main>
  );
}

export function SchemeDetailPage({ language }: { language: Language }) {
  const dataRevision = usePortalDataRevision();
  const { id = "" } = useParams();
  const t = copy[language];
  const [scheme, setScheme] = useState<SchemeRecord | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error" | "not-found">("loading");
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setState("loading");
    setLoadError("");
    void schemeService.getById(id)
      .then((record) => {
        if (active) {
          setScheme(record);
          setState("ready");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setScheme(null);
          if (axios.isAxiosError(error) && error.response?.status === 404) {
            setState("not-found");
          } else {
            setLoadError(schemeService.errorMessage(error, t.error));
            setState("error");
          }
        }
      });
    return () => { active = false; };
  }, [id, retry, dataRevision, t.error]);

  return (
    <main className="schemes-page" id="main-content">
      <div className="schemes-page-top">
        <Link className="scheme-home-link" to="/"><Home aria-hidden="true" />{t.home}</Link>
        <Link className="scheme-back-link" to="/schemes"><ArrowLeft aria-hidden="true" />{t.back}</Link>
      </div>
      {state === "loading" ? (
        <div className="scheme-loading" role="status" aria-live="polite"><span className="scheme-spinner" />{t.loading}</div>
      ) : state === "not-found" ? (
        <section className="scheme-message" role="status">
          <h1>{t.title}</h1>
          <p>{t.notFound}</p>
        </section>
      ) : state === "error" || !scheme ? (
        <section className="scheme-message scheme-error" role="alert">
          <h1>{t.title}</h1>
          <p>{loadError || t.error}</p>
          <p>{t.errorHint}</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)}>{t.retry}</button>
        </section>
      ) : (
        <article className="scheme-detail">
          <div className="scheme-card-meta">
            <span>{categoryLabels[language][scheme.category]}</span>
            <span>{scheme.scope === "Andhra Pradesh" ? "Andhra Pradesh" : "Central"}</span>
          </div>
          <h1>{scheme.name}</h1>
          <p>{scheme.description}</p>
          <dl>
            <div><dt>{t.department}</dt><dd>{scheme.department}</dd></div>
            <div><dt>{t.lastVerified}</dt><dd>{formatVerifiedDate(scheme.verifiedAt, language)}</dd></div>
          </dl>
          <div className="scheme-detail-sections">
            <SchemeList label={t.beneficiaries} values={scheme.beneficiaries.map((group) => beneficiaryLabels[language][group])} />
            <SchemeList label={t.eligibility} values={scheme.eligibility} />
            <SchemeList label={t.benefits} values={scheme.benefits} />
            <SchemeList label={t.documents} values={scheme.documents} />
            <SchemeList label={t.applicationProcess} values={scheme.applicationProcess} />
          </div>
          <a className="scheme-official-link" href={scheme.officialLink} target="_blank" rel="noopener noreferrer">
            {t.officialWebsite}<ExternalLink aria-hidden="true" />
          </a>
          <a className="scheme-official-link" href={scheme.sourceLink} target="_blank" rel="noopener noreferrer">
            {t.informationSource}: {scheme.sourceName}<ExternalLink aria-hidden="true" />
          </a>
          <AudioButton
            text={`${scheme.name}. ${scheme.description}. ${t.eligibility}: ${scheme.eligibility.join(". ")}. ${t.benefits}: ${scheme.benefits.join(". ")}. ${t.documents}: ${scheme.documents.join(". ")}. ${t.applicationProcess}: ${scheme.applicationProcess.join(". ")}`}
            language={language}
            playLabel={t.readAloud}
            stopLabel={t.stopReading}
            unavailableLabel={t.voiceUnavailable}
          />
        </article>
      )}
    </main>
  );
}
