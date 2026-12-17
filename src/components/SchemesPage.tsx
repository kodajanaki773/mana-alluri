import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Home, Landmark, Search } from "lucide-react";
import { AudioButton } from "./shared";
import { WhatsAppShare } from "./shared/WhatsAppShare";
import { schemeService, type SchemeCategory, type SchemeRecord } from "../services/schemeService";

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
  viewDetails: string;
  officialWebsite: string;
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
    searchPlaceholder: "పేరు లేదా వివరాల ద్వారా వెతకండి",
    category: "వర్గం",
    allCategories: "అన్ని వర్గాలు",
    viewDetails: "వివరాలు చూడండి",
    officialWebsite: "అధికారిక వెబ్‌సైట్",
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
    noResults: "ఈ శోధన లేదా వర్గానికి పథకాలు లేవు.",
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
    searchPlaceholder: "Search by scheme name or details",
    category: "Category",
    allCategories: "All categories",
    viewDetails: "View details",
    officialWebsite: "Official website",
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
    noResults: "No schemes match this search or category.",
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
    searchPlaceholder: "नाम या विवरण से खोजें",
    category: "श्रेणी",
    allCategories: "सभी श्रेणियाँ",
    viewDetails: "विवरण देखें",
    officialWebsite: "आधिकारिक वेबसाइट",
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
    noResults: "इस खोज या श्रेणी से मेल खाती योजना नहीं मिली।",
    notFound: "यह योजना नहीं मिली। सूची से कोई योजना चुनें।",
  },
};

const categories: SchemeCategory[] = [
  "Agriculture",
  "Health",
  "Housing",
  "Women and Child",
  "Financial Inclusion",
  "Entrepreneurship",
  "Pension",
  "Education",
  "Employment",
  "Social Security",
  "Rural Development",
];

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
        <div className="scheme-card-meta"><span>{scheme.category}</span><span>{scheme.scope}</span></div>
        <Landmark aria-hidden="true" />
      </div>
      <h2>{scheme.name}</h2>
      <p className="scheme-card-description">{scheme.description}</p>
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
  const t = copy[language];
  const [schemes, setSchemes] = useState<SchemeRecord[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<SchemeCategory | "All">("All");
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const timerId = window.setTimeout(() => {
      setState("loading");
      void schemeService.search(search, category)
        .then((items) => {
          if (active) {
            setSchemes(items);
            setState("ready");
          }
        })
        .catch(() => {
          if (active) setState("error");
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [search, category, retry]);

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
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </section>
      {state === "loading" ? (
        <div className="scheme-loading" role="status" aria-live="polite"><span className="scheme-spinner" />{t.loading}</div>
      ) : state === "error" ? (
        <section className="scheme-message scheme-error" role="alert">
          <p>{t.error}</p>
          <p>{t.errorHint}</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)}>{t.retry}</button>
        </section>
      ) : schemes.length === 0 ? (
        <p className="scheme-message" role="status">{search || category !== "All" ? t.noResults : t.noRecords}</p>
      ) : (
        <section className="scheme-results" aria-label={t.title} aria-live="polite">
          {schemes.map((scheme) => <SchemeRecordCard key={scheme.id} scheme={scheme} language={language} />)}
        </section>
      )}
    </main>
  );
}

export function SchemeDetailPage({ language }: { language: Language }) {
  const { id = "" } = useParams();
  const t = copy[language];
  const [scheme, setScheme] = useState<SchemeRecord | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error" | "not-found">("loading");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setState("loading");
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
          setState(axios.isAxiosError(error) && error.response?.status === 404 ? "not-found" : "error");
        }
      });
    return () => { active = false; };
  }, [id, retry]);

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
          <p>{t.error}</p>
          <p>{t.errorHint}</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)}>{t.retry}</button>
        </section>
      ) : (
        <article className="scheme-detail">
          <div className="scheme-card-meta"><span>{scheme.category}</span><span>{scheme.scope}</span></div>
          <h1>{scheme.name}</h1>
          <p>{scheme.description}</p>
          <dl>
            <div><dt>{t.department}</dt><dd>{scheme.department}</dd></div>
            <div><dt>{t.lastVerified}</dt><dd>{formatVerifiedDate(scheme.verifiedAt, language)}</dd></div>
          </dl>
          <div className="scheme-detail-sections">
            <SchemeList label={t.eligibility} values={scheme.eligibility} />
            <SchemeList label={t.benefits} values={scheme.benefits} />
            <SchemeList label={t.documents} values={scheme.documents} />
            <SchemeList label={t.applicationProcess} values={scheme.applicationProcess} />
          </div>
          <a className="scheme-official-link" href={scheme.officialLink} target="_blank" rel="noopener noreferrer">
            {t.officialWebsite}<ExternalLink aria-hidden="true" />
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
