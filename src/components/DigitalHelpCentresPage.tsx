import { useCallback, useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { Crosshair, ExternalLink, RefreshCw, Search } from "lucide-react";
import { centreService, type CentreRecord } from "../services/centreService";
import { digitalHelpCentresText } from "../i18n/digitalHelpCentres";
import { getAlluriMandalOptions } from "../data/mandalOptions";

type Position = { latitude: number; longitude: number };
type Category = "Secretariat" | "CSC" | "Bank" | "Post Office" | "Hospital" | "School" | "Agriculture" | "Assistance" | "Other";

const categoryLabels: Record<DigitalHelpLanguage, Record<Category, string>> = {
  te: { Secretariat:"సచివాలయం",CSC:"CSC",Bank:"బ్యాంకు","Post Office":"పోస్ట్ కార్యాలయం",Hospital:"ఆసుపత్రి",School:"పాఠశాల",Agriculture:"వ్యవసాయం",Assistance:"సహాయక కేంద్రం",Other:"ఇతరము" },
  en: { Secretariat:"Secretariat",CSC:"CSC",Bank:"Bank","Post Office":"Post Office",Hospital:"Hospital",School:"School",Agriculture:"Agriculture",Assistance:"Assistance",Other:"Other" },
  hi: { Secretariat:"सचिवालय",CSC:"CSC",Bank:"बैंक","Post Office":"डाकघर",Hospital:"अस्पताल",School:"स्कूल",Agriculture:"कृषि",Assistance:"सहायता केंद्र",Other:"अन्य" },
};

type DigitalHelpLanguage = "te" | "en" | "hi";

function isMappable(centre: CentreRecord) {
  return Boolean(
    centre.coordinates?.status === "Verified" &&
    centre.coordinates.verifiedAt.trim() &&
    Number.isFinite(centre.coordinates.latitude) &&
    Number.isFinite(centre.coordinates.longitude) &&
    centre.coordinates.latitude >= -90 &&
    centre.coordinates.latitude <= 90 &&
    centre.coordinates.longitude >= -180 &&
    centre.coordinates.longitude <= 180,
  );
}

function distanceKm(from: Position, to: Position) {
  const radians = (value: number) => value * Math.PI / 180;
  const latDelta = radians(to.latitude - from.latitude);
  const lonDelta = radians(to.longitude - from.longitude);
  const a = Math.sin(latDelta / 2) ** 2 +
    Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) *
    Math.sin(lonDelta / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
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
      map.setView([0, 0], 2);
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
  const text = digitalHelpCentresText[language];
  const [centres, setCentres] = useState<CentreRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [mandal, setMandal] = useState("");
  const [position, setPosition] = useState<Position | null>(null);
  const [locationStatus, setLocationStatus] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const result = await centreService.getVerifiedCentres();
      setConfigured(result !== undefined);
      setCentres(result ?? []);
    } catch {
      setCentres([]);
      setConfigured(true);
      setLoadError(text.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [text.loadFailed]);

  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return centres
      .filter((centre) =>
        (!query || `${centre.name} ${centre.address ?? ""} ${centre.mandal ?? ""}`.toLowerCase().includes(query))
        && (category === "all" || centre.category === category)
        && (!mandal || (centre.mandal ?? "").toLowerCase() === mandal.toLowerCase()),
      )
      .sort((a, b) => {
        if (position) {
          const distanceA = isMappable(a) ? distanceKm(position, { latitude: a.coordinates!.latitude, longitude: a.coordinates!.longitude }) : Infinity;
          const distanceB = isMappable(b) ? distanceKm(position, { latitude: b.coordinates!.latitude, longitude: b.coordinates!.longitude }) : Infinity;
          if (distanceA !== distanceB) return distanceA - distanceB;
        }
        return a.name.localeCompare(b.name);
      });
  }, [centres, search, category, mandal, position]);

  const mandalOptions = useMemo(
    () => getAlluriMandalOptions(centres.map((centre) => centre.mandal)),
    [centres],
  );
  const firstMappableCentre = filtered.find(isMappable);

  const useLocation = () => {
    if (!("geolocation" in navigator)) {
      setLocationStatus(text.locationUnavailable);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (result) => setPosition({ latitude: result.coords.latitude, longitude: result.coords.longitude }),
      () => setLocationStatus(text.locationDenied),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  const categories = ["Secretariat", "CSC", "Bank", "Post Office", "Hospital", "School", "Agriculture", "Assistance", "Other"] as Category[];

  return (
    <main className="digital-centres-page" id="main-content">
      <header className="digital-centres-heading">
        <p className="section-kicker">{text.verifiedOnly}</p>
        <h1>{text.title}</h1>
        <p>{text.subtitle}</p>
      </header>

      <section className="digital-centres-tools" aria-label={text.search}>
        <label className="digital-centres-search">
          <Search aria-hidden="true" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder={text.search} />
        </label>
        <label>
          <span>{text.category}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value as Category | "all")}>
            <option value="all">{text.allCategories}</option>
            {categories.map((item) => <option key={item} value={item}>{categoryLabels[language][item]}</option>)}
          </select>
        </label>
        <label>
          <span>{text.mandal}</span>
          <select value={mandal} onChange={(event) => setMandal(event.target.value)}>
            <option value="">{text.allMandals}</option>
            {mandalOptions.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <button type="button" onClick={useLocation} disabled={centres.length === 0}><Crosshair aria-hidden="true" /> {text.useLocation}</button>
        <button type="button" onClick={() => void load()} disabled={loading}><RefreshCw aria-hidden="true" /> {text.refresh}</button>
      </section>

      <p className="digital-centres-status" role="status">
        {!configured ? text.noApi : ""}
        {loadError}
        {locationStatus ? ` ${locationStatus}` : ""}
        {!loading && filtered.length === 0 ? ` ${text.unavailable}` : ""}
      </p>

      {loading ? (
        <div className="digital-centres-loading" aria-label={text.refresh}><span /><span /></div>
      ) : (
        <div className="digital-centres-layout">
          <section className="digital-centres-map" aria-label={text.title}>
            {firstMappableCentre ? <MapContainer
              center={[firstMappableCentre.coordinates!.latitude, firstMappableCentre.coordinates!.longitude]}
              zoom={12}
              scrollWheelZoom={false}
            >
              <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <MapViewport centres={filtered} position={position} />
              {filtered.filter(isMappable).map((centre) => (
                <Marker key={centre.id} position={[centre.coordinates!.latitude, centre.coordinates!.longitude]} icon={markerIcon}>
                  <Popup>
                    <strong>{centre.name}</strong>
                    {centre.address && <span>{centre.address}</span>}
                  </Popup>
                </Marker>
              ))}
            </MapContainer> : <p className="digital-centres-empty">{text.noMarkers}</p>}
          </section>

          <section className="digital-centres-results" aria-label={text.search}>
            {loadError ? (
              <p className="digital-centres-empty" role="alert">{loadError}</p>
            ) : filtered.length === 0 ? (
              <p className="digital-centres-empty">{text.noMatches}<br />{text.noMarkers}</p>
            ) : filtered.map((centre) => (
              <article key={centre.id}>
                <h2>{centre.name}</h2>
                {centre.category && <span className="digital-centre-category">{categoryLabels[language][centre.category]}</span>}
                <dl>
                  <div><dt>{text.address}</dt><dd>{centre.address || text.notVerified}</dd></div>
                  <div><dt>{text.contact}</dt><dd>{centre.contact || text.notVerified}</dd></div>
                  <div><dt>{text.hours}</dt><dd>{centre.hours || text.notVerified}</dd></div>
                  <div><dt>{text.source}</dt><dd>{centre.sourceLink ? <a href={centre.sourceLink} target="_blank" rel="noreferrer">{text.source}<ExternalLink aria-hidden="true" /></a> : text.notVerified}</dd></div>
                  <div><dt>{text.verifiedOn}</dt><dd>{centre.verifiedAt || text.notVerified}</dd></div>
                  {position && isMappable(centre) && (
                    <div><dt>{text.distance}</dt><dd>{distanceKm(position, { latitude: centre.coordinates!.latitude, longitude: centre.coordinates!.longitude }).toFixed(1)} km</dd></div>
                  )}
                </dl>
                {isMappable(centre) ? (
                  <a className="digital-centre-directions" href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=;${centre.coordinates!.latitude}%2C${centre.coordinates!.longitude}`} target="_blank" rel="noreferrer">
                    {text.directions}<ExternalLink aria-hidden="true" />
                  </a>
                ) : <p className="digital-centre-no-coordinates">{text.noCoordinates}</p>}
              </article>
            ))}
          </section>
        </div>
      )}
    </main>
  );
}
