import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, RefreshCw, Search } from "lucide-react";
import { centreService, type CentreRecord } from "../services/centreService";
import { tribalSupportCopy, type TribalLanguage } from "../i18n/tribalSupport";
import { digitalHelpCentresText } from "../i18n/digitalHelpCentres";

const districtName = "Alluri Sitharama Raju";
const localeByLanguage: Record<TribalLanguage, string> = {
  te: "te-IN",
  en: "en-IN",
  hi: "hi-IN",
};

function isMappable(centre: CentreRecord) {
  const coordinates = centre.coordinates;
  return Boolean(
    coordinates?.status === "Verified" &&
    Number.isFinite(coordinates.latitude) &&
    Number.isFinite(coordinates.longitude) &&
    coordinates.latitude >= -90 &&
    coordinates.latitude <= 90 &&
    coordinates.longitude >= -180 &&
    coordinates.longitude <= 180,
  );
}

export default function TribalSupportPage({ language }: { language: TribalLanguage }) {
  const copy = tribalSupportCopy[language];
  const centreText = digitalHelpCentresText[language];
  const [centres, setCentres] = useState<CentreRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const loadCentres = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const records = await centreService.getVerifiedCentres({ district: districtName });
      setCentres(records);
      setLastChecked(new Date());
    } catch {
      setLoadError(centreText.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [centreText.loadFailed]);

  useEffect(() => {
    void loadCentres();
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadCentres();
    }, 60_000);
    return () => window.clearInterval(intervalId);
  }, [loadCentres]);

  const filteredCentres = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return centres;
    return centres.filter((centre) =>
      [centre.name, centre.address, centre.mandal, centre.category, centre.contact]
        .some((value) => value?.toLocaleLowerCase().includes(query)),
    );
  }, [centres, search]);

  const formattedDate = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? centreText.notVerified
      : new Intl.DateTimeFormat(localeByLanguage[language], { dateStyle: "medium" }).format(date);
  };

  return (
    <main className="tribal-page" id="main-content">
      <section className="tribal-heading" aria-labelledby="tribal-page-title">
        <p className="section-kicker">{copy.independentNotice}</p>
        <h1 id="tribal-page-title">{copy.title}</h1>
        <p>{copy.subtitle}</p>
        <p className="tribal-safety-notice">{copy.safetyNotice}</p>
      </section>

      <section className="tribal-local-section" aria-labelledby="tribal-local-title">
        <div className="tribal-local-heading">
          <div>
            <h2 id="tribal-local-title">{copy.directoryTitle}</h2>
            <p>{copy.directoryHint}</p>
          </div>
          <button className="tribal-live-refresh" type="button" onClick={() => void loadCentres()} disabled={loading}>
            <RefreshCw aria-hidden="true" />
            {loading ? centreText.loading : centreText.refresh}
          </button>
        </div>
        <label className="tribal-live-search">
          <Search aria-hidden="true" />
          <input type="search" aria-label={centreText.search} value={search} onChange={(event) => setSearch(event.target.value)} placeholder={centreText.search} />
        </label>
        <p className="tribal-live-status" role="status" aria-live="polite">
          {loading
            ? centreText.loading
            : lastChecked
              ? `${copy.lastChecked}: ${new Intl.DateTimeFormat(localeByLanguage[language], { dateStyle: "medium", timeStyle: "short" }).format(lastChecked)}`
              : ""}
        </p>
        {loadError ? (
          <p className="tribal-state-message" role="alert">{loadError}</p>
        ) : loading ? (
          <p className="tribal-state-message">{centreText.loading}</p>
        ) : filteredCentres.length === 0 ? (
          <p className="tribal-state-message">
            {search.trim() ? centreText.noMatches : copy.noVerifiedCentres}
          </p>
        ) : (
          <div className="tribal-info-grid">
            {filteredCentres.map((centre) => (
              <article key={centre.id}>
                <h3>{centre.name}</h3>
                {centre.category && <p className="tribal-record-category">{centre.category}</p>}
                <dl>
                  {centre.mandal && <div><dt>{copy.mandal}</dt><dd>{centre.mandal}</dd></div>}
                  <div><dt>{centreText.address}</dt><dd>{centre.address || centreText.notVerified}</dd></div>
                  <div><dt>{centreText.contact}</dt><dd>{centre.contact || centreText.notVerified}</dd></div>
                  <div><dt>{centreText.hours}</dt><dd>{centre.hours || centreText.notVerified}</dd></div>
                  <div><dt>{centreText.verifiedOn}</dt><dd>{formattedDate(centre.verifiedAt ?? "")}</dd></div>
                  <div>
                    <dt>{centreText.source}</dt>
                    <dd><a href={centre.sourceLink} target="_blank" rel="noopener noreferrer">{centreText.source}<ExternalLink aria-hidden="true" /></a></dd>
                  </div>
                </dl>
                {isMappable(centre) ? (
                  <a
                    className="tribal-centre-link"
                    href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=;${centre.coordinates!.latitude}%2C${centre.coordinates!.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {centreText.directions}<ExternalLink aria-hidden="true" />
                  </a>
                ) : <p className="tribal-record-note">{centreText.noCoordinates}</p>}
              </article>
            ))}
          </div>
        )}
        <Link className="tribal-centre-link" to="/digital-help-centres">{copy.centreFinderLink}</Link>
      </section>
    </main>
  );
}
