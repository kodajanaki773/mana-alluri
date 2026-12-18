import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Bus, ExternalLink, MapPin, RefreshCw, Search, ShieldCheck, TrainFront } from "lucide-react";
import { sportsTravelCopy, type SportsTravelCategoryId, type SportsTravelLanguage } from "../i18n/sportsTravel";
import { sportsTravelService, type SportsTravelRecord } from "../services/sportsTravelService";
import { getAlluriMandalOptions } from "../data/mandalOptions";
import { usePortalDataRevision } from "../services/liveUpdates";

const categoryIds: SportsTravelCategoryId[] = [
  "localSports", "schoolSports", "collegeSports", "tribalSports", "tournaments",
  "training", "facilities", "attractions", "waterfalls", "stay", "transport", "safety",
];

export default function SportsTravelPage({ language }: { language: SportsTravelLanguage }) {
  const dataRevision = usePortalDataRevision();
  const copy = sportsTravelCopy[language];
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") === "transport" ? "transport" : "all";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<SportsTravelCategoryId | "all">(initialCategory);
  const [mandal, setMandal] = useState<string | "all">("all");
  const [records, setRecords] = useState<SportsTravelRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [lastChecked, setLastChecked] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory, searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    sportsTravelService.getVerifiedRecords()
      .then((items) => {
        if (!active) return;
        setRecords(items);
        setLastChecked(new Date().toISOString());
      })
      .catch((error: unknown) => {
        if (active) setLoadError(sportsTravelService.errorMessage(error, copy.loadError));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refreshCount, dataRevision, copy.loadError]);

  useEffect(() => {
    const timer = window.setInterval(() => setRefreshCount((value) => value + 1), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredRecords = useMemo(
    () => sportsTravelService.searchRecords(records, { search, category, mandal }),
    [records, search, category, mandal],
  );
  const mandalOptions = useMemo(
    () => getAlluriMandalOptions(records.map((record) => record.mandal)),
    [records],
  );
  const locale = language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
  const formattedLastChecked = lastChecked
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(lastChecked))
    : "";

  return (
    <main className="sports-travel-page" id="main-content">
      <header className="sports-travel-heading">
        <p className="section-kicker">{copy.independentNotice}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <div className="sports-travel-safety" role="note">
        <ShieldCheck aria-hidden="true" />
        <p>{copy.safetyNotice}</p>
      </div>
      <div className="sports-travel-safety" role="status" aria-live="polite">
        <RefreshCw aria-hidden="true" />
        <p>
          {copy.liveUpdates}
          {formattedLastChecked && <> <span>{copy.lastChecked}: <time dateTime={lastChecked}>{formattedLastChecked}</time></span></>}
        </p>
      </div>
      {loadError && records.length > 0 && <p className="sports-travel-unavailable" role="alert">{loadError}</p>}

      <section className="sports-travel-tools" aria-label={copy.search}>
        <label className="sports-travel-search">
          <Search aria-hidden="true" />
          <span className="sr-only">{copy.search}</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder={copy.searchPlaceholder} />
        </label>
        <label>
          <span>{copy.category}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value as SportsTravelCategoryId | "all")}>
            <option value="all">{copy.allCategories}</option>
            {categoryIds.map((id) => <option key={id} value={id}>{copy.categories[id]}</option>)}
          </select>
        </label>
        <label>
          <span>{copy.mandal}</span>
          <select value={mandal} onChange={(event) => setMandal(event.target.value)}>
            <option value="all">{copy.allMandals}</option>
            {mandalOptions.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => setRefreshCount((value) => value + 1)}>
          <RefreshCw aria-hidden="true" /> {copy.refresh}
        </button>
      </section>

      <div className="sports-travel-category-grid" aria-label={copy.category}>
        {categoryIds.map((id) => (
          <button type="button" key={id} className={category === id ? "active" : ""} aria-pressed={category === id}
            onClick={() => setCategory(category === id ? "all" : id)}>
            {copy.categories[id]}
          </button>
        ))}
      </div>

      {(category === "all" || category === "transport") && (
        <section className="sports-travel-official-links" aria-label={copy.transport}>
          <article>
            <Bus aria-hidden="true" />
            <h2>{copy.officialBus}</h2>
            <p>{copy.busScheduleNotice}</p>
            <a href="https://apsrtconline.in/" target="_blank" rel="noreferrer">
              {copy.officialLink}<ExternalLink aria-hidden="true" />
            </a>
          </article>
          <article>
            <TrainFront aria-hidden="true" />
            <h2>{copy.officialRailway}</h2>
            <p>{copy.railwayScheduleNotice}</p>
            <a href="https://enquiry.indianrail.gov.in/mntes/" target="_blank" rel="noreferrer">
              {copy.officialLink}<ExternalLink aria-hidden="true" />
            </a>
          </article>
        </section>
      )}

      {loading && records.length === 0 ? (
        <div className="sports-travel-loading" aria-label={copy.refresh}><span /><span /><span /></div>
      ) : loadError && records.length === 0 ? (
        <section className="sports-travel-unavailable" role="alert">
          <p>{copy.loadError}</p>
          <p>{loadError}</p>
        </section>
      ) : filteredRecords.length > 0 ? (
        <section className="sports-travel-results" aria-label={copy.category}>
          {filteredRecords.map((record) => (
            <article key={record.id}>
              <div className="sports-travel-status"><span>{copy.verified}</span></div>
              <h2>{record.name}</h2>
              {record.details && <p>{record.details}</p>}
              <dl>
                <div><dt>{copy.category}</dt><dd>{copy.categories[record.category]}</dd></div>
                <div><dt>{copy.mandal}</dt><dd>{record.mandal ?? copy.notVerified}</dd></div>
                {record.eventDate && <div><dt>{copy.eventDate}</dt><dd>{new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(record.eventDate))}</dd></div>}
                <div><dt>{copy.source}</dt><dd>
                  {record.sourceLink
                    ? <a href={record.sourceLink} target="_blank" rel="noreferrer">{record.source ?? copy.source}<ExternalLink aria-hidden="true" /></a>
                    : record.source ?? copy.notVerified}
                </dd></div>
                <div><dt>{copy.lastVerified}</dt><dd>{record.lastVerified ?? copy.notVerified}</dd></div>
                <div><dt>{copy.officialLink}</dt><dd>
                  {record.officialLink ? <a href={record.officialLink} target="_blank" rel="noreferrer">{copy.officialLink}<ExternalLink aria-hidden="true" /></a> : copy.notVerified}
                </dd></div>
              </dl>
              {record.latitude !== undefined && record.longitude !== undefined && (
                <a className="sports-travel-directions" href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=;${record.latitude}%2C${record.longitude}`} target="_blank" rel="noreferrer">
                  <MapPin aria-hidden="true" /> {copy.directions}
                </a>
              )}
            </article>
          ))}
        </section>
      ) : (
        <section className="sports-travel-unavailable" role="status">
          <p>{records.length > 0 || search.trim() || category !== "all" || mandal !== "all" ? copy.noResults : copy.unavailable}</p>
          {category === "stay" && <p>{copy.accommodationNotice}</p>}
        </section>
      )}
    </main>
  );
}
