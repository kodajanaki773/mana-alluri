import { useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, Laptop, RefreshCw, Search, Users, Wrench } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import {
  skillsEmploymentService,
  type ApprenticeshipRecord,
  type CentreRecord,
  type CourseRecord,
  type GovernmentProgramme,
  type JobRecord,
} from "../services/skillsEmploymentService";
import { getAlluriMandalOptions } from "../data/mandalOptions";
import { usePortalDataRevision } from "../services/liveUpdates";

type Language = "te" | "en" | "hi";
type Section = "courses" | "programmes" | "jobs" | "apprenticeships";
type LoadState = "loading" | "ready" | "error";
type SkillCategory = typeof categories[number];

const categories = [
  "Computer Basics",
  "Digital Literacy",
  "Communication & English",
  "Web Development",
  "Programming",
  "Data Entry",
  "Agriculture Skills",
  "Tailoring",
  "Handicrafts",
  "Entrepreneurship",
  "Small Business",
  "Self-Help Group Training",
  "Vocational Education",
] as const;

const skillCategoryLabels: Record<Language, Record<SkillCategory, string>> = {
  te: {
    "Computer Basics": "కంప్యూటర్ ప్రాథమికాలు",
    "Digital Literacy": "డిజిటల్ అక్షరాస్యత",
    "Communication & English": "సంభాషణ & ఇంగ్లీష్",
    "Web Development": "వెబ్ అభివృద్ధి",
    Programming: "ప్రోగ్రామింగ్",
    "Data Entry": "డేటా ఎంట్రీ",
    "Agriculture Skills": "వ్యవసాయ నైపుణ్యాలు",
    Tailoring: "కుట్టుపని",
    Handicrafts: "హస్తకళలు",
    Entrepreneurship: "వ్యాపార ప్రారంభం",
    "Small Business": "చిన్న వ్యాపారం",
    "Self-Help Group Training": "స్వయం సహాయక సంఘాల శిక్షణ",
    "Vocational Education": "వృత్తి విద్య",
  },
  en: {
    "Computer Basics": "Computer Basics",
    "Digital Literacy": "Digital Literacy",
    "Communication & English": "Communication & English",
    "Web Development": "Web Development",
    Programming: "Programming",
    "Data Entry": "Data Entry",
    "Agriculture Skills": "Agriculture Skills",
    Tailoring: "Tailoring",
    Handicrafts: "Handicrafts",
    Entrepreneurship: "Entrepreneurship",
    "Small Business": "Small Business",
    "Self-Help Group Training": "Self-Help Group Training",
    "Vocational Education": "Vocational Education",
  },
  hi: {
    "Computer Basics": "कंप्यूटर की मूल बातें",
    "Digital Literacy": "डिजिटल साक्षरता",
    "Communication & English": "संचार और अंग्रेज़ी",
    "Web Development": "वेब विकास",
    Programming: "प्रोग्रामिंग",
    "Data Entry": "डेटा एंट्री",
    "Agriculture Skills": "कृषि कौशल",
    Tailoring: "सिलाई",
    Handicrafts: "हस्तशिल्प",
    Entrepreneurship: "उद्यमिता",
    "Small Business": "लघु व्यवसाय",
    "Self-Help Group Training": "स्वयं सहायता समूह प्रशिक्षण",
    "Vocational Education": "व्यावसायिक शिक्षा",
  },
};

const jobCategoryLabels: Record<Language, Record<JobRecord["category"], string>> = {
  te: {
    Government: "ప్రభుత్వం",
    Private: "ప్రైవేట్",
    IT: "ఐటీ",
    "Work From Home": "ఇంటి నుండి పని",
    Rural: "గ్రామీణ",
    Women: "మహిళల కోసం",
    Freshers: "కొత్త అభ్యర్థులు",
    "Part-Time": "పార్ట్ టైమ్",
  },
  en: {
    Government: "Government",
    Private: "Private",
    IT: "IT",
    "Work From Home": "Work From Home",
    Rural: "Rural",
    Women: "Women",
    Freshers: "Freshers",
    "Part-Time": "Part-Time",
  },
  hi: {
    Government: "सरकारी",
    Private: "निजी",
    IT: "आईटी",
    "Work From Home": "घर से काम",
    Rural: "ग्रामीण",
    Women: "महिलाओं के लिए",
    Freshers: "नए उम्मीदवार",
    "Part-Time": "पार्ट-टाइम",
  },
};

