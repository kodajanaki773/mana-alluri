import { useCallback, useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { useSearchParams } from "react-router-dom";
import L from "leaflet";
import { CheckCircle2, Crosshair, ExternalLink, MapPin, RefreshCw, Search } from "lucide-react";
import type { DistrictLanguage } from "../i18n/district";
import { centreFinderText } from "../i18n/centres";
import { centreService, type CentreRecord } from "../services/centreService";
import { usePortalDataRevision } from "../services/liveUpdates";
import VillageLocationDialog from "./VillageLocationDialog";
import { alluriDistrictName, alluriMandals } from "../data/alluriMandals";
import ananthagiriVillages from "../data/ananthagiriVillages.json";
import arakuValleyVillages from "../data/arakuValleyVillages.json";
import chinthapalliVillages from "../data/chinthapalliVillages";
import gudemKothaVeedhiData from "../data/gudemKothaVeedhiVillages.json";
import gMadugulaVillagesData from "../data/gMadugulaVillages.json";
import munchingiputtuVillagesData from "../data/munchingiputtuVillages.json";
import hukumpetaVillagesData from "../data/hukumpetaVillages.json";
import paderuVillages from "../data/paderuVillages";
import pedaBayaluVillages from "../data/pedaBayaluVillages";
import dumbrigudaVillages from "../data/dumbrigudaVillages";
import koyyuruVillagesData from "../data/koyyuruVillages.json";

type Position = { latitude: number; longitude: number };
type VillageMapRequest = { name: string; mandal: string };
type VillageDirectoryEntry = {
  slNo: number;
  name: string;
  teluguName?: string;
  gramPanchayat?: string;
  lgdCode?: string | null;
  villageCode?: string;
};

type VillageDirectoryLabels = {
  villageName: string;
  villagePanchayatOrMandal: string;
  lgdVillageCodeAndMap: string;
  mandal: string;
  showVillageOnMap: string;
  viewMap: string;
};

function VillageDirectoryTable({
  rows,
  mandal,
  labels,
  onShowMap,
}: {
  rows: VillageDirectoryEntry[];
  mandal: string;
  labels: VillageDirectoryLabels;
  onShowMap: (name: string, mandal: string) => void;
}) {
  return (
    <div className="district-village-table-wrap" role="region" aria-label={`${mandal} village list`} tabIndex={0}>
      <table className="district-village-table">
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">{labels.villageName}</th>
            <th scope="col">{labels.villagePanchayatOrMandal}</th>
            <th scope="col">{labels.lgdVillageCodeAndMap}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((village) => (
            <tr key={`${mandal}-${village.slNo}-${village.name}`}>
              <td>{village.slNo}</td>
              <td>
                <span>{village.name}</span>
                {village.teluguName && <span className="village-telugu-name" lang="te"> · {village.teluguName}</span>}
              </td>
              <td>
                {village.gramPanchayat
                  ? village.gramPanchayat
                  : <span>{labels.mandal}: {mandal}</span>}
              </td>
              <td>
                <div className="village-map-cell">
                  <span className="village-lgd-code">{village.lgdCode || village.villageCode || "—"}</span>
                  <button
                    className="village-map-trigger"
                    type="button"
                    onClick={() => onShowMap(village.name, mandal)}
                    aria-label={`${labels.showVillageOnMap}: ${village.name}, ${mandal}`}
                  >
                    <MapPin aria-hidden="true" />
                    {labels.viewMap}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function isMappable(centre: CentreRecord): boolean {
  const coordinates = centre.coordinates;
  return Boolean(
    coordinates?.status === "Verified" &&
    coordinates.verifiedAt &&
    Number.isFinite(coordinates.latitude) &&
    Number.isFinite(coordinates.longitude) &&
    coordinates.latitude >= -90 &&
    coordinates.latitude <= 90 &&
    coordinates.longitude >= -180 &&
    coordinates.longitude <= 180,
  );
}

function distanceKm(from: Position, to: Position): number {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const latitudeDelta = radians(to.latitude - from.latitude);
  const longitudeDelta = radians(to.longitude - from.longitude);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(from.latitude)) *
    Math.cos(radians(to.latitude)) *
    Math.sin(longitudeDelta / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function canonicalMandal(value: string): string {
  return value.trim().toLocaleLowerCase();
}

function mandalLabel(value: string, _language: DistrictLanguage): string {
  return value;
}

function MapViewport({ centres, position }: { centres: CentreRecord[]; position: Position | null }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView([position.latitude, position.longitude], 12);
      return;
    }

    const mappable = centres.filter(isMappable);
    if (mappable.length === 1) {
      map.setView([mappable[0].coordinates!.latitude, mappable[0].coordinates!.longitude], 12);
    } else if (mappable.length > 1) {
      const bounds = L.latLngBounds(
        mappable.map((centre) => [centre.coordinates!.latitude, centre.coordinates!.longitude]),
      );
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

export default function DistrictFinder({ language }: { language: DistrictLanguage }) {
  const dataRevision = usePortalDataRevision();
  const [searchParams] = useSearchParams();
  const requestedDirectoryQuery = searchParams.get("q") ?? "";
  const initialDirectoryQuery = alluriMandals.some((mandal) =>
    mandal.name.toLocaleLowerCase().includes(requestedDirectoryQuery.trim().toLocaleLowerCase()),
  ) ? "" : requestedDirectoryQuery;
  const [centres, setCentres] = useState<CentreRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [configured, setConfigured] = useState(true);
  const [query, setQuery] = useState("");
  const [villageQuery, setVillageQuery] = useState(initialDirectoryQuery);
  const [arakuVillageQuery, setArakuVillageQuery] = useState(initialDirectoryQuery);
  const [gudemVillageQuery, setGudemVillageQuery] = useState(initialDirectoryQuery);
  const [gMadugulaVillageQuery, setGMadugulaVillageQuery] = useState(initialDirectoryQuery);
  const [munchingiputtuVillageQuery, setMunchingiputtuVillageQuery] = useState(initialDirectoryQuery);
  const [hukumpetaVillageQuery, setHukumpetaVillageQuery] = useState(initialDirectoryQuery);
  const [chinthapalliVillageQuery, setChinthapalliVillageQuery] = useState(initialDirectoryQuery);
  const [paderuVillageQuery, setPaderuVillageQuery] = useState(initialDirectoryQuery);
  const [pedaBayaluVillageQuery, setPedaBayaluVillageQuery] = useState(initialDirectoryQuery);
  const [dumbrigudaVillageQuery, setDumbrigudaVillageQuery] = useState(initialDirectoryQuery);
  const [koyyuruVillageQuery, setKoyyuruVillageQuery] = useState(initialDirectoryQuery);
  const [villageMapRequest, setVillageMapRequest] = useState<VillageMapRequest | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedMandal, setSelectedMandal] = useState("");
  const [locationError, setLocationError] = useState("");
  const [locationStatus, setLocationStatus] = useState<"idle" | "loading" | "granted" | "denied" | "unavailable">("idle");
  const [position, setPosition] = useState<Position | null>(null);

  useEffect(() => {
    setVillageQuery(initialDirectoryQuery);
    setArakuVillageQuery(initialDirectoryQuery);
    setGudemVillageQuery(initialDirectoryQuery);
    setGMadugulaVillageQuery(initialDirectoryQuery);
    setMunchingiputtuVillageQuery(initialDirectoryQuery);
    setHukumpetaVillageQuery(initialDirectoryQuery);
    setChinthapalliVillageQuery(initialDirectoryQuery);
    setPaderuVillageQuery(initialDirectoryQuery);
    setPedaBayaluVillageQuery(initialDirectoryQuery);
    setDumbrigudaVillageQuery(initialDirectoryQuery);
    setKoyyuruVillageQuery(initialDirectoryQuery);
  }, [initialDirectoryQuery]);

  const text = centreFinderText[language];
  const openVillageMap = useCallback((name: string, mandal: string) => {
    setVillageMapRequest({ name, mandal });
  }, []);
  const closeVillageMap = useCallback(() => setVillageMapRequest(null), []);

  const loadCentres = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const result = await centreService.getVerifiedCentres();
      setConfigured(result !== undefined);
      setCentres(result ?? []);
    } catch {
      setCentres([]);
      setLoadError(text.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [text.loadFailed]);

  useEffect(() => {
    void loadCentres();
  }, [loadCentres, dataRevision]);

  const availableDistricts = useMemo(
    () => Array.from(new Set([
      alluriDistrictName,
      ...centres.map((centre) => centre.district?.trim()).filter((value): value is string => Boolean(value)),
    ])).sort(),
    [centres],
  );

  const filteredCentres = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const selectedCanonicalMandal = selectedMandal ? canonicalMandal(selectedMandal) : "";

    return centres
      .filter((centre) => {
        const districtMatches = !selectedDistrict || centre.district?.toLocaleLowerCase() === selectedDistrict.toLocaleLowerCase();
        const mandalMatches = !selectedCanonicalMandal || canonicalMandal(centre.mandal ?? "") === selectedCanonicalMandal;
        const queryMatches = !normalizedQuery || [
          centre.name,
          centre.address,
          centre.contact,
          centre.mandal,
          centre.district,
        ].some((value) => value?.toLocaleLowerCase().includes(normalizedQuery));
        return districtMatches && mandalMatches && queryMatches;
      })
      .sort((left, right) => {
        if (position) {
          const leftDistance = isMappable(left)
            ? distanceKm(position, { latitude: left.coordinates!.latitude, longitude: left.coordinates!.longitude })
            : Number.POSITIVE_INFINITY;
          const rightDistance = isMappable(right)
            ? distanceKm(position, { latitude: right.coordinates!.latitude, longitude: right.coordinates!.longitude })
            : Number.POSITIVE_INFINITY;
          if (leftDistance !== rightDistance) return leftDistance - rightDistance;
        }
        return left.name.localeCompare(right.name);
      });
  }, [centres, position, query, selectedDistrict, selectedMandal]);

  const filteredVillages = useMemo(() => {
    const normalizedQuery = villageQuery.trim().toLocaleLowerCase();
    if (!normalizedQuery) return ananthagiriVillages;
    return ananthagiriVillages.filter((village) =>
      [village.name, village.gramPanchayat]
        .some((value) => value.toLocaleLowerCase().includes(normalizedQuery)),
    );
  }, [villageQuery]);

  const filteredArakuVillages = useMemo(() => {
    const normalizedQuery = arakuVillageQuery.trim().toLocaleLowerCase();
    if (!normalizedQuery) return arakuValleyVillages;
    return arakuValleyVillages.filter((village) =>
      `${village.name} ${village.villageCode}`.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [arakuVillageQuery]);

  const filteredGudemVillages = useMemo(() => {
    const normalizedQuery = gudemVillageQuery.trim().toLocaleLowerCase();
    if (!normalizedQuery) return gudemKothaVeedhiData.entries;
    return gudemKothaVeedhiData.entries.filter((village) =>
      `${village.name} ${village.lgdCode}`.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [gudemVillageQuery]);

  const filteredGMadugulaVillages = useMemo(() => {
    const normalizedQuery = gMadugulaVillageQuery.trim().toLocaleLowerCase();
    if (!normalizedQuery) return gMadugulaVillagesData.entries;
    return gMadugulaVillagesData.entries.filter((village) =>
      `${village.name} ${village.lgdCode}`.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [gMadugulaVillageQuery]);

  const filteredMunchingiputtuVillages = useMemo(() => {
    const normalizedQuery = munchingiputtuVillageQuery.trim().toLocaleLowerCase();
    if (!normalizedQuery) return munchingiputtuVillagesData.entries;
    return munchingiputtuVillagesData.entries.filter((village) =>
      `${village.name} ${village.lgdCode}`.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [munchingiputtuVillageQuery]);

  const filteredHukumpetaVillages = useMemo(() => {
    const normalizedQuery = hukumpetaVillageQuery.trim().toLocaleLowerCase();
    if (!normalizedQuery) return hukumpetaVillagesData.entries;
    return hukumpetaVillagesData.entries.filter((village) =>
      `${village.name} ${village.lgdCode ?? ""} ${village.codeFragment ?? ""}`
        .toLocaleLowerCase()
        .includes(normalizedQuery),
    );
  }, [hukumpetaVillageQuery]);

  const filteredChinthapalliVillages = useMemo(() => {
    const normalizedQuery = chinthapalliVillageQuery.trim().toLocaleLowerCase();
    return chinthapalliVillages
      .map((name, index) => ({ slNo: index + 1, name }))
      .filter((village) => `${village.slNo} ${village.name}`.toLocaleLowerCase().includes(normalizedQuery));
  }, [chinthapalliVillageQuery]);

  const filteredPaderuVillages = useMemo(() => {
    const normalizedQuery = paderuVillageQuery.trim().toLocaleLowerCase();
    return paderuVillages
      .map((name, index) => ({ slNo: index + 1, name }))
      .filter((village) => `${village.slNo} ${village.name}`.toLocaleLowerCase().includes(normalizedQuery));
  }, [paderuVillageQuery]);

  const filteredPedaBayaluVillages = useMemo(() => {
    const normalizedQuery = pedaBayaluVillageQuery.trim().toLocaleLowerCase();
    return pedaBayaluVillages
      .map((name, index) => ({ slNo: index + 1, name }))
      .filter((village) => `${village.slNo} ${village.name}`.toLocaleLowerCase().includes(normalizedQuery));
  }, [pedaBayaluVillageQuery]);

  const filteredDumbrigudaVillages = useMemo(() => {
    const normalizedQuery = dumbrigudaVillageQuery.trim().toLocaleLowerCase();
    return dumbrigudaVillages
      .map((village, index) => ({ ...village, slNo: index + 1 }))
      .filter((village) =>
        `${village.slNo} ${village.name} ${village.villageCode}`.toLocaleLowerCase().includes(normalizedQuery),
      );
  }, [dumbrigudaVillageQuery]);

  const filteredKoyyuruVillages = useMemo(() => {
    const normalizedQuery = koyyuruVillageQuery.trim().toLocaleLowerCase();
    return koyyuruVillagesData.entries
      .filter((village) =>
        `${village.slNo} ${village.name}`.toLocaleLowerCase().includes(normalizedQuery),
      );
  }, [koyyuruVillageQuery]);

  const mandalOptions = useMemo(() => {
    const options = new Map<string, { value: string; label: string }>();
    alluriMandals.forEach((mandal) => {
      options.set(canonicalMandal(mandal.name), {
        value: mandal.name,
        label: language === "te" ? `${mandal.name} — ${mandal.teluguName}` : mandal.name,
      });
    });
    centres.forEach((centre) => {
      if (!centre.mandal?.trim()) return;
      const value = centre.mandal.trim();
      const key = value.toLocaleLowerCase();
      if (!options.has(key)) options.set(key, { value, label: value });
    });
    return Array.from(options.values());
  }, [centres, language]);

  const getLocation = () => {
    setLocationError("");
    if (!("geolocation" in navigator)) {
      setLocationStatus("unavailable");
      return;
    }
    setLocationStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition({ latitude: result.coords.latitude, longitude: result.coords.longitude });
        setLocationStatus("granted");
      },
      (error) => {
        if (error.code === 1) {
          setLocationStatus("denied");
          setLocationError(text.denied);
        } else {
          setLocationStatus("unavailable");
          setLocationError(error.code === 2 ? text.unavailable : text.locationError);
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  const formatDate = (date: string) => new Intl.DateTimeFormat(
    language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN",
    { dateStyle: "medium" },
  ).format(new Date(date));

  const distanceLabel = (centre: CentreRecord) => {
    if (!position || !isMappable(centre)) return null;
    const km = distanceKm(position, {
      latitude: centre.coordinates!.latitude,
      longitude: centre.coordinates!.longitude,
    });
    return `${text.distance}: ${km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}`;
  };

  const directionsUrl = (centre: CentreRecord) => {
    const destination = isMappable(centre)
      ? `${centre.coordinates!.latitude},${centre.coordinates!.longitude}`
      : [centre.name, centre.address].filter(Boolean).join(", ");
    const params = new URLSearchParams({ api: "1", destination });
    if (position) params.set("origin", `${position.latitude},${position.longitude}`);
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  };

  return (
    <main className="district-page" id="main-content">
      <section className="district-heading">
        <h1>{text.title}</h1>
        <p>{text.subtitle}</p>
        <span className="district-directory-badge">{text.districtDirectoryBadge}</span>
        <p className="district-village-provenance district-directory-caveat">{text.villageDataCaveat}</p>
      </section>

      <section className="district-mandals-overview" aria-labelledby="district-mandals-heading">
        <div className="district-mandals-heading">
          <h2 id="district-mandals-heading">{text.districtMandalsTitle}</h2>
          <span>{alluriMandals.length} {language === "te" ? "మండలాలు" : language === "hi" ? "मंडल" : "mandals"}</span>
        </div>
        <p>{text.districtMandalsNote}</p>
        <p className="district-mandals-source">
          <a href="https://allurisitharamaraju.ap.gov.in/mandals/" target="_blank" rel="noreferrer">
            {text.districtMandalsSource}<ExternalLink aria-hidden="true" />
          </a>
          <span>{text.districtMandalsChecked}</span>
        </p>
        <ul>
          {alluriMandals.map((mandal) => (
            <li key={mandal.name}>
              <span>{mandal.name}</span>
              <span lang="te">{mandal.teluguName}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="district-village-section" aria-labelledby="district-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="district-villages-heading">{text.villageListTitle}</h2>
            <p>{text.villageListDescription}</p>
          </div>
          <span>{ananthagiriVillages.length} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">{text.villageListProvenance}</p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={villageQuery}
            onChange={(event) => setVillageQuery(event.target.value)}
            placeholder={text.villageSearch}
            aria-label={text.villageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredVillages.length} {text.villageEntries}
        </p>
        {filteredVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredVillages}
            mandal="Ananthagiri"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.villageNoMatches}</p>
        )}
      </section>

      <section className="district-village-section" aria-labelledby="araku-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="araku-villages-heading">{text.arakuVillageListTitle}</h2>
            <p>{text.arakuVillageListDescription}</p>
          </div>
          <span>{arakuValleyVillages.length} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">{text.arakuVillageListProvenance}</p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={arakuVillageQuery}
            onChange={(event) => setArakuVillageQuery(event.target.value)}
            placeholder={text.arakuVillageSearch}
            aria-label={text.arakuVillageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredArakuVillages.length} {text.villageEntries}
        </p>
        {filteredArakuVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredArakuVillages.map((village) => ({ ...village, lgdCode: village.villageCode }))}
            mandal="Araku Valley"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.arakuVillageNoMatches}</p>
        )}
      </section>

      <section className="district-village-section" aria-labelledby="gudem-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="gudem-villages-heading">{text.gudemVillageListTitle}</h2>
            <p>{text.gudemVillageListDescription}</p>
          </div>
          <span>{gudemKothaVeedhiData.entriesProvided} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">{text.gudemVillageListProvenance}</p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={gudemVillageQuery}
            onChange={(event) => setGudemVillageQuery(event.target.value)}
            placeholder={text.gudemVillageSearch}
            aria-label={text.gudemVillageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredGudemVillages.length} {text.villageEntries}
        </p>
        {filteredGudemVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredGudemVillages}
            mandal="Gudem Kotha Veedhi"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.gudemVillageNoMatches}</p>
        )}
      </section>

      <section className="district-village-section" aria-labelledby="g-madugula-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="g-madugula-villages-heading">{text.gMadugulaVillageListTitle}</h2>
            <p>{text.gMadugulaVillageListDescription}</p>
          </div>
          <span>{gMadugulaVillagesData.entriesProvided} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">
          {text.gMadugulaVillageListProvenance}
        </p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={gMadugulaVillageQuery}
            onChange={(event) => setGMadugulaVillageQuery(event.target.value)}
            placeholder={text.gMadugulaVillageSearch}
            aria-label={text.gMadugulaVillageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredGMadugulaVillages.length} {text.villageEntries}
        </p>
        {filteredGMadugulaVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredGMadugulaVillages}
            mandal="G. Madugula"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.gMadugulaVillageNoMatches}</p>
        )}
      </section>

      <section className="district-village-section" aria-labelledby="munchingiputtu-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="munchingiputtu-villages-heading">{text.munchingiputtuVillageListTitle}</h2>
            <p>{text.munchingiputtuVillageListDescription}</p>
          </div>
          <span>{munchingiputtuVillagesData.entriesProvided} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">
          {text.munchingiputtuVillageListProvenance}
        </p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={munchingiputtuVillageQuery}
            onChange={(event) => setMunchingiputtuVillageQuery(event.target.value)}
            placeholder={text.munchingiputtuVillageSearch}
            aria-label={text.munchingiputtuVillageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredMunchingiputtuVillages.length} {text.villageEntries}
        </p>
        {filteredMunchingiputtuVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredMunchingiputtuVillages}
            mandal="Munchingiputtu"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.munchingiputtuVillageNoMatches}</p>
        )}
      </section>

      <section className="district-village-section" aria-labelledby="hukumpeta-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="hukumpeta-villages-heading">{text.hukumpetaVillageListTitle}</h2>
            <p>{text.hukumpetaVillageListDescription}</p>
          </div>
          <span>{hukumpetaVillagesData.entriesProvided} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">{text.hukumpetaVillageListProvenance}</p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={hukumpetaVillageQuery}
            onChange={(event) => setHukumpetaVillageQuery(event.target.value)}
            placeholder={text.hukumpetaVillageSearch}
            aria-label={text.hukumpetaVillageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredHukumpetaVillages.length} {text.villageEntries}
        </p>
        {filteredHukumpetaVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredHukumpetaVillages}
            mandal="Hukumpeta"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.hukumpetaVillageNoMatches}</p>
        )}
      </section>

      <section className="district-village-section" aria-labelledby="chinthapalli-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="chinthapalli-villages-heading">{text.chinthapalliVillageListTitle}</h2>
            <p>{text.chinthapalliVillageListDescription}</p>
          </div>
          <span>{chinthapalliVillages.length} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">{text.chinthapalliVillageListProvenance}</p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={chinthapalliVillageQuery}
            onChange={(event) => setChinthapalliVillageQuery(event.target.value)}
            placeholder={text.chinthapalliVillageSearch}
            aria-label={text.chinthapalliVillageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredChinthapalliVillages.length} {text.villageEntries}
        </p>
        {filteredChinthapalliVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredChinthapalliVillages}
            mandal="Chinthapalli"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.chinthapalliVillageNoMatches}</p>
        )}
      </section>

      <section className="district-village-section" aria-labelledby="paderu-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="paderu-villages-heading">{text.paderuVillageListTitle}</h2>
            <p>{text.paderuVillageListDescription}</p>
          </div>
          <span>{paderuVillages.length} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">{text.paderuVillageListProvenance}</p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={paderuVillageQuery}
            onChange={(event) => setPaderuVillageQuery(event.target.value)}
            placeholder={text.paderuVillageSearch}
            aria-label={text.paderuVillageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredPaderuVillages.length} {text.villageEntries}
        </p>
        {filteredPaderuVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredPaderuVillages}
            mandal="Paderu"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.paderuVillageNoMatches}</p>
        )}
      </section>

      <section className="district-village-section" aria-labelledby="peda-bayalu-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="peda-bayalu-villages-heading">{text.pedaBayaluVillageListTitle}</h2>
            <p>{text.pedaBayaluVillageListDescription}</p>
          </div>
          <span>{pedaBayaluVillages.length} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">{text.pedaBayaluVillageListProvenance}</p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={pedaBayaluVillageQuery}
            onChange={(event) => setPedaBayaluVillageQuery(event.target.value)}
            placeholder={text.pedaBayaluVillageSearch}
            aria-label={text.pedaBayaluVillageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredPedaBayaluVillages.length} {text.villageEntries}
        </p>
        {filteredPedaBayaluVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredPedaBayaluVillages}
            mandal="Pedabayalu"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.pedaBayaluVillageNoMatches}</p>
        )}
      </section>

      <section className="district-village-section" aria-labelledby="dumbriguda-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="dumbriguda-villages-heading">{text.dumbrigudaVillageListTitle}</h2>
            <p>{text.dumbrigudaVillageListDescription}</p>
          </div>
          <span>{dumbrigudaVillages.length} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">{text.dumbrigudaVillageListProvenance}</p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={dumbrigudaVillageQuery}
            onChange={(event) => setDumbrigudaVillageQuery(event.target.value)}
            placeholder={text.dumbrigudaVillageSearch}
            aria-label={text.dumbrigudaVillageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredDumbrigudaVillages.length} {text.villageEntries}
        </p>
        {filteredDumbrigudaVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredDumbrigudaVillages}
            mandal="Dumbriguda"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.dumbrigudaVillageNoMatches}</p>
        )}
      </section>

      <section className="district-village-section" aria-labelledby="koyyuru-villages-heading">
        <div className="district-village-heading">
          <div>
            <h2 id="koyyuru-villages-heading">{text.koyyuruVillageListTitle}</h2>
            <p>{text.koyyuruVillageListDescription}</p>
          </div>
          <span>{koyyuruVillagesData.entriesProvided} {text.villageEntries}</span>
        </div>
        <p className="district-village-provenance">
          {text.koyyuruVillageListProvenance}
        </p>
        <div className="district-village-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={koyyuruVillageQuery}
            onChange={(event) => setKoyyuruVillageQuery(event.target.value)}
            placeholder={text.koyyuruVillageSearch}
            aria-label={text.koyyuruVillageSearch}
          />
        </div>
        <p className="district-village-count" role="status" aria-live="polite">
          {filteredKoyyuruVillages.length} {text.villageEntries}
        </p>
        {filteredKoyyuruVillages.length > 0 ? (
          <VillageDirectoryTable
            rows={filteredKoyyuruVillages}
            mandal="Koyyuru"
            labels={text}
            onShowMap={openVillageMap}
          />
        ) : (
          <p className="district-village-empty">{text.koyyuruVillageNoMatches}</p>
        )}
      </section>

      <section className="district-tools" aria-label={text.districtFilter}>
        <div className="district-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={text.search}
            aria-label={text.search}
          />
        </div>
        <label className="district-filter">
          <span>{text.district}</span>
          <select value={selectedDistrict} onChange={(event) => setSelectedDistrict(event.target.value)} aria-label={text.district}>
            <option value="">{text.allDistricts}</option>
            {availableDistricts.map((district) => <option key={district} value={district}>{district}</option>)}
          </select>
        </label>
        <label className="district-filter">
          <span>{text.mandal}</span>
          <select value={selectedMandal} onChange={(event) => setSelectedMandal(event.target.value)} aria-label={text.mandal}>
            <option value="">{text.allMandals}</option>
            {mandalOptions.map((mandal) => <option key={mandal.value} value={mandal.value}>{mandal.label}</option>)}
          </select>
        </label>
        <button className="location-button" type="button" onClick={getLocation} disabled={locationStatus === "loading" || centres.length === 0}>
          <Crosshair aria-hidden="true" />
          <span>{locationStatus === "loading" ? text.requesting : text.location}</span>
        </button>
        <button className="district-refresh" type="button" onClick={() => void loadCentres()} disabled={loading} aria-label={text.refresh}>
          <RefreshCw aria-hidden="true" className={loading ? "district-refresh-spinning" : ""} />
          <span>{text.refresh}</span>
        </button>
      </section>

      <div className="district-status" role="status" aria-live="polite">
        {locationStatus === "granted" ? text.locationFound : locationError}
        {loadError && <span role="alert">{loadError}</span>}
      </div>

      <div className="district-layout">
        <section className="district-map" aria-label={text.title}>
          {filteredCentres.some(isMappable) ? (
          <MapContainer
            center={[0, 0]}
            zoom={2}
            scrollWheelZoom={false}
            aria-label="OpenStreetMap"
          >
            <MapViewport centres={filteredCentres} position={position} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filteredCentres.filter(isMappable).map((centre) => (
              <Marker
                key={centre.id}
                position={[centre.coordinates!.latitude, centre.coordinates!.longitude]}
                icon={markerIcon}
              >
                <Popup>
                  <strong>{centre.name}</strong>
                  {centre.address && <div>{centre.address}</div>}
                  {distanceLabel(centre) && <div>{distanceLabel(centre)}</div>}
                  <a href={directionsUrl(centre)} target="_blank" rel="noreferrer">
                    {text.directions}
                  </a>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
          ) : (
            <MapContainer
              center={[18.07776, 82.66037]}
              zoom={10}
              scrollWheelZoom={false}
              aria-label="OpenStreetMap"
            >
              <MapViewport centres={filteredCentres} position={position} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
            </MapContainer>
          )}
        </section>

        <section className="centre-directory" aria-labelledby="centre-results-heading">
          <div className="centre-directory-heading">
            <h2 id="centre-results-heading">{text.results}</h2>
            <span>{filteredCentres.length} {text.centreCount}</span>
          </div>

          {loading && (
            <div className="centre-state" role="status" aria-live="polite">
              <span className="centre-loading-indicator" aria-hidden="true" />
              {text.loading}
            </div>
          )}
          {loadError && (
            <div className="centre-state centre-state-error" role="alert">
              <p>{loadError}</p>
              <button type="button" onClick={() => void loadCentres()}>{text.retry}</button>
            </div>
          )}
          {!loading && !loadError && (!configured || centres.length === 0) && (
            <p className="centre-state">{text.dataUnavailable}</p>
          )}
          {!loading && !loadError && configured && centres.length > 0 && filteredCentres.length === 0 && (
            <p className="centre-state">{text.noMatches}</p>
          )}

          {!loading && !loadError && filteredCentres.map((centre) => (
            <article className="centre-card" key={centre.id}>
              <div className="centre-card-title">
                <h3>{centre.name}</h3>
                <span className="centre-verified-badge"><CheckCircle2 aria-hidden="true" />{text.verified}</span>
              </div>
              <p className="centre-card-location">
                {[centre.district, centre.mandal ? mandalLabel(centre.mandal, language) : ""].filter(Boolean).join(" · ")}
              </p>
              {isMappable(centre) && <p className="centre-distance"><MapPin aria-hidden="true" />{distanceLabel(centre)}</p>}
              {centre.address
                ? <p><strong>{text.address}:</strong> {centre.address}</p>
                : <p><strong>{text.address}:</strong> {text.notVerified}</p>}
              {centre.contact
                ? <p><strong>{text.contact}:</strong> {centre.contact}</p>
                : <p><strong>{text.contact}:</strong> {text.notVerified}</p>}
              {!isMappable(centre) && <p className="centre-no-coordinates">{text.noCoordinates}</p>}
              <p className="centre-verified-date">{text.verifiedOn}: {formatDate(centre.verifiedAt ?? centre.lastUpdated)}</p>
              <div className="centre-card-actions">
                {centre.sourceLink && (
                  <a href={centre.sourceLink} target="_blank" rel="noreferrer">
                    {text.source}<ExternalLink aria-hidden="true" />
                  </a>
                )}
                <a className="directions-link" href={directionsUrl(centre)} target="_blank" rel="noreferrer">
                  {text.directions}<ExternalLink aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </section>
      </div>
      {villageMapRequest && (
        <VillageLocationDialog
          villageName={villageMapRequest.name}
          mandal={villageMapRequest.mandal}
          district={alluriDistrictName}
          language={language}
          onClose={closeVillageMap}
        />
      )}
    </main>
  );
}
