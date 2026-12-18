import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Link, Route, Routes, useParams } from "react-router-dom";
import { AlertTriangle, ArrowRight, Bookmark, CloudSun, FileText, GraduationCap, HeartPulse, Landmark, MapPinned, Newspaper, Search, Sprout } from "lucide-react";
import { resourceService, type PublicResource } from "./services/resourceService";
import { newsEventsService, type NewsEventRecord } from "./services/newsEventsService";
import { getInitialLanguage, servicesCatalog, translations, type Language } from "./i18n";
import { AudioButton, SourceInfo } from "./components/shared";
import { alluriMandals } from "./data/alluriMandals";
import { SiteLayout } from "./layouts/SiteLayout";
import { connectPortalLiveUpdates, usePortalDataRevision } from "./services/liveUpdates";

const DistrictFinder = lazy(() => import("./components/DistrictFinder"));
const SchemesPage = lazy(() => import("./components/SchemesPage"));
const SchemeDetailPage = lazy(() => import("./components/SchemesPage").then((module) => ({ default: module.SchemeDetailPage })));
const EducationPage = lazy(() => import("./components/EducationPage"));
const TribalSupportPage = lazy(() => import("./components/TribalSupportPage"));
const SkillsEmploymentPage = lazy(() => import("./components/SkillsEmploymentPage"));
const PoorFamilyHelpPage = lazy(() => import("./components/PoorFamilyHelpPage"));
const CommunitySupportPage = lazy(() => import("./components/CommunitySupportPage"));
const AgriculturePage = lazy(() => import("./components/AgriculturePage"));
const WeatherPage = lazy(() => import("./components/WeatherPage"));
const HealthPage = lazy(() => import("./components/HealthPage"));
const EmergencyContactsPage = lazy(() => import("./components/EmergencyContactsPage"));
const NewsEventsPage = lazy(() => import("./components/NewsEventsPage"));
const NewsEventDetailsPage = lazy(() => import("./components/NewsEventsPage").then((module) => ({ default: module.NewsEventDetailsPage })));
const SportsTravelPage = lazy(() => import("./components/SportsTravelPage"));
const VillagePage = lazy(() => import("./components/VillagePage"));
const DigitalHelpCentresPage = lazy(() => import("./components/DigitalHelpCentresPage"));
const ChittiAssistantPage = lazy(() => import("./components/ChittiAssistantPage"));
const DashboardsPage = lazy(() => import("./components/DashboardsPage"));
const AboutPage = lazy(() => import("./components/SharedPages").then((module) => ({ default: module.AboutPage })));
const ContactHelpPage = lazy(() => import("./components/SharedPages").then((module) => ({ default: module.ContactHelpPage })));
const PolicyPage = lazy(() => import("./components/SharedPages").then((module) => ({ default: module.PolicyPage })));
const EmergencyHelpPage = lazy(() => import("./components/SharedPages").then((module) => ({ default: module.EmergencyHelpPage })));
const NotFoundPage = lazy(() => import("./components/SharedPages").then((module) => ({ default: module.NotFoundPage })));
const LoginPage = lazy(() => import("./components/SharedPages").then((module) => ({ default: module.LoginPage })));
const CareerToolsPage = lazy(() => import("./components/CareerToolsPage"));
const CourseDetailPage = lazy(() => import("./components/SkillsEmploymentPage").then((module) => ({ default: module.CourseDetailPage })));
const JobDetailPage = lazy(() => import("./components/SkillsEmploymentPage").then((module) => ({ default: module.JobDetailPage })));
const ApprenticeshipDetailPage = lazy(() => import("./components/SkillsEmploymentPage").then((module) => ({ default: module.ApprenticeshipDetailPage })));

