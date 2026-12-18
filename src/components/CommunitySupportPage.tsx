import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BriefcaseBusiness, GraduationCap, HeartPulse, Search, Users, Volume2 } from "lucide-react";
import { Link } from "react-router-dom";
import {
  communitySupportCopy,
  type CommunityAudienceId,
  type CommunityLanguage,
} from "../i18n/communitySupport";
import { communitySupportService, type CommunityCategory, type CommunitySupportRecord } from "../services/communitySupportService";
import { getAlluriMandalOptions } from "../data/mandalOptions";
import { usePortalDataRevision } from "../services/liveUpdates";

const categoryIds: CommunityCategory[] = [
  "groups", "schemes", "skills", "entrepreneurship", "jobs", "scholarships",
  "learning", "exams", "fairs", "senior", "disability",
];

const audienceIds: CommunityAudienceId[] = ["women", "youth", "seniors", "disability"];

export default function CommunitySupportPage({ language }: { language: CommunityLanguage }) {
  const dataRevision = usePortalDataRevision();
  const copy = communitySupportCopy[language];
  const [audience, setAudience] = useState<CommunityAudienceId>("women");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CommunityCategory | "all">("all");
  const [mandal, setMandal] = useState<string | "all">("all");
  const [records, setRecords] = useState<CommunitySupportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [voiceMessage, setVoiceMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    communitySupportService.search({ search, category, mandal })
      .then((items) => { if (active) setRecords(items); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, category, mandal, dataRevision]);
  const mandalOptions = useMemo(
    () => getAlluriMandalOptions(records.map((record) => record.mandal)),
    [records],
  );

  const readAloud = (text: string) => {
    if (!("speechSynthesis" in window)) {
      setVoiceMessage(copy.unavailable);
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((item) => item.lang.toLowerCase().startsWith(language));
    if (!voice) {
      setVoiceMessage(copy.unavailable);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = { te: "te-IN", en: "en-IN", hi: "hi-IN" }[language];
    utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <main className="community-support-page" id="main-content">
      <header className="community-support-heading">
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
        <p className="community-support-independent">{copy.independentNotice}</p>
      </header>

      <section className="community-audience-tabs" aria-label={copy.audienceTitle}>
        {audienceIds.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={audience === id}
            onClick={() => setAudience(id)}
          >
            {copy.audiences[id].title}
          </button>
        ))}
      </section>

      <section className="community-audience-intro" aria-live="polite">
        {audience === "women" && <Users aria-hidden="true" />}
        {audience === "youth" && <GraduationCap aria-hidden="true" />}
        {audience === "seniors" && <HeartPulse aria-hidden="true" />}
        {audience === "disability" && <BriefcaseBusiness aria-hidden="true" />}
        <div>
          <h2>{copy.audiences[audience].title}</h2>
          <p>{copy.audiences[audience].description}</p>
        </div>
        <button
          type="button"
          className="community-read-button"
          onClick={() => readAloud(`${copy.audiences[audience].title}. ${copy.audiences[audience].description}`)}
        >
          <Volume2 aria-hidden="true" />
        </button>
      </section>

      <section className="community-guidance" aria-labelledby="community-guidance-heading">
        <h2 id="community-guidance-heading">{copy.guidanceTitle}</h2>
        <p>{copy.guidance}</p>
        <p>{copy.privacy}</p>
      </section>

      <section className="community-tools" aria-label={copy.search}>
        <label className="community-search">
          <Search aria-hidden="true" />
          <span className="sr-only">{copy.search}</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchPlaceholder}
            type="search"
          />
        </label>
        <label>
          <span>{copy.categoryTitle}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value as CommunityCategory | "all")}>
            <option value="all">{copy.allCategories}</option>
            {categoryIds.map((id) => <option key={id} value={id}>{copy.categories[id]}</option>)}
          </select>
        </label>
        <label>
          <span>{copy.mandalTitle}</span>
          <select value={mandal} onChange={(event) => setMandal(event.target.value)}>
            <option value="all">{copy.allMandals}</option>
            {mandalOptions.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
      </section>

      <div className="community-category-grid" aria-label={copy.categoryTitle}>
        {categoryIds.map((id) => (
          <button
            type="button"
            key={id}
            className={category === id ? "active" : ""}
            aria-pressed={category === id}
            onClick={() => setCategory(category === id ? "all" : id)}
          >
            {copy.categories[id]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="community-loading" aria-label={copy.search}>
          <span /><span /><span />
        </div>
      ) : records.length > 0 ? (
        <section className="community-results" aria-live="polite">
          {records.map((record) => (
            <article key={record.id}>
              <h2>{record.title}</h2>
              <dl>
                <div><dt>{copy.statusLabel}</dt><dd>{record.status}</dd></div>
                <div><dt>{copy.sourceLabel}</dt><dd>{record.source ?? copy.notVerified}</dd></div>
                <div><dt>{copy.updatedLabel}</dt><dd>{record.lastUpdated ?? copy.notVerified}</dd></div>
                <div><dt>{copy.officialLink}</dt><dd>{record.officialLink ?? copy.notVerified}</dd></div>
                <div><dt>{copy.documents}</dt><dd>{copy.notVerified}</dd></div>
              </dl>
            </article>
          ))}
        </section>
      ) : (
        <section className="community-unavailable" role="status">
          <p>{copy.unavailable}</p>
          <div>
            <Link to="/schemes">{copy.categories.schemes}<ArrowRight aria-hidden="true" /></Link>
            <Link to="/education">{copy.categories.scholarships}<ArrowRight aria-hidden="true" /></Link>
            <Link to="/skills-employment">{copy.categories.skills}<ArrowRight aria-hidden="true" /></Link>
            <Link to="/district-finder">{copy.mandalTitle}<ArrowRight aria-hidden="true" /></Link>
          </div>
        </section>
      )}
      <p className="community-voice-status" role="status" aria-live="polite">{voiceMessage}</p>
    </main>
  );
}
