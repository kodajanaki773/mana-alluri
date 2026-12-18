import { useEffect, useMemo, useState } from "react";
import { ExternalLink, HeartPulse, MapPin, Search, Siren } from "lucide-react";
import { healthCopy, type HealthCategoryId, type HealthLanguage } from "../i18n/health";
import { healthService, type HealthFacilityRecord } from "../services/healthService";
import { getAlluriMandalOptions } from "../data/mandalOptions";
import { usePortalDataRevision } from "../services/liveUpdates";

const categoryIds: HealthCategoryId[] = [
  "hospital", "phc", "chc", "govHospital", "doctor", "camp", "scheme",
  "ambulance", "maternal", "child", "prevention",
];

export default function HealthPage({ language }: { language: HealthLanguage }) {
  const dataRevision = usePortalDataRevision();
  const copy = healthCopy[language];
  const [category, setCategory] = useState<HealthCategoryId | "all">("all");
  const [mandal, setMandal] = useState<string | "all">("all");
  const [search, setSearch] = useState("");
  const [facilities, setFacilities] = useState<HealthFacilityRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    healthService.search({ search, category, mandal })
      .then((items) => { if (active) setFacilities(items); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, category, mandal, dataRevision]);
  const mandalOptions = useMemo(
    () => getAlluriMandalOptions(facilities.map((facility) => facility.mandal)),
    [facilities],
  );

  return (
    <main className="health-page" id="main-content">
      <header className="health-heading">
        <p className="section-kicker">{copy.independentNotice}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <div className="health-medical-notice" role="note">
        <HeartPulse aria-hidden="true" />
        <p>{copy.medicalNotice}</p>
      </div>

      <section className="health-category-grid" aria-label={copy.categoryTitle}>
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
      </section>

      <section className="health-tools" aria-label={copy.search}>
        <label className="health-search">
          <Search aria-hidden="true" />
          <span className="sr-only">{copy.search}</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder={copy.searchPlaceholder} />
        </label>
        <label>
          <span>{copy.categoryTitle}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value as HealthCategoryId | "all")}>
            <option value="all">{copy.categoryTitle}</option>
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
      </section>

      {category !== "all" && (
        <section className="health-selected-guidance" aria-live="polite">
          <h2>{copy.categories[category]}</h2>
          <p>{copy.medicalNotice}</p>
        </section>
      )}

      <section className="health-awareness-grid" aria-label={copy.awareness}>
        {(["maternal", "child", "prevention"] as HealthCategoryId[]).map((id) => (
          <article key={id}>
            <HeartPulse aria-hidden="true" />
            <h2>{copy.categories[id]}</h2>
            <p>{copy.medicalNotice}</p>
            <span className="health-verified-label">{copy.verifiedOnly}</span>
          </article>
        ))}
      </section>

      {loading ? (
        <div className="health-loading" aria-label={copy.search}><span /><span /><span /></div>
      ) : facilities.length > 0 ? (
        <section className="health-results" aria-label={copy.viewFacilities}>
          {facilities.map((facility) => (
            <article key={facility.id}>
              <div className="health-status"><span>{copy.verified}</span></div>
              <h2>{facility.name}</h2>
              <dl>
                <div><dt>{copy.address}</dt><dd>{facility.address ?? copy.notVerified}</dd></div>
                <div><dt>{copy.contact}</dt><dd>{facility.contact ?? copy.notVerified}</dd></div>
                <div><dt>{copy.source}</dt><dd>{facility.source ?? copy.notVerified}</dd></div>
                <div><dt>{copy.lastVerified}</dt><dd>{facility.lastVerified ?? copy.notVerified}</dd></div>
                <div><dt>{copy.officialLink}</dt><dd>{facility.officialLink ? <a href={facility.officialLink} target="_blank" rel="noreferrer">{copy.officialLink}<ExternalLink aria-hidden="true" /></a> : copy.notVerified}</dd></div>
              </dl>
              {facility.latitude !== undefined && facility.longitude !== undefined && (
                <a className="health-directions" href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=;${facility.latitude}%2C${facility.longitude}`} target="_blank" rel="noreferrer">
                  <MapPin aria-hidden="true" /> {copy.directions}
                </a>
              )}
            </article>
          ))}
        </section>
      ) : (
        <section className="health-unavailable" role="status">
          <p>{copy.unavailable}</p>
          <p>{copy.verifiedOnly}. {copy.mapNotice}</p>
          <p>{copy.doctorNotice}</p>
          <p>{copy.ambulanceNotice}</p>
        </section>
      )}

      <section className="health-emergency" aria-labelledby="health-emergency-heading">
        <Siren aria-hidden="true" />
        <div>
          <h2 id="health-emergency-heading">{copy.emergencyTitle}</h2>
          <p>{copy.emergencyNotice}</p>
        </div>
      </section>
    </main>
  );
}