const homeServiceCards = [
  { id: "schemes", title: "Government Schemes", telugu: "పథకాలు", description: "State & Central welfare programs, eligibility, apply.", path: "/schemes", icon: Landmark, terms: "government welfare pensions scheme PM Kisan Ayushman Bharat PMAY Sukanya Samriddhi Beti Bachao Jan Dhan Mudra Ujjwala Atal Pension MGNREGA e-Shram" },
  { id: "village", title: "Know My Village", telugu: "నా గ్రామం", description: "Panchayats, local officers, village facilities.", path: "/my-village", icon: MapPinned, terms: "village panchayat mandal local facilities grievance complaint" },
  { id: "weather", title: "Weather & Agriculture", telugu: "వాతావరణం", description: "Real-time weather, farm advisories via Open-Meteo.", path: "/weather", icon: CloudSun, terms: "weather climate forecast agriculture farm" },
  { id: "certificates", title: "Certificates & Applications", telugu: "ధృవపత్రాలు", description: "Caste, income, birth/death, revenue services.", path: "/digital-help-centres", icon: FileText, terms: "certificate caste income birth death revenue application" },
  { id: "health", title: "Health & Medical Support", telugu: "ఆరోగ్యం", description: "PHCs, emergency clinics, ambulance numbers.", path: "/health", icon: HeartPulse, terms: "health medical phc hospital ambulance" },
  { id: "education", title: "Education & Youth Schemes", telugu: "విద్య", description: "Scholarships, tribal schools, skill development.", path: "/education", icon: GraduationCap, terms: "education scholarship student youth school skills" },
  { id: "farmer-welfare", title: "Farmer & Tribal Welfare", telugu: "రైతు, గిరిజన సంక్షేమం", description: "Crop insurance, tribal rights, subsidies.", path: "/agriculture", icon: Sprout, terms: "farmer tribal crop insurance agriculture subsidy" },
  { id: "emergency", title: "Emergency Help", telugu: "అత్యవసర సహాయం", description: "Direct police, medical, and disaster response assistance.", path: "/emergency", icon: AlertTriangle, terms: "emergency police ambulance medical disaster" },
];

function ResourceCard({ resource, saved, onSave, t, language }: { resource: PublicResource; saved: boolean; onSave: () => void; t: typeof translations.en; language: Language }) {
  return (
    <motion.article className="resource-card" layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="resource-top">
        <span className={`resource-badge ${resource.category.toLowerCase().replace(/[^a-z0-9_-]/g, "-")}`}>{resource.category}</span>
        <button className={`save-button ${saved ? "saved" : ""}`} type="button" aria-label={`${saved ? t.saved : t.savedResources}: ${resource.title}`} aria-pressed={saved} onClick={onSave}><Bookmark /></button>
      </div>
      <h3>{resource.title}</h3>
      <p>{resource.description}</p>
      <AudioButton text={`${resource.title}. ${resource.description}`} language={language} playLabel={t.readAloud} stopLabel={t.stopReading} unavailableLabel={t.voiceUnavailable} />
      <SourceInfo sourceUrl={resource.sourceUrl} verifiedAt={resource.lastVerified} sourceLabel={t.sourceStatus} verifiedLabel={t.lastVerified} notVerifiedLabel={t.notVerified} />
    </motion.article>
  );
}

type HomeSearchMatch = { id: string; title: string; description: string; path: string };

function getSavedResourceIds(): string[] {
  try {
    const stored = window.localStorage.getItem("mana-alluri-saved-resource-ids");
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed) || !parsed.every((id) => typeof id === "string")) {
      throw new Error("Saved resource identifiers have an invalid format.");
    }
    return parsed;
  } catch (error) {
    console.error("Could not read saved resource identifiers", error);
    return [];
  }
}

function getLocalSearchMatches(searchTerm: string, language: Language): HomeSearchMatch[] {
  const normalized = searchTerm.trim().toLocaleLowerCase();
  if (!normalized) return [];
  const cardMatches = homeServiceCards
    .filter((card) => `${card.title} ${card.telugu} ${card.description} ${card.terms}`.toLocaleLowerCase().includes(normalized))
    .map(({ id, title, description, path }) => ({ id, title, description, path }));
  const catalogMatches = servicesCatalog[language]
    .filter((service) => `${service.title} ${service.description} ${service.id}`.toLocaleLowerCase().includes(normalized))
    .map((service) => ({ id: service.id, title: service.title, description: service.description, path: `/services/${service.id}` }))
    .filter((service) => !cardMatches.some((card) => card.path === service.path));
  const directoryMatch = alluriMandals.some((mandal) => mandal.name.toLocaleLowerCase().includes(normalized))
    || /village|mandal|panchayat|lgd|గ్రామ|మండల|పంచాయతీ/i.test(searchTerm);
  return [
    ...cardMatches,
    ...catalogMatches,
    ...(directoryMatch ? [{
      id: "village-directory",
      title: language === "te" ? "గ్రామాల డైరెక్టరీ" : "Village directory",
      description: language === "te" ? "అందుబాటులో ఉన్న గ్రామ జాబితాలను శోధించండి." : "Search available village lists and verified records.",
      path: `/district-finder?q=${encodeURIComponent(searchTerm)}`,
    }] : []),
  ];
}

