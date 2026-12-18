import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { MapContainer, Marker, Popup, TileLayer, CircleMarker, useMap } from "react-leaflet";
import L from "leaflet";
import { ArrowLeft, Crosshair, ExternalLink, Phone, RefreshCw, Search, X } from "lucide-react";
import {
  centreService,
  type CentreCategory,
  type CentreFilters,
  type CentreRecord,
} from "../services/centreService";
import { villageService, type VillageRecord } from "../services/villageService";
import { searchVillageLocation } from "../services/villageLocationService";
import { digitalHelpCentresText, type DigitalHelpLanguage } from "../i18n/digitalHelpCentres";
import { usePortalDataRevision } from "../services/liveUpdates";

type Position = { latitude: number; longitude: number };
type LocationStatus = "idle" | "loading" | "ready" | "denied" | "unavailable" | "timeout";

const categories: CentreCategory[] = [
  "Secretariat", "CSC", "Bank", "Post Office", "Hospital", "School",
  "Agriculture", "Assistance", "MeeSeva", "Other",
];

const categoryLabels: Record<DigitalHelpLanguage, Record<CentreCategory, string>> = {
  te: {
    Secretariat: "గ్రామ సచివాలయం",
    CSC: "CSC కేంద్రం",
    Bank: "బ్యాంకు",
    "Post Office": "పోస్టాఫీసు",
    Hospital: "ఆసుపత్రి",
    School: "పాఠశాల",
    Agriculture: "వ్యవసాయ సేవా కేంద్రం",
    Assistance: "సహాయక కేంద్రం",
    MeeSeva: "మీ సేవా కేంద్రం",
    Other: "ఇతర సేవా కేంద్రం",
  },
  en: {
    Secretariat: "Village Secretariat",
    CSC: "CSC Center",
    Bank: "Bank",
    "Post Office": "Post Office",
    Hospital: "Hospital",
    School: "School",
    Agriculture: "Agriculture Service Center",
    Assistance: "Assistance Center",
    MeeSeva: "MeeSeva Center",
    Other: "Other Service Center",
  },
  hi: {
    Secretariat: "ग्राम सचिवालय",
    CSC: "CSC केंद्र",
    Bank: "बैंक",
    "Post Office": "डाकघर",
    Hospital: "अस्पताल",
    School: "स्कूल",
    Agriculture: "कृषि सेवा केंद्र",
    Assistance: "सहायता केंद्र",
    MeeSeva: "मीसेवा केंद्र",
    Other: "अन्य सेवा केंद्र",
  },
};

function isMappable(centre: CentreRecord): boolean {
  const coordinates = centre.coordinates;
  return Boolean(
    coordinates?.status === "Verified"
    && coordinates.verifiedAt
    && Number.isFinite(coordinates.latitude)
    && Number.isFinite(coordinates.longitude)
    && coordinates.latitude >= -90
    && coordinates.latitude <= 90
    && coordinates.longitude >= -180
    && coordinates.longitude <= 180,
  );
}

function callHref(contact?: string): string | null {
  if (!contact) return null;
  const phone = contact.trim().replace(/[\s().-]/g, "");
  return /^\+?\d{7,15}$/.test(phone) ? `tel:${phone}` : null;
}