const feeLabels: Record<Language, Record<"Free" | "Paid", string>> = {
  te: { Free: "ఉచితం", Paid: "చెల్లింపు" },
  en: { Free: "Free", Paid: "Paid" },
  hi: { Free: "निःशुल्क", Paid: "सशुल्क" },
};

const modeLabels: Record<Language, Record<"Online" | "Offline", string>> = {
  te: { Online: "ఆన్‌లైన్", Offline: "ప్రత్యక్షం" },
  en: { Online: "Online", Offline: "Offline" },
  hi: { Online: "ऑनलाइन", Offline: "ऑफ़लाइन" },
};

const copy: Record<Language, Record<string, string>> = {
  te: {
    title: "నైపుణ్యాలు, కెరీర్లు & ఉద్యోగాలు",
    courses: "కోర్సులు",
    programmes: "ప్రభుత్వ కార్యక్రమాలు",
    jobs: "ఉద్యోగాలు",
    apprenticeships: "అప్రెంటిస్‌షిప్స్",
    careerTools: "కెరీర్ అభ్యాసం",
    reviewTranslation: "మానవ సమీక్ష అవసరం",
    search: "కోర్స్ లేదా ఉద్యోగం వెతకండి",
    all: "అన్నీ",
    allFees: "అన్ని ఖర్చులు",
    allModes: "అన్ని పద్ధతులు",
    allCentres: "అన్ని కేంద్రాలు",
    noCentres: "ధృవీకరించిన కేంద్రాలు అందుబాటులో లేవు",
    centreFilter: "శిక్షణ కేంద్రం",
    findNearbyCentres: "సమీప ధృవీకరించిన కేంద్రాలు చూడండి",
    notYetVerified: "ఇంకా ధృవీకరించలేదు",
    verifiedCoursesHint: "ధృవీకరించిన కోర్సులనే చూపిస్తున్నాం. నమూనా కోర్సులు ఇందులో లేవు.",
    verifiedProgrammes: "ధృవీకరించిన ప్రభుత్వ కార్యక్రమాలు",
    notConnected: "API అనుసంధానం లేదు; ప్రత్యక్ష సమాచారం అందుబాటులో లేదు.",
    loading: "లోడ్ అవుతోంది…",
    pagination: "పేజీ మార్పిడి",
    mandal: "మండలం",
    allMandals: "అన్ని మండలాలు",
    category: "వర్గం",
    refresh: "రిఫ్రెష్",
    updated: "చివరి నవీకరణ",
    unavailable: "Information currently unavailable.\nPlease visit the official website.",
    error: "సమాచారం ప్రస్తుతానికి పొందలేకపోయాము.",
    noRecords: "ప్రస్తుతం ధృవీకరించిన అవకాశాలు అందుబాటులో లేవు. అధికారిక మూలాలను నేరుగా చూడండి.",
    verified: "ధృవీకరించబడింది",
    unverified: "ధృవీకరించలేదు",
    details: "వివరాలు",
    previous: "మునుపటి",
    next: "తదుపరి",
    page: "పేజీ",
    duration: "కాలం",
    eligibility: "అర్హత",
    cost: "ఖర్చు",
    mode: "మాధ్యమం",
    centre: "కేంద్రం",
    address: "చిరునామా",
    contact: "సంప్రదింపు",
    registration: "నమోదు విధానం",
    certificate: "సర్టిఫికెట్",
    seats: "స్థానాలు",
    deadline: "గడువు",
    official: "అధికారిక లింకు",
    source: "మూలం",
    lastUpdated: "నవీకరించిన తేదీ",
    employer: "ఉద్యోగదాత",
    location: "స్థలం",
    qualification: "అర్హత",
    salary: "జీతం",
    experience: "అనుభవం",
    lastDate: "చివరి తేదీ",
    company: "కంపెనీ",
    trade: "ట్రేడ్",
    stipend: "స్టైపండ్",
  },
  en: {
    title: "Skills, Careers and Employment",
    courses: "Courses",
    programmes: "Government programmes",
    jobs: "Jobs",
    apprenticeships: "Apprenticeships",
    careerTools: "Career practice",
    reviewTranslation: "Translation reviewed",
    search: "Search course or job",
    all: "All",
    allFees: "Any cost",
    allModes: "Any format",
    allCentres: "All verified centres",
    noCentres: "No verified centres available",
    centreFilter: "Training centre",
    findNearbyCentres: "Find nearby verified centres",
    notYetVerified: "Not yet verified",
    verifiedCoursesHint: "Records appear only when an official source and last-updated date are verified.",
    verifiedProgrammes: "Verified government programmes",
    notConnected: "API not configured; no live data connection.",
    loading: "Loading…",
    pagination: "Pagination",
    mandal: "Mandal",
    allMandals: "All mandals",
    category: "Category",
    refresh: "Refresh",
    updated: "Last refreshed",
    unavailable: "Information currently unavailable.\nPlease visit the official website.",
    error: "The latest information could not be loaded.",
    noRecords: "No verified listings are available here yet. Please check the official source directly.",
    verified: "Verified",
    unverified: "Unverified",
    details: "Details",
    previous: "Previous",
    next: "Next",
    page: "Page",
    duration: "Duration",
    eligibility: "Eligibility",
    cost: "Cost",
    mode: "Mode",
    centre: "Centre",
    address: "Address",
    contact: "Contact",
    registration: "Registration",
    certificate: "Certificate",
    seats: "Seats",
    deadline: "Deadline",
    official: "Official link",
    source: "Source",
    lastUpdated: "Last updated",
    employer: "Employer",
    location: "Location",
    qualification: "Qualification",
    salary: "Salary",
    experience: "Experience",
    lastDate: "Last date",
    company: "Company",
    trade: "Trade",
    stipend: "Stipend",
  },
  hi: {
    title: "कौशल, कैरियर और रोज़गार",
    courses: "पाठ्यक्रम",
    programmes: "सरकारी कार्यक्रम",
    jobs: "नौकरियाँ",
    apprenticeships: "शिक्षुता",
    careerTools: "कैरियर अभ्यास",
    reviewTranslation: "मानवीय समीक्षा आवश्यक",
    search: "पाठ्यक्रम या नौकरी खोजें",
    all: "सभी",
    allFees: "सभी शुल्क",
    allModes: "सभी प्रारूप",
    allCentres: "सभी सत्यापित केंद्र",
    noCentres: "कोई सत्यापित केंद्र उपलब्ध नहीं",
    centreFilter: "प्रशिक्षण केंद्र",
    findNearbyCentres: "निकटस्थ सत्यापित केंद्र खोजें",
    notYetVerified: "अभी सत्यापित नहीं",
    verifiedCoursesHint: "यहाँ केवल सत्यापित पाठ्यक्रम दिखते हैं; डेमो पाठ्यक्रम नहीं दिखाए जाते।",
    verifiedProgrammes: "सत्यापित सरकारी कार्यक्रम",
    notConnected: "API कॉन्फ़िगर नहीं है; लाइव डेटा कनेक्शन उपलब्ध नहीं।",
    loading: "लोड हो रहा है…",
    pagination: "पृष्ठ नेविगेशन",
    mandal: "मंडल",
    allMandals: "सभी मंडल",
    category: "श्रेणी",
    refresh: "रीफ़्रेश",
    updated: "अंतिम रीफ़्रेश",
    unavailable: "Information currently unavailable.\nPlease visit the official website.",
    error: "नवीनतम जानकारी लोड नहीं हो सकी।",
    noRecords: "यहाँ अभी कोई सत्यापित सूची उपलब्ध नहीं है। कृपया आधिकारिक स्रोत सीधे देखें।",
    verified: "सत्यापित",
    unverified: "असत्यापित",
    details: "विवरण",
    previous: "पिछला",
    next: "अगला",
    page: "पृष्ठ",
    duration: "अवधि",
    eligibility: "पात्रता",
    cost: "खर्च",
    mode: "प्रकार",
    centre: "केंद्र",
    address: "पता",
    contact: "संपर्क",
    registration: "पंजीकरण",
    certificate: "प्रमाणपत्र",
    seats: "सीटें",
    deadline: "समय सीमा",
    official: "आधिकारिक लिंक",
    source: "स्रोत",
    lastUpdated: "अंतिम अद्यतन",
    employer: "नियोक्ता",
    location: "स्थान",
    qualification: "योग्यता",
    salary: "वेतन",
    experience: "अनुभव",
    lastDate: "अंतिम तिथि",
    company: "कंपनी",
    trade: "व्यवसाय",
    stipend: "वेतन",
  },
};

