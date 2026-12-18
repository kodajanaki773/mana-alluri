import { useEffect, useMemo, useState } from "react";
import { CloudSun, ExternalLink, RefreshCw, Search, Sprout, Wheat } from "lucide-react";
import { agricultureCopy, type AgricultureLanguage } from "../i18n/agriculture";
import { agricultureService, type AgricultureCategory, type AgricultureRecord } from "../services/agricultureService";
import { getAlluriMandalOptions } from "../data/mandalOptions";
import { usePortalDataRevision } from "../services/liveUpdates";

const categories: AgricultureCategory[] = [
  "schemes", "advisory", "irrigation", "soil", "inputs", "training",
  "centres", "insurance", "subsidies", "organic", "livestock",
];

export default function AgriculturePage({ language }: { language: AgricultureLanguage }) {
  const dataRevision = usePortalDataRevision();
  const copy = agricultureCopy[language];
  const [search, setSearch] = useState("");
  const [crop, setCrop] = useState("");
  const [mandal, setMandal] = useState<string | "all">("all");
  const [category, setCategory] = useState<AgricultureCategory | "all">("all");
  const [records, setRecords] = useState<AgricultureRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    agricultureService.search({ search, crop, mandal, category })
      .then((items) => { if (active) setRecords(items); })
      .catch((error: unknown) => {
        console.error("Could not load verified agriculture records", error);
        if (active) {
          setRecords([]);
          setLoadError(true);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, crop, mandal, category, refreshCount, dataRevision]);

  const refresh = () => setRefreshCount((value) => value + 1);
  const mandalOptions = useMemo(
    () => getAlluriMandalOptions(records.map((record) => record.mandal)),
    [records],
  );

  return (
    <main className="agriculture-page" id="main-content">
      <header className="agriculture-heading">
        <p className="section-kicker"><Sprout aria-hidden="true" /> {copy.independentNotice}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <div className="agriculture-safety" role="note">
        <Wheat aria-hidden="true" />
        <p>{copy.safetyNotice}</p>
      </div>

      <section className="agriculture-tools" aria-label={copy.search}>
        <label className="agriculture-search">
          <Search aria-hidden="true" />
          <span className="sr-only">{copy.search}</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder={copy.searchPlaceholder} />
        </label>
        <label>
          <span>{copy.crop}</span>
          <input value={crop} onChange={(event) => setCrop(event.target.value)} type="search" placeholder={copy.cropPlaceholder} />
        </label>
        <label>
          <span>{copy.mandal}</span>
          <select value={mandal} onChange={(event) => setMandal(event.target.value)}>
            <option value="all">{copy.allMandals}</option>
            {mandalOptions.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <label>
          <span>{copy.category}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value as AgricultureCategory | "all")}>
            <option value="all">{copy.allCategories}</option>
            {categories.map((id) => <option key={id} value={id}>{copy.categories[id]}</option>)}
          </select>
        </label>
        <button className="agriculture-refresh" type="button" onClick={refresh}>
          <RefreshCw aria-hidden="true" /> {copy.refresh}
        </button>
      </section>

      <div className="agriculture-category-grid" aria-label={copy.category}>
        {categories.map((id) => (
          <button type="button" key={id} className={category === id ? "active" : ""} aria-pressed={category === id}
            onClick={() => setCategory(category === id ? "all" : id)}>
            {copy.categories[id]}
          </button>
        ))}
      </div>

      <section className="agriculture-info-grid" aria-label={copy.farmerHelp}>
        {(["farmerHelp", "cropCalendar", "weather", "market"] as const).map((id) => (
          <article key={id}>
            {id === "weather" ? <CloudSun aria-hidden="true" /> : <Sprout aria-hidden="true" />}
            <h2>{copy.services[id].title}</h2>
            <p>{copy.services[id].description}</p>
            {id === "market" && (
              <dl>
                <div><dt>{copy.marketPrices}</dt><dd>{copy.marketPriceNotice}</dd></div>
                <div><dt>{copy.lastVerified}</dt><dd>{copy.notVerified}</dd></div>
              </dl>
            )}
          </article>
        ))}
      </section>

      {loading ? (
        <div className="agriculture-loading" aria-label={copy.refresh}>
          <span /><span /><span />
        </div>
      ) : records.length > 0 ? (
        <section className="agriculture-records" aria-label={copy.announcements}>
          {records.map((record) => (
            <article key={record.id}>
              <div className="agriculture-record-status">
                <span className={record.status === "Verified" ? "verified" : "unverified"}>{record.status}</span>
              </div>
              <h2>{record.title}</h2>
              <dl>
                <div><dt>{copy.category}</dt><dd>{copy.categories[record.category]}</dd></div>
                {record.crop && <div><dt>{copy.crop}</dt><dd>{record.crop}</dd></div>}
                {record.mandal && <div><dt>{copy.mandal}</dt><dd>{record.mandal}</dd></div>}
                <div><dt>{copy.source}</dt><dd>{record.source ?? copy.notVerified}</dd></div>
                <div><dt>{copy.lastVerified}</dt><dd>{record.lastVerified ?? copy.notVerified}</dd></div>
                <div><dt>{copy.officialLink}</dt><dd>
                  {record.officialLink ? <a href={record.officialLink} target="_blank" rel="noreferrer">{copy.officialLink}<ExternalLink aria-hidden="true" /></a> : copy.notVerified}
                </dd></div>
              </dl>
            </article>
          ))}
        </section>
      ) : (
        <section className="agriculture-unavailable" role="status">
          <h2>{copy.announcements}</h2>
          <p>{loadError ? copy.unavailable : copy.unavailable}</p>
          <p>{copy.noUnverifiedPrices}</p>
          <p>{copy.departmentNotice}</p>
          <p>{copy.weatherNotice}</p>
          <p>{copy.cropAdviceNotice}</p>
        </section>
      )}
    </main>
  );
}