function HomePage({ language, t, savedIds, onToggleSave }: {
  language: Language;
  t: typeof translations.en;
  savedIds: string[];
  onToggleSave: (id: string) => void;
}) {
  const dataRevision = usePortalDataRevision();
  const [resources, setResources] = useState<PublicResource[]>([]);
  const [serviceMatches, setServiceMatches] = useState<HomeSearchMatch[]>([]);
  const [query, setQuery] = useState("");
  const [searchState, setSearchState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [searchMessage, setSearchMessage] = useState("");
  const [latestNews, setLatestNews] = useState<NewsEventRecord[]>([]);
  const liveServiceMatches = getLocalSearchMatches(query, language);

  useEffect(() => {
    let active = true;
    void newsEventsService.getVerifiedEvents()
      .then((events) => { if (active) setLatestNews(events.slice(0, 3)); })
      .catch((error: unknown) => {
        console.error("Could not load verified homepage news", error);
        if (active) setLatestNews([]);
      });
    return () => { active = false; };
  }, [dataRevision]);

  const runSearch = async (value: string) => {
    const searchTerm = value.trim();
    setQuery(value);
    if (!searchTerm) {
      setSearchState("error");
      setSearchMessage("Enter a service or topic to search.");
      return;
    }

    setSearchState("loading");
    setSearchMessage("");
    const localMatches = getLocalSearchMatches(searchTerm, language);
    setServiceMatches(localMatches);

    try {
      const verifiedResources = await resourceService.search(searchTerm);
      setResources(verifiedResources);
      setSearchState("success");
    } catch (error) {
      console.error("Homepage search failed", error);
      setResources([]);
      setSearchState("error");
      setSearchMessage("Verified resource search could not be completed. Matching service shortcuts are shown below.");
    }
  };

  const onSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runSearch(query);
  };

  const onSearchInput = (value: string) => {
    setQuery(value);
    setSearchState("idle");
    setSearchMessage("");
    setResources([]);
    setServiceMatches([]);
  };

  return (
    <main className="home-page" id="main-content">
      <section className="home-hero" id="find" aria-labelledby="home-heading">
        <img className="hero-background hero-background-left" src="/images/home-hills.png" alt="" aria-hidden="true" />
        <img className="hero-background hero-background-right" src="/images/home-statue.png" alt="" aria-hidden="true" />
        <div className="hero-copy">
          <h1 id="home-heading">{t.headline}</h1>
          <p className="hero-telugu">{t.subtitle}</p>
          <p className="home-platform-label">{t.eyebrow}</p>
          <form className="home-search" onSubmit={onSearch}>
            <label className="sr-only" htmlFor="homepage-search">{t.searchLabel}</label>
            <div className="home-search-field"><Search aria-hidden="true" /><input id="homepage-search" type="search" value={query} onChange={(event) => onSearchInput(event.target.value)} placeholder={t.searchPlaceholder} /></div>
            <button type="submit" disabled={searchState === "loading"}>{searchState === "loading" ? t.loading : t.search} <Search aria-hidden="true" /></button>
          </form>
        </div>
      </section>

      {(searchState !== "idle" || query.trim()) && (
        <section className="home-search-results" aria-live="polite" aria-label="Search results">
          {searchState === "loading" && <p role="status">Searching services and verified resources…</p>}
          {searchState === "error" && <p className="home-search-error" role="alert">{searchMessage}</p>}
          {(searchState === "success" || searchState === "idle" || searchState === "loading" || searchState === "error") && (
            <>
              {(searchState === "success" ? serviceMatches : liveServiceMatches).map((service) => (
                <Link className="home-search-result" key={`${service.id}-${service.path}`} to={service.path}>
                  <span><strong>{service.title}</strong><small>{service.description}</small></span><ArrowRight aria-hidden="true" />
                </Link>
              ))}
              {searchState === "success" && resources.map((resource) => (
                <ResourceCard key={resource.id} resource={resource} saved={savedIds.includes(resource.id)} onSave={() => onToggleSave(resource.id)} t={t} language={language} />
              ))}
              {searchState === "success" && serviceMatches.length === 0 && resources.length === 0 && <p className="home-search-empty">No matching services or verified resource records were found. Try a different search or choose a service below.</p>}
            </>
          )}
        </section>
      )}

      <section className="home-services" aria-label="Public services">
        {homeServiceCards.map(({ id, title, telugu, description, path, icon: Icon }) => (
          <Link className={`home-service-card${id === "emergency" ? " emergency-service-card" : ""}`} key={id} to={path}>
            <span className="home-service-icon"><Icon aria-hidden="true" /></span>
            <span className="home-service-copy">
              <strong>{title}</strong>
              <span className="home-service-telugu" lang="te">({telugu})</span>
              <small>{description}</small>
            </span>
          </Link>
        ))}
      </section>

      <section className="home-news-statistics" aria-label="Latest news and district statistics">
        <div className="home-latest">
          <Newspaper aria-hidden="true" />
          <strong>Latest:</strong>
          {latestNews.length > 0 ? latestNews.map((event) => (
            <Link key={event.id} to="/news-events">{event.title}</Link>
          )) : <Link to="/news-events">Verified district news and announcements are not available yet.</Link>}
        </div>
        <div className="home-statistics">
          <span>{language === "te" ? "సేవా విభాగాలు:" : "Service categories:"} <strong>8</strong></span>
          <span>{language === "te" ? "జాబితాలోని మండలాలు:" : "Mandal names listed:"} <strong>11 · {language === "te" ? "ధృవీకరించలేదు" : "unverified"}</strong></span>
          <Link to="/my-village#report-problem">{language === "te" ? "ఫిర్యాదును నమోదు చేయండి లేదా ట్రాక్ చేయండి" : language === "hi" ? "शिकायत दर्ज करें या ट्रैक करें" : "Submit or track a complaint"} <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

    </main>
  );
}