function SkeletonGrid({ label }: { label: string }) {
  return (
    <div className="skeleton-grid" aria-label={label} aria-busy="true">
      {[1, 2, 3, 4, 5, 6].map((item) => <div className="skeleton-card" key={item} />)}
    </div>
  );
}

export function JobDetailPage({ language }: { language: Language }) {
  const dataRevision = usePortalDataRevision();
  const { id } = useParams();
  const [record, setRecord] = useState<JobRecord>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const t = copy[language];

  useEffect(() => {
    let active = true;
    setLoading(true);
    setRecord(undefined);
    setLoadError(false);
    skillsEmploymentService.getJobById(id ?? "").then((item) => {
      if (active) setRecord(item);
    }).catch(() => {
      if (active) setLoadError(true);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, dataRevision]);

  if (loading) return <main className="skills-page" id="main-content"><SkeletonGrid label={t.loading} /></main>;
  if (loadError || !record) return (
    <main className="skills-page" id="main-content">
      <p className="skills-unavailable" role={loadError ? "alert" : "status"}>{loadError ? t.error : t.noRecords}</p>
      <Link className="career-tools-back-link" to="/skills-employment/jobs">{t.jobs}</Link>
    </main>
  );

  return (
    <main className="skills-page" id="main-content">
      <article className="detail-card">
        <StatusLabel status={record.status} t={t} />
        <h1>{record.title}</h1>
        <dl>
          {record.employer && <div><dt>{t.employer}</dt><dd>{record.employer}</dd></div>}
          {record.location && <div><dt>{t.location}</dt><dd>{record.location}</dd></div>}
          {record.qualification && <div><dt>{t.qualification}</dt><dd>{record.qualification}</dd></div>}
          {record.salary && <div><dt>{t.salary}</dt><dd>{record.salary}</dd></div>}
          {record.experience && <div><dt>{t.experience}</dt><dd>{record.experience}</dd></div>}
          {record.lastDate && <div><dt>{t.lastDate}</dt><dd>{record.lastDate}</dd></div>}
          {record.officialLink && <div><dt>{t.official}</dt><dd><a href={record.officialLink} target="_blank" rel="noreferrer">{record.officialLink}</a></dd></div>}
          <div><dt>{t.source}</dt><dd>{record.sourceLink}</dd></div>
          <div><dt>{t.lastUpdated}</dt><dd>{record.lastUpdated}</dd></div>
        </dl>
      </article>
    </main>
  );
}

export function ApprenticeshipDetailPage({ language }: { language: Language }) {
  const dataRevision = usePortalDataRevision();
  const { id } = useParams();
  const [record, setRecord] = useState<ApprenticeshipRecord>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const t = copy[language];

  useEffect(() => {
    let active = true;
    setLoading(true);
    setRecord(undefined);
    setLoadError(false);
    skillsEmploymentService.getApprenticeshipById(id ?? "").then((item) => {
      if (active) setRecord(item);
    }).catch(() => {
      if (active) setLoadError(true);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, dataRevision]);

  if (loading) return <main className="skills-page" id="main-content"><SkeletonGrid label={t.loading} /></main>;
  if (loadError || !record) return (
    <main className="skills-page" id="main-content">
      <p className="skills-unavailable" role={loadError ? "alert" : "status"}>{loadError ? t.error : t.noRecords}</p>
      <Link className="career-tools-back-link" to="/skills-employment/apprenticeships">{t.apprenticeships}</Link>
    </main>
  );

  return (
    <main className="skills-page" id="main-content">
      <article className="detail-card">
        <StatusLabel status={record.status} t={t} />
        <h1>{record.trade}</h1>
        <dl>
          {record.company && <div><dt>{t.company}</dt><dd>{record.company}</dd></div>}
          {record.qualification && <div><dt>{t.qualification}</dt><dd>{record.qualification}</dd></div>}
          {record.location && <div><dt>{t.location}</dt><dd>{record.location}</dd></div>}
          {record.stipend && <div><dt>{t.stipend}</dt><dd>{record.stipend}</dd></div>}
          {record.duration && <div><dt>{t.duration}</dt><dd>{record.duration}</dd></div>}
          {record.deadline && <div><dt>{t.deadline}</dt><dd>{record.deadline}</dd></div>}
          {record.officialLink && <div><dt>{t.official}</dt><dd><a href={record.officialLink} target="_blank" rel="noreferrer">{record.officialLink}</a></dd></div>}
          <div><dt>{t.source}</dt><dd>{record.sourceLink}</dd></div>
          <div><dt>{t.lastUpdated}</dt><dd>{record.lastUpdated}</dd></div>
        </dl>
      </article>
    </main>
  );
}

function Paginate({ page, totalPages, onPage, language }: { page: number; totalPages: number; onPage: (page: number) => void; language: Language }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label={copy[language].pagination}>
      <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)}>←</button>
      <span>{page} / {totalPages}</span>
      <button type="button" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>→</button>
    </nav>
  );
}

function StatusLabel({ status, t }: { status: "Verified" | "Unverified"; t: Record<string, string> }) {
  return <span className={status === "Verified" ? "verified-label" : "unverified-label"}>{status === "Verified" ? t.verified : t.unverified}</span>;
}

function LastUpdated({ language, refreshedAt }: { language: Language; refreshedAt: Date | null }) {
  const label = copy[language].updated;
  const locale = language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
  const value = refreshedAt
    ? refreshedAt.toLocaleString(locale)
    : skillsEmploymentService.isConfigured ? "—" : copy[language].notConnected;
  return <span className="last-updated">{label}: {value}</span>;
}

export default function SkillsEmploymentPage({ language, initialSection = "courses" }: { language: Language; initialSection?: Section }) {
  const dataRevision = usePortalDataRevision();
  const t = copy[language];
  const [section, setSection] = useState<Section>(initialSection);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [freePaid, setFreePaid] = useState<"" | "Free" | "Paid">("");
  const [mode, setMode] = useState<"" | "Online" | "Offline">("");
  const [centreId, setCentreId] = useState("");
  const [mandal, setMandal] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [centres, setCentres] = useState<CentreRecord[]>([]);
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [apprenticeships, setApprenticeships] = useState<ApprenticeshipRecord[]>([]);
  const [programmes, setProgrammes] = useState<GovernmentProgramme[]>([]);
  const pageSize = 6;

  const load = async () => {
    setLoading(true);
    setError(false);
    try {
      const [courseData, centreData, jobData, apprenticeshipData, programmeData] = await Promise.all([
        skillsEmploymentService.getCourses(),
        skillsEmploymentService.getCentres(),
        skillsEmploymentService.getJobs(),
        skillsEmploymentService.getApprenticeships(),
        skillsEmploymentService.getGovernmentProgrammes(),
      ]);
      setCourses(courseData);
      setCentres(centreData);
      setJobs(jobData);
      setApprenticeships(apprenticeshipData);
      setProgrammes(programmeData);
      setRefreshedAt(skillsEmploymentService.isConfigured ? new Date() : null);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [dataRevision]);

  useEffect(() => setPage(1), [search, category, freePaid, mode, centreId, mandal, section]);

  const availableCentres = useMemo(() => centres.filter((item) =>
    !mandal || item.mandal === mandal,
  ), [centres, mandal]);
  const selectedCentre = centres.find((item) => item.id === centreId);
  const mandalOptions = useMemo(() => getAlluriMandalOptions([
    ...centres.map((item) => item.mandal),
    ...courses.map((item) => item.mandal),
    ...jobs.map((item) => item.mandal),
    ...apprenticeships.map((item) => item.mandal),
  ]),
  [centres, courses, jobs, apprenticeships]);

  const filteredCourses = useMemo(() => courses.filter((item) =>
    (!category || item.category === category) &&
    (!freePaid || item.freePaid === freePaid) &&
    (!mode || item.mode === mode) &&
    (!centreId || item.centre === centreId || item.centreName === selectedCentre?.name) &&
    (!mandal || item.mandal === mandal) &&
    (!search || `${item.name} ${item.category} ${item.centreName ?? ""} ${item.mandal ?? ""}`.toLowerCase().includes(search.toLowerCase())),
  ), [courses, category, freePaid, mode, centreId, selectedCentre, mandal, search]);
  const filteredJobs = useMemo(() => jobs.filter((item) =>
    (!category || item.category === category) &&
    (!mandal || item.mandal === mandal) &&
    (!search || `${item.title} ${item.employer}`.toLowerCase().includes(search.toLowerCase())),
  ), [jobs, category, mandal, search]);
  const filteredApprenticeships = useMemo(() => apprenticeships.filter((item) =>
    (!mandal || item.mandal === mandal) &&
    (!search || `${item.company} ${item.trade}`.toLowerCase().includes(search.toLowerCase())),
  ), [apprenticeships, mandal, search]);

  const currentItems = section === "courses" ? filteredCourses : section === "jobs" ? filteredJobs : filteredApprenticeships;
  const totalPages = section === "programmes" ? 1 : Math.max(1, Math.ceil(currentItems.length / pageSize));
  const pagedItems = section === "programmes" ? programmes : currentItems.slice((page - 1) * pageSize, page * pageSize);

  return (
    <main className="skills-page" id="main-content">
      <section className="skills-heading">
        <h1>{t.title}</h1>
      </section>

      {section !== "courses" && (
        <nav className="skills-tabs" aria-label={t.title}>
          <Link to="/skills-employment/courses">{t.courses}</Link>
        </nav>
      )}

      <nav className="skills-tabs" aria-label={t.title}>
        {(["courses", "programmes", "jobs", "apprenticeships"] as Section[]).map((item) =>
          <button
            type="button"
            className={section === item ? "active" : ""}
            aria-pressed={section === item}
            key={item}
            onClick={() => { setSection(item); setCategory(""); }}
          >
            {item === "courses" ? t.courses : item === "programmes" ? t.programmes : item === "jobs" ? t.jobs : t.apprenticeships}
          </button>,
        )}
        <Link to="/career-tools">
          {t.careerTools}{language === "en" ? "" : ` · ${t.reviewTranslation}`}
        </Link>
      </nav>

      {section === "courses" && (
        <div className="skill-category-grid" aria-label={t.category}>
          {categories.map((item) => (
            <button
              type="button"
              className={category === item ? "active" : ""}
              aria-pressed={category === item}
              key={item}
              onClick={() => setCategory(category === item ? "" : item)}
            >
              {skillCategoryLabels[language][item]}
            </button>
          ))}
        </div>
      )}

      <div className="skills-tools">
        <label className="skills-search">
          <Search aria-hidden="true" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} aria-label={t.search} />
        </label>
        {section === "courses" && (
          <>
            <select value={freePaid} onChange={(event) => setFreePaid(event.target.value as "" | "Free" | "Paid")} aria-label={t.cost}>
              <option value="">{t.allFees}</option>
              <option value="Free">{feeLabels[language].Free}</option>
              <option value="Paid">{feeLabels[language].Paid}</option>
            </select>
            <select value={mode} onChange={(event) => setMode(event.target.value as "" | "Online" | "Offline")} aria-label={t.mode}>
              <option value="">{t.allModes}</option>
              <option value="Online">{modeLabels[language].Online}</option>
              <option value="Offline">{modeLabels[language].Offline}</option>
            </select>
            <select value={centreId} onChange={(event) => setCentreId(event.target.value)} aria-label={t.centreFilter} disabled={availableCentres.length === 0}>
              <option value="">{availableCentres.length ? t.allCentres : t.noCentres}</option>
              {availableCentres.map((item) => (
                <option value={item.id} key={item.id}>{item.name}</option>
              ))}
            </select>
          </>
        )}
        {section === "jobs" && (
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label={t.category}>
            <option value="">{t.all}</option>
            {(["Government", "Private", "IT", "Work From Home", "Rural", "Women", "Freshers", "Part-Time"] as JobRecord["category"][]).map((item) => (
              <option value={item} key={item}>{jobCategoryLabels[language][item]}</option>
            ))}
          </select>
        )}
        <select value={mandal} onChange={(event) => { setMandal(event.target.value); setCentreId(""); }} aria-label={t.mandal}>
          <option value="">{t.allMandals}</option>
          {mandalOptions.map((item) => <option value={item} key={item}>{item}</option>)}
        </select>
        <button className="refresh-button" type="button" onClick={load} disabled={loading}>
          <RefreshCw aria-hidden="true" /><span>{t.refresh}</span>
        </button>
        {section === "courses" && <Link className="skills-nearby-link" to="/district-finder">{t.findNearbyCentres}</Link>}
      </div>

      <div className="skills-status-row"><LastUpdated language={language} refreshedAt={refreshedAt} /></div>

      {section === "courses" && <p className="verified-notice skills-verified-only">{t.verifiedCoursesHint}</p>}

      {loading ? <SkeletonGrid label={t.loading} /> : error ? (
        <p className="skills-unavailable" role="alert">{t.error}<br />{t.unavailable}</p>
      ) : section === "programmes" ? (
        <section className="programme-directory">
          <div className="programme-verified-section">
            <h2>{t.verifiedProgrammes}</h2>
            {programmes.length === 0 ? (
              <p className="skills-unavailable" role="status">{t.noRecords}</p>
            ) : (
              <div className="programme-grid">
                {programmes.map((record) => (
                  <article className="programme-card" key={record.id}>
                    <StatusLabel status={record.status} t={t} />
                    <h3>{record.name}</h3>
                    <dl>
                      <div><dt>{t.official}</dt><dd>{record.officialLink ? <a href={record.officialLink} target="_blank" rel="noreferrer">{record.officialLink}</a> : t.notYetVerified}</dd></div>
                      <div><dt>{t.source}</dt><dd><a href={record.sourceLink} target="_blank" rel="noreferrer">{record.sourceLink}</a></dd></div>
                      <div><dt>{t.lastUpdated}</dt><dd>{record.lastUpdated}</dd></div>
                    </dl>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : pagedItems.length === 0 ? (
        <p className="skills-unavailable" role="status">{t.noRecords}</p>
      ) : section === "courses" ? (
        <section className="course-grid">
          {(pagedItems as CourseRecord[]).map((record) =>
            <Link className="course-card course-card-link" to={`/skills-employment/courses/${record.id}`} key={record.id}>
              <div className="course-card-top"><StatusLabel status={record.status} t={t} /></div>
              <h2>{record.name}</h2>
              {record.category && <p>{skillCategoryLabels[language][record.category as SkillCategory] ?? record.category}</p>}
              <dl>
                {record.duration && <div><dt>{t.duration}</dt><dd>{record.duration}</dd></div>}
                {record.freePaid && <div><dt>{t.cost}</dt><dd>{feeLabels[language][record.freePaid]}</dd></div>}
                {record.mode && <div><dt>{t.mode}</dt><dd>{modeLabels[language][record.mode]}</dd></div>}
                {record.centreName && <div><dt>{t.centre}</dt><dd>{record.centreName}</dd></div>}
              </dl>
              <span className="learn-more">{t.details} →</span>
            </Link>,
          )}
        </section>
      ) : section === "jobs" ? (
        <section className="course-grid">
          {(pagedItems as JobRecord[]).map((record) =>
            <Link className="course-card course-card-link" to={`/skills-employment/jobs/${record.id}`} key={record.id}>
              <div className="course-card-top"><StatusLabel status={record.status} t={t} /></div>
              <h2>{record.title}</h2>
              <p>{record.employer}</p>
              <dl>
                {record.location && <div><dt>{t.location}</dt><dd>{record.location}</dd></div>}
                {record.qualification && <div><dt>{t.qualification}</dt><dd>{record.qualification}</dd></div>}
                {record.salary && <div><dt>{t.salary}</dt><dd>{record.salary}</dd></div>}
                {record.lastDate && <div><dt>{t.lastDate}</dt><dd>{record.lastDate}</dd></div>}
              </dl>
              <span className="learn-more">{t.details} →</span>
            </Link>,
          )}
        </section>
      ) : section === "apprenticeships" ? (
        <section className="course-grid">
          {(pagedItems as ApprenticeshipRecord[]).map((record) =>
            <Link className="course-card course-card-link" to={`/skills-employment/apprenticeships/${record.id}`} key={record.id}>
              <div className="course-card-top"><StatusLabel status={record.status} t={t} /></div>
              <h2>{record.trade}</h2>
              <p>{record.company}</p>
              <dl>
                {record.location && <div><dt>{t.location}</dt><dd>{record.location}</dd></div>}
                {record.qualification && <div><dt>{t.qualification}</dt><dd>{record.qualification}</dd></div>}
                {record.stipend && <div><dt>{t.stipend}</dt><dd>{record.stipend}</dd></div>}
                {record.deadline && <div><dt>{t.deadline}</dt><dd>{record.deadline}</dd></div>}
              </dl>
              <span className="learn-more">{t.details} →</span>
            </Link>,
          )}
        </section>
      ) : null}

      {section !== "programmes" && <Paginate page={page} totalPages={totalPages} onPage={setPage} language={language} />}
    </main>
  );
}

export function CourseDetailPage({ language }: { language: Language }) {
  const dataRevision = usePortalDataRevision();
  const { id } = useParams();
  const [record, setRecord] = useState<CourseRecord>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const t = copy[language];

  useEffect(() => {
    let active = true;
    setLoading(true);
    setRecord(undefined);
    setLoadError(false);
    skillsEmploymentService.getCourseById(id ?? "").then((item) => {
      if (active) setRecord(item);
    }).catch(() => {
      if (active) setLoadError(true);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, dataRevision]);

  if (loading) return <main className="skills-page" id="main-content"><SkeletonGrid label={t.loading} /></main>;
  if (loadError || !record) return (
    <main className="skills-page" id="main-content">
      <p className="skills-unavailable" role={loadError ? "alert" : "status"}>{loadError ? t.error : t.noRecords}</p>
      <Link className="career-tools-back-link" to="/skills-employment/courses">{t.courses}</Link>
    </main>
  );
  return (
    <main className="skills-page" id="main-content">
      <article className="detail-card">
        <StatusLabel status={record.status} t={t} />
        <h1>{record.name}</h1>
        <dl>
          <div><dt>{t.duration}</dt><dd>{record.duration || t.notYetVerified}</dd></div>
          <div><dt>{t.eligibility}</dt><dd>{record.eligibility || t.notYetVerified}</dd></div>
          <div><dt>{t.cost}</dt><dd>{record.freePaid ? feeLabels[language][record.freePaid] : t.notYetVerified}</dd></div>
          <div><dt>{t.mode}</dt><dd>{record.mode ? modeLabels[language][record.mode] : t.notYetVerified}</dd></div>
          <div><dt>{t.centre}</dt><dd>{record.centreName || t.notYetVerified}</dd></div>
          <div><dt>{t.address}</dt><dd>{record.address || t.notYetVerified}</dd></div>
          <div><dt>{t.contact}</dt><dd>{record.contact || t.notYetVerified}</dd></div>
          <div><dt>{t.registration}</dt><dd>{record.registration || t.notYetVerified}</dd></div>
          <div><dt>{t.certificate}</dt><dd>{record.certificate || t.notYetVerified}</dd></div>
          {record.seats !== undefined && <div><dt>{t.seats}</dt><dd>{record.seats}</dd></div>}
          {record.deadline && <div><dt>{t.deadline}</dt><dd>{record.deadline}</dd></div>}
          <div><dt>{t.official}</dt><dd>{record.officialLink ? <a href={record.officialLink} target="_blank" rel="noreferrer">{record.officialLink}</a> : t.notYetVerified}</dd></div>
          <div><dt>{t.source}</dt><dd>{record.sourceLink ? <a href={record.sourceLink} target="_blank" rel="noreferrer">{record.sourceLink}</a> : t.notYetVerified}</dd></div>
          <div><dt>{t.lastUpdated}</dt><dd>{record.lastUpdated}</dd></div>
        </dl>
      </article>
    </main>
  );
}