function directionsHref(centre: CentreRecord, origin?: Position | null): string {
  const coordinates = centre.coordinates!;
  const route = origin
    ? `${origin.latitude},${origin.longitude};${coordinates.latitude},${coordinates.longitude}`
    : `;${coordinates.latitude},${coordinates.longitude}`;
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(route)}`;
}

function dateLabel(value: string | undefined, language: DigitalHelpLanguage): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleString(language);
}

function MapViewport({ centres, position }: { centres: CentreRecord[]; position: Position | null }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView([position.latitude, position.longitude], 12);
      return;
    }
    const mappable = centres.filter(isMappable);
    if (mappable.length) {
      const bounds = L.latLngBounds(mappable.map((centre) => [
        centre.coordinates!.latitude,
        centre.coordinates!.longitude,
      ]));
      map.fitBounds(bounds, { padding: [28, 28], maxZoom: 12 });
    } else {
      map.setView([18.07776, 82.66037], 10);
    }
  }, [centres, map, position]);
  return null;
}

const markerIcon = L.divIcon({
  className: "centre-map-marker",
  html: "<span></span>",
  iconSize: [26, 30],
  iconAnchor: [13, 30],
});

export default function DigitalHelpCentresPage({ language }: { language: DigitalHelpLanguage }) {
  const dataRevision = usePortalDataRevision();
  const text = digitalHelpCentresText[language];
  const [centres, setCentres] = useState<CentreRecord[]>([]);
  const [facets, setFacets] = useState({
    categories: [] as string[],
    mandals: [] as string[],
    villages: [] as string[],
  });
  const [directoryVillages, setDirectoryVillages] = useState<VillageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [facetError, setFacetError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CentreCategory | "">("");
  const [mandal, setMandal] = useState("");
  const [village, setVillage] = useState("");
  const [position, setPosition] = useState<Position | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [total, setTotal] = useState(0);
  const [lastFetched, setLastFetched] = useState<string | null>(null);
  const [refreshRevision, setRefreshRevision] = useState(0);
  const [selectedCentreId, setSelectedCentreId] = useState("");
  const [centreDetails, setCentreDetails] = useState<CentreRecord | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const loadError = listError || facetError;

  const filters = useMemo<CentreFilters>(() => ({
    search,
    category,
    mandal,
    village: "",
    page,
    limit: 20,
  }), [category, mandal, page, search]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [searchText]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const listRequest = position
      ? centreService.nearby(position, filters)
      : centreService.list(filters);
    setListError("");
    listRequest
      .then((result) => {
        if (!active) return;
        setCentres(result.centres);
        setPageCount(Math.max(1, result.pages));
        setTotal(result.total);
        setLastFetched(new Date().toISOString());
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setCentres([]);
        setPageCount(1);
        setTotal(0);
        setListError(centreService.errorMessage(cause, text.loadFailed));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [dataRevision, filters, position, refreshRevision, text.loadFailed]);

  useEffect(() => {
    let active = true;
    setFacetError("");
    centreService.facets({ mandal })
      .then((nextFacets) => {
        if (active) setFacets(nextFacets);
      })
      .catch((cause: unknown) => {
        if (active) setFacetError(centreService.errorMessage(cause, text.loadFailed));
      });
    return () => { active = false; };
  }, [dataRevision, mandal, refreshRevision, text.loadFailed]);

  useEffect(() => {
    const controller = new AbortController();
    villageService.searchVillages("", controller.signal, true)
      .then((records) => setDirectoryVillages(records))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          console.error("Could not load village directory options", cause);
        }
      });
    return () => controller.abort();
  }, [dataRevision]);

  useEffect(() => {
    const interval = window.setInterval(() => setRefreshRevision((value) => value + 1), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!mandal && !village) return;
    const controller = new AbortController();
    const record = directoryVillages.find((item) => item.name === village)
      ?? (mandal ? directoryVillages.find((item) => item.mandal === mandal) : undefined);
    const placeName = record
      ? `${record.name}, ${record.mandal}, Alluri Sitharama Raju, Andhra Pradesh, India`
      : `${village || mandal}, Alluri Sitharama Raju, Andhra Pradesh, India`;
    void searchVillageLocation(placeName, controller.signal)
      .then((candidates) => {
        if (!controller.signal.aborted && candidates[0]) {
          setPosition({ latitude: candidates[0].latitude, longitude: candidates[0].longitude });
          setLocationStatus("ready");
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          console.warn("Could not center map on the selected village", cause);
        }
      });
    return () => controller.abort();
  }, [directoryVillages, mandal, village]);

  useEffect(() => {
    if (!selectedCentreId) {
      setCentreDetails(null);
      setDetailsError("");
      return;
    }
    let active = true;
    setDetailsLoading(true);
    setDetailsError("");
    centreService.getById(selectedCentreId)
      .then((record) => {
        if (active) setCentreDetails(record);
      })
      .catch((cause: unknown) => {
        if (active) {
          setCentreDetails(null);
          setDetailsError(centreService.errorMessage(cause, text.detailsFailed));
        }
      })
      .finally(() => {
        if (active) setDetailsLoading(false);
      });
    return () => { active = false; };
  }, [dataRevision, selectedCentreId, text.detailsFailed]);

  const firstMappableCentre = centres.find(isMappable);
  const availableVillages = useMemo(() => {
    const names = new Set<string>(facets.villages);
    for (const record of directoryVillages) {
      if (record.mandal === mandal || !mandal) {
        if (record.name.trim()) names.add(record.name.trim());
      }
    }
    return [...names].sort((left, right) => left.localeCompare(right));
  }, [directoryVillages, facets.villages, mandal]);
  const categoryOptions = useMemo(() => {
    const available = facets.categories.filter((item): item is CentreCategory =>
      categories.includes(item as CentreCategory),
    );
    return [...available, ...categories.filter((item) => !available.includes(item))];
  }, [facets.categories]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchText.trim());
    setPage(1);
  }

  function clearSearch() {
    setSearchText("");
    setSearch("");
    setPage(1);
  }

  function refresh() {
    setRefreshRevision((value) => value + 1);
  }

  const useLocation = useCallback(() => {
    setLocationStatus("loading");
    setPosition(null);
    if (!("geolocation" in navigator)) {
      setLocationStatus("unavailable");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (result) => {
        const nextPosition = {
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
        };
        if (!Number.isFinite(nextPosition.latitude) || !Number.isFinite(nextPosition.longitude)) {
          setLocationStatus("unavailable");
          return;
        }
        setPosition(nextPosition);
        setLocationStatus("ready");
        setPage(1);
      },
      (error) => {
        setPosition(null);
        if (error.code === error.PERMISSION_DENIED) setLocationStatus("denied");
        else if (error.code === error.TIMEOUT) setLocationStatus("timeout");
        else setLocationStatus("unavailable");
      },
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 300_000 },
    );
  }, []);

  const locationMessage = locationStatus === "loading"
    ? text.locationLoading
    : locationStatus === "ready"
      ? text.locationReady
      : locationStatus === "denied"
        ? text.locationDenied
        : locationStatus === "timeout"
          ? text.locationTimeout
          : locationStatus === "unavailable"
            ? text.locationUnavailable
            : "";

  const detailCategory = centreDetails?.category
    ? categoryLabels[language][centreDetails.category]
    : null;
  const detailPhone = callHref(centreDetails?.contact);
  const selectedMapPosition: Position | null = position;
  const fallbackMapCenter: [number, number] = selectedMapPosition
    ? [selectedMapPosition.latitude, selectedMapPosition.longitude]
    : [18.07776, 82.66037];

  return (
    <main className="digital-centres-page" id="main-content">
      <header className="digital-centres-heading">
        <p className="section-kicker">{text.verifiedOnly}</p>
        <h1>{text.title}</h1>
        <p>{text.subtitle}</p>
      </header>

      <section className="digital-centres-tools" aria-label={text.search}>
        <form className="digital-centres-search-form" onSubmit={submitSearch} role="search">
          <label className="digital-centres-search">
            <Search aria-hidden="true" />
            <input
              aria-label={text.search}
              autoComplete="off"
              list="digital-centre-suggestions"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              type="search"
              placeholder={text.search}
            />
            <datalist id="digital-centre-suggestions">
              {centres.map((centre) => (
                <option key={centre.id} value={centre.name} label={[centre.village, centre.mandal, centre.district].filter(Boolean).join(" · ")} />
              ))}
              {availableVillages.map((name) => (
                <option key={`village:${name}`} value={name} label="User-supplied village directory" />
              ))}
            </datalist>
          </label>
          <div className="digital-centres-search-actions">
            {searchText && (
              <button type="button" onClick={clearSearch} aria-label={text.clearSearch}>
                <X aria-hidden="true" />
              </button>
            )}
            <button type="submit"><Search aria-hidden="true" />{text.searchButton}</button>
          </div>
        </form>

        <label>
          <span>{text.category}</span>
          <select value={category} onChange={(event) => {
            setCategory(event.target.value as CentreCategory | "");
            setPage(1);
          }}>
            <option value="">{text.allCategories}</option>
            {categoryOptions.map((item) => <option key={item} value={item}>{categoryLabels[language][item]}</option>)}
          </select>
        </label>
        <label>
          <span>{text.mandal}</span>
          <select value={mandal} onChange={(event) => {
            setMandal(event.target.value);
            setVillage("");
            setPage(1);
          }}>
            <option value="">{text.allMandals}</option>
            {facets.mandals.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <label>
          <span>{text.village}</span>
          <select value={village} onChange={(event) => {
        const selectedVillage = event.target.value;
        setVillage(selectedVillage);
        const directoryRecord = directoryVillages.find((record) => record.name === selectedVillage);
        if (directoryRecord?.mandal) {
          setMandal(directoryRecord.mandal);
        }
            setPage(1);
          }}>
            <option value="">{text.allVillages}</option>
            {availableVillages.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <button type="button" onClick={useLocation} disabled={locationStatus === "loading"}>
          <Crosshair aria-hidden="true" /> {text.useLocation}
        </button>
        <button type="button" onClick={refresh} disabled={loading}>
          <RefreshCw aria-hidden="true" /> {text.refresh}
        </button>
      </section>

      <p className="digital-centres-status" role="status" aria-live="polite">
        {locationMessage}
        {lastFetched && (
          <span>{locationMessage ? " · " : ""}{text.lastUpdated}: {dateLabel(lastFetched, language)}</span>
        )}
        {!loading && !loadError && total > 0 && <span> · {total}</span>}
      </p>
      {directoryVillages.length > 0 && <p className="digital-centres-directory-note">{text.directoryNote} {directoryVillages.length}</p>}
      {loadError && <p className="digital-centres-empty" role="alert">{loadError}</p>}

      {loading ? (
        <div className="digital-centres-loading" role="status" aria-label={text.loading}>
          <span /><span />
        </div>
      ) : selectedCentreId ? (
        <section className="digital-centres-details" aria-labelledby="digital-centre-details-title">
          <button type="button" className="digital-centres-back" onClick={() => setSelectedCentreId("")}>
            <ArrowLeft aria-hidden="true" /> {text.backToResults}
          </button>
          {detailsLoading ? (
            <p role="status">{text.detailsLoading}</p>
          ) : detailsError ? (
            <p role="alert" className="digital-centres-empty">{detailsError}</p>
          ) : centreDetails ? (
            <article>
              <div className="digital-centres-detail-heading">
                <div>
                  <h2 id="digital-centre-details-title">{centreDetails.name}</h2>
                  {detailCategory && <span className="digital-centre-category">{detailCategory}</span>}
                </div>
                <div className="digital-centre-detail-actions">
                  {detailPhone && <a className="digital-centre-action" href={detailPhone}><Phone aria-hidden="true" />{text.call}</a>}
                  {isMappable(centreDetails) && (
                    <a className="digital-centre-action" href={directionsHref(centreDetails, position)} target="_blank" rel="noreferrer">
                      {text.directions}<ExternalLink aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
              <dl>
                <div><dt>{text.villageLabel}</dt><dd>{centreDetails.village || text.notVerified}</dd></div>
                <div><dt>{text.mandalLabel}</dt><dd>{centreDetails.mandal || text.notVerified}</dd></div>
                <div><dt>{text.district}</dt><dd>{centreDetails.district || text.notVerified}</dd></div>
                <div><dt>{text.address}</dt><dd>{centreDetails.address || text.notVerified}</dd></div>
                <div><dt>{text.pinCode}</dt><dd>{centreDetails.pinCode || text.notVerified}</dd></div>
                <div><dt>{text.contact}</dt><dd>{centreDetails.contact || text.notVerified}</dd></div>
                <div><dt>{text.hours}</dt><dd>{centreDetails.hours || text.notVerified}</dd></div>
                <div><dt>{text.services}</dt><dd>{centreDetails.services?.length ? centreDetails.services.join(", ") : text.notVerified}</dd></div>
                <div><dt>{text.verifiedOn}</dt><dd>{dateLabel(centreDetails.verifiedAt, language) || text.notVerified}</dd></div>
                {isMappable(centreDetails) && (
                  <div>
                    <dt>{text.coordinates}</dt>
                    <dd>{centreDetails.coordinates!.latitude}, {centreDetails.coordinates!.longitude}</dd>
                  </div>
                )}
                <div>
                  <dt>{text.source}</dt>
                  <dd>
                    {centreDetails.sourceLink
                      ? <a href={centreDetails.sourceLink} target="_blank" rel="noreferrer">{text.source}<ExternalLink aria-hidden="true" /></a>
                      : text.notVerified}
                  </dd>
                </div>
              </dl>
              {!isMappable(centreDetails) && <p className="digital-centre-no-coordinates">{text.noCoordinates}</p>}
            </article>
          ) : null}
        </section>
      ) : (
        <div className="digital-centres-layout">
          <section className="digital-centres-map" aria-label={text.title}>
            {firstMappableCentre || position ? (
              <MapContainer
                key={position ? `${position.latitude},${position.longitude}` : firstMappableCentre?.id}
                center={position
                  ? [position.latitude, position.longitude]
                  : [firstMappableCentre!.coordinates!.latitude, firstMappableCentre!.coordinates!.longitude]}
                zoom={position ? 12 : 10}
                scrollWheelZoom={false}
              >
                <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <MapViewport centres={centres} position={position} />
                {position && <CircleMarker center={[position.latitude, position.longitude]} radius={8} pathOptions={{ color: "#fff", fillColor: "#1769aa", fillOpacity: 1, weight: 3 }} />}
                {centres.filter(isMappable).map((centre) => (
                  <Marker key={centre.id} position={[centre.coordinates!.latitude, centre.coordinates!.longitude]} icon={markerIcon}>
                    <Popup>
                      <strong>{centre.name}</strong>
                      {centre.address && <span>{centre.address}</span>}
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            ) : (
              <MapContainer
                center={fallbackMapCenter}
                zoom={position ? 12 : 10}
                scrollWheelZoom={false}
              >
                <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {selectedMapPosition && <CircleMarker center={[selectedMapPosition.latitude, selectedMapPosition.longitude]} radius={8} pathOptions={{ color: "#fff", fillColor: "#1769aa", fillOpacity: 1, weight: 3 }} />}
                <MapViewport centres={centres} position={selectedMapPosition} />
              </MapContainer>
            )}
          </section>

          <section className="digital-centres-results" aria-label={text.title}>
            {centres.length === 0 ? (
              <p className="digital-centres-empty" role="status">
                {search || category || mandal || village ? text.noMatches : text.unavailable}
              </p>
            ) : centres.map((centre) => (
              <article key={centre.id} className="digital-centre-card">
                <button
                  type="button"
                  className="digital-centre-card-open"
                  onClick={() => setSelectedCentreId(centre.id)}
                  aria-label={`${text.viewDetails}: ${centre.name}`}
                >
                  <span className="digital-centre-card-name">{centre.name}</span>
                  {centre.category && <span className="digital-centre-category">{categoryLabels[language][centre.category]}</span>}
                  <span className="digital-centre-card-location">
                    {[centre.village, centre.mandal, centre.district].filter(Boolean).join(" · ") || centre.address || text.notVerified}
                  </span>
                </button>
                <dl>
                  {centre.address && <div><dt>{text.address}</dt><dd>{centre.address}</dd></div>}
                  {centre.pinCode && <div><dt>{text.pinCode}</dt><dd>{centre.pinCode}</dd></div>}
                  {centre.contact && <div><dt>{text.contact}</dt><dd>{centre.contact}</dd></div>}
                  {centre.hours && <div><dt>{text.hours}</dt><dd>{centre.hours}</dd></div>}
                  {position && typeof centre.distanceKm === "number" && (
                    <div><dt>{text.distance}</dt><dd>{centre.distanceKm.toFixed(1)} km</dd></div>
                  )}
                </dl>
                <div className="digital-centre-card-actions">
                  <button type="button" onClick={() => setSelectedCentreId(centre.id)}>{text.viewDetails}</button>
                  {callHref(centre.contact) && <a href={callHref(centre.contact)!}><Phone aria-hidden="true" />{text.call}</a>}
                  {isMappable(centre) ? (
                    <a href={directionsHref(centre, position)} target="_blank" rel="noreferrer">
                      {text.directions}<ExternalLink aria-hidden="true" />
                    </a>
                  ) : <span className="digital-centre-no-coordinates">{text.noCoordinates}</span>}
                </div>
              </article>
            ))}
            {pageCount > 1 && (
              <nav className="digital-centres-pagination" aria-label={text.page}>
                <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>{text.previous}</button>
                <span>{text.page} {page} / {pageCount}</span>
                <button type="button" disabled={page >= pageCount || loading} onClick={() => setPage((value) => value + 1)}>{text.next}</button>
              </nav>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