function SavedPageContent({ t, language, savedIds, onToggleSave }: {
  t: typeof translations.en;
  language: Language;
  savedIds: string[];
  onToggleSave: (id: string) => void;
}) {
  const dataRevision = usePortalDataRevision();
  const [resources, setResources] = useState<PublicResource[]>([]);
  const [unavailableCount, setUnavailableCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    void resourceService.getByIds(savedIds)
      .then((result) => {
        if (!active) return;
        setResources(result.resources);
        setUnavailableCount(result.unavailableCount);
      })
      .catch((loadError: unknown) => {
        console.error("Saved resources could not be loaded", loadError);
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [savedIds, retry, dataRevision]);

  return (
    <main className="saved-section" id="main-content">
      <div className="section-heading compact"><div><p className="section-kicker">{t.collection}</p><h2>{t.savedResources}</h2></div></div>
      <p className="empty-saved">{t.savedHint}</p>
      {loading && <p role="status">{t.savedLoading}</p>}
      {error && <div role="alert"><p>{t.savedLoadError}</p><button type="button" onClick={() => setRetry((value) => value + 1)}>{t.retry}</button></div>}
      {!loading && !error && unavailableCount > 0 && <p role="status">{t.savedUnavailable}</p>}
      {!loading && !error && resources.map((resource) => (
        <ResourceCard key={resource.id} resource={resource} saved t={t} language={language} onSave={() => onToggleSave(resource.id)} />
      ))}
      {!loading && !error && savedIds.length === 0 && <p className="empty-saved">{t.savedEmpty}</p>}
    </main>
  );
}

function CategoriesPageContent({ t }: { t: typeof translations.en }) {
  return (
    <main className="categories-section" id="main-content">
      <div className="section-heading"><div><p className="section-kicker">{t.explore}</p><h2>{t.whereHelp}</h2></div></div>
      <Link className="category-card" to="/">
        <span className="category-icon"><GraduationCap /></span><span className="category-text"><strong>{t.categories}</strong><small>{t.viewAll}</small></span><span className="card-arrow">→</span>
      </Link>
    </main>
  );
}

function ServiceDetailPage({ language, t }: { language: Language; t: typeof translations.en }) {
  const { slug } = useParams();
  if (slug === "poor-families") return <PoorFamilyHelpPage language={language} />;
  if (slug === "tribal-support") return <TribalSupportPage language={language} />;
  if (slug === "farmers" || slug === "agriculture") return <AgriculturePage language={language} />;
  if (slug === "weather") return <WeatherPage language={language} />;
  if (slug === "health-services" || slug === "digital-health") return <HealthPage language={language} />;
  if (slug === "local-news") return <NewsEventsPage language={language} />;
  if (slug === "sports-travel") return <SportsTravelPage language={language} />;
  if (slug === "village-issues") return <VillagePage language={language} />;
  if (slug === "digital-help-centres") return <DigitalHelpCentresPage language={language} />;
  if (slug === "chitti") return <ChittiAssistantPage language={language} />;
  if (slug === "women" || slug === "community-support" || slug === "youth" || slug === "senior-citizens" || slug === "disability") {
    return <CommunitySupportPage language={language} />;
  }
  const service = servicesCatalog[language].find((item) => item.id === slug);
  return (
    <main className="saved-section" id="main-content">
      <div className="section-heading compact">
        <div><p className="section-kicker">{t.serviceDetail}</p><h2>{service?.title ?? t.serviceDetail}</h2></div>
      </div>
      <div className="detail-panel">
        <p>{service?.description ?? t.serviceUnavailable}</p>
        <AudioButton text={service ? `${service.title}. ${service.description}` : t.serviceUnavailable} language={language} playLabel={t.readAloud} stopLabel={t.stopReading} unavailableLabel={t.voiceUnavailable} />
        <Link className="learn-more" to="/"><span>{t.home}</span><ArrowRight /></Link>
      </div>
    </main>
  );
}

const SavedPage = lazy(async () => ({ default: SavedPageContent }));
const CategoriesPage = lazy(async () => ({ default: CategoriesPageContent }));

export default function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [savedIds, setSavedIds] = useState<string[]>(getSavedResourceIds);
  const t = translations[language];

  useEffect(() => connectPortalLiveUpdates(), []);

  useEffect(() => {
    localStorage.setItem("seva-language", language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem("mana-alluri-saved-resource-ids", JSON.stringify(savedIds));
    } catch (error) {
      console.error("Could not save resource identifiers", error);
    }
  }, [savedIds]);

  const toggleSaved = (id: string) => {
    setSavedIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  };

  return (
    <SiteLayout language={language} setLanguage={setLanguage} t={t}>
      <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
        <Routes>
          <Route path="/" element={<HomePage language={language} t={t} savedIds={savedIds} onToggleSave={toggleSaved} />} />
          <Route path="/categories" element={<CategoriesPage t={t} />} />
          <Route path="/saved" element={<SavedPage language={language} t={t} savedIds={savedIds} onToggleSave={toggleSaved} />} />
          <Route path="/about" element={<AboutPage language={language} />} />
          <Route path="/about-district" element={<AboutPage language={language} district />} />
          <Route path="/mandals" element={<DistrictFinder language={language} />} />
          <Route path="/mandals-directory" element={<DistrictFinder language={language} />} />
          <Route path="/villages" element={<DistrictFinder language={language} />} />
          <Route path="/villages-directory" element={<DistrictFinder language={language} />} />
          <Route path="/village-details" element={<DistrictFinder language={language} />} />
          <Route path="/district-map" element={<DistrictFinder language={language} />} />
          <Route path="/village-finder" element={<DistrictFinder language={language} />} />
          <Route path="/eligibility-checker" element={<SchemesPage language={language} />} />
          <Route path="/poor-family-help" element={<PoorFamilyHelpPage language={language} />} />
          <Route path="/farmer-support" element={<AgriculturePage language={language} />} />
          <Route path="/agriculture-information" element={<AgriculturePage language={language} />} />
          <Route path="/women-welfare" element={<CommunitySupportPage language={language} />} />
          <Route path="/student-support" element={<EducationPage language={language} />} />
          <Route path="/senior-citizen-support" element={<CommunitySupportPage language={language} />} />
          <Route path="/disability-support" element={<CommunitySupportPage language={language} />} />
          <Route path="/digital-health" element={<HealthPage language={language} />} />
          <Route path="/education-services" element={<EducationPage language={language} />} />
          <Route path="/education-scholarship-portal" element={<EducationPage language={language} />} />
          <Route path="/sports" element={<SportsTravelPage language={language} />} />
          <Route path="/travel-tourism" element={<SportsTravelPage language={language} />} />
          <Route path="/notifications" element={<NewsEventsPage language={language} />} />
          <Route path="/complaints" element={<VillagePage language={language} />} />
          <Route path="/complaints-suggestions" element={<VillagePage language={language} />} />
          <Route path="/grievance-registration" element={<VillagePage language={language} />} />
          <Route path="/complaint-tracking" element={<VillagePage language={language} />} />
          <Route path="/contact-help" element={<ContactHelpPage language={language} />} />
          <Route path="/login" element={<LoginPage language={language} />} />
          <Route path="/register" element={<LoginPage language={language} registration />} />
          <Route path="/privacy-policy" element={<PolicyPage language={language} kind="privacy" />} />
          <Route path="/disclaimer" element={<PolicyPage language={language} kind="disclaimer" />} />
          <Route path="/tribal-welfare-schemes" element={<TribalSupportPage language={language} />} />
          <Route path="/hostels-residential-education" element={<EducationPage language={language} />} />
          <Route path="/skills-development-portal" element={<SkillsEmploymentPage language={language} />} />
          <Route path="/training-courses-directory" element={<SkillsEmploymentPage language={language} initialSection="courses" />} />
          <Route path="/career-guidance" element={<CareerToolsPage language={language} />} />
          <Route path="/career-guidance-interview-preparation" element={<CareerToolsPage language={language} />} />
          <Route path="/employment-apprenticeship-updates" element={<SkillsEmploymentPage language={language} initialSection="apprenticeships" />} />
          <Route path="/emergency-help" element={<EmergencyHelpPage language={language} />} />
          <Route path="/services/:slug" element={<ServiceDetailPage language={language} t={t} />} />
          <Route path="/emergency" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <EmergencyContactsPage language={language} />
            </Suspense>
          } />
          <Route path="/news-events/:id" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <NewsEventDetailsPage language={language} />
            </Suspense>
          } />
          <Route path="/news-events" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <NewsEventsPage language={language} />
            </Suspense>
          } />
          <Route path="/sports-travel" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <SportsTravelPage language={language} />
            </Suspense>
          } />
          <Route path="/my-village" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <VillagePage language={language} />
            </Suspense>
          } />
          <Route path="/my-village/:facility" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <VillagePage language={language} />
            </Suspense>
          } />
          <Route path="/digital-help-centres" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <DigitalHelpCentresPage language={language} />
            </Suspense>
          } />
          <Route path="/chitti" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <ChittiAssistantPage language={language} />
            </Suspense>
          } />
          <Route path="/dashboard/:role" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <DashboardsPage language={language} />
            </Suspense>
          } />
          <Route path="/public-dashboard" element={<DashboardsPage language={language} dashboardRole="public" />} />
          <Route path="/officer-dashboard" element={<DashboardsPage language={language} dashboardRole="officer" />} />
          <Route path="/admin-dashboard" element={<DashboardsPage language={language} dashboardRole="admin" />} />
          <Route path="/employment-skills" element={<SkillsEmploymentPage language={language} />} />
          <Route path="/district-finder" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <DistrictFinder language={language} />
            </Suspense>
          } />
          <Route path="/schemes" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <SchemesPage language={language} />
            </Suspense>
          } />
          <Route path="/schemes/:id" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <SchemeDetailPage language={language} />
            </Suspense>
          } />
          <Route path="/education" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <EducationPage language={language} />
            </Suspense>
          } />
          <Route path="/tribal-support" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <TribalSupportPage language={language} />
            </Suspense>
          } />
          <Route path="/community-support" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <CommunitySupportPage language={language} />
            </Suspense>
          } />
          <Route path="/agriculture" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <AgriculturePage language={language} />
            </Suspense>
          } />
          <Route path="/weather" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <WeatherPage language={language} />
            </Suspense>
          } />
          <Route path="/health" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <HealthPage language={language} />
            </Suspense>
          } />
          <Route path="/skills-employment" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <SkillsEmploymentPage language={language} />
            </Suspense>
          } />
          <Route path="/career-tools" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <CareerToolsPage language={language} />
            </Suspense>
          } />
          <Route path="/skills-employment/courses" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <SkillsEmploymentPage language={language} initialSection="courses" />
            </Suspense>
          } />
          <Route path="/skills-employment/programmes" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <SkillsEmploymentPage language={language} initialSection="programmes" />
            </Suspense>
          } />
          <Route path="/skills-employment/jobs" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <SkillsEmploymentPage language={language} initialSection="jobs" />
            </Suspense>
          } />
          <Route path="/skills-employment/apprenticeships" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <SkillsEmploymentPage language={language} initialSection="apprenticeships" />
            </Suspense>
          } />
          <Route path="/skills-employment/courses/:id" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <CourseDetailPage language={language} />
            </Suspense>
          } />
          <Route path="/skills-employment/jobs/:id" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <JobDetailPage language={language} />
            </Suspense>
          } />
          <Route path="/skills-employment/apprenticeships/:id" element={
            <Suspense fallback={<main className="saved-section"><p className="empty-saved">{t.loading}</p></main>}>
              <ApprenticeshipDetailPage language={language} />
            </Suspense>
          } />
          <Route path="*" element={<NotFoundPage language={language} />} />
        </Routes>
      </Suspense>
    </SiteLayout>
  );
}
