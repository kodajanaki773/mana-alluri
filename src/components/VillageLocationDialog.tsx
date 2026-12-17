import { useEffect, useRef, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { ExternalLink, LoaderCircle, RotateCw, X } from "lucide-react";
import L from "leaflet";
import type { DistrictLanguage } from "../i18n/district";
import { centreFinderText } from "../i18n/centres";
import { searchVillageLocation, type VillageMapCandidate } from "../services/villageLocationService";
import { WhatsAppShare } from "./shared/WhatsAppShare";

type Props = {
  villageName: string;
  mandal: string;
  district: string;
  language: DistrictLanguage;
  onClose: () => void;
};

type SearchStatus = "loading" | "ready" | "empty" | "error";

const villageCandidateIcon = L.divIcon({
  className: "village-candidate-marker",
  html: "<span></span>",
  iconSize: [28, 32],
  iconAnchor: [14, 32],
});

export default function VillageLocationDialog({
  villageName,
  mandal,
  district,
  language,
  onClose,
}: Props) {
  const text = centreFinderText[language];
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [results, setResults] = useState<VillageMapCandidate[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [status, setStatus] = useState<SearchStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const query = `${villageName}, ${mandal}, ${district}, Andhra Pradesh, India`;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setResults([]);
    setSelectedId("");
    setErrorMessage("");
    setStatus("loading");

    const timeout = window.setTimeout(() => controller.abort(), 15000);
    void searchVillageLocation(query, controller.signal)
      .then((candidates) => {
        if (!active) return;
        setResults(candidates);
        setSelectedId(candidates[0]?.id ?? "");
        setStatus(candidates.length > 0 ? "ready" : "empty");
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof Error && error.name === "AbortError") {
          setErrorMessage(text.villageMapTimeout);
        } else {
          const detail = error instanceof Error ? error.message : text.villageMapFailed;
          setErrorMessage(`${text.villageMapFailed} ${detail}`);
        }
        setStatus("error");
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query, retryCount, text.villageMapFailed, text.villageMapTimeout]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), select:not([disabled]), a[href]',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose]);

  const selectedCandidate = results.find((result) => result.id === selectedId) ?? null;
  const openSearchUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  return (
    <div
      className="village-map-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="village-map-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="village-map-title"
        aria-describedby="village-map-description"
        tabIndex={-1}
      >
        <header className="village-map-dialog-header">
          <div>
            <h2 id="village-map-title">{text.villageMapTitle}: {villageName}</h2>
            <p>{mandal} · {district}</p>
          </div>
          <button
            ref={closeButtonRef}
            className="village-map-close"
            type="button"
            onClick={onClose}
            aria-label={text.villageMapClose}
          >
            <X aria-hidden="true" />
          </button>
        </header>

        <p id="village-map-description" className="village-map-disclaimer">
          {text.villageMapDisclaimer}
        </p>
        <WhatsAppShare
          title={`${villageName} · ${mandal}`}
          text={text.villageMapDisclaimer}
          url={`${window.location.origin}/district-finder?q=${encodeURIComponent(villageName)}`}
        />
        <a className="village-map-google-link" href={googleMapsUrl} target="_blank" rel="noreferrer">
          {text.googleMaps}<ExternalLink aria-hidden="true" />
        </a>

        {status === "loading" && (
          <p className="village-map-state" role="status" aria-live="polite">
            <LoaderCircle className="village-map-spinner" aria-hidden="true" />
            {text.villageMapLoading}
          </p>
        )}

        {status === "error" && (
          <div className="village-map-state village-map-error" role="alert">
            <p>{errorMessage}</p>
            <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
              <RotateCw aria-hidden="true" />
              {text.villageMapRetry}
            </button>
          </div>
        )}

        {status === "empty" && (
          <div className="village-map-state village-map-empty">
            <p role="status">{text.villageMapNoResults}</p>
            <a href={openSearchUrl} target="_blank" rel="noreferrer">
              {text.villageMapOpenSearch}
            </a>
            <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
              <RotateCw aria-hidden="true" />
              {text.villageMapRetry}
            </button>
          </div>
        )}

        {status === "ready" && selectedCandidate && (
          <div className="village-map-results">
            {results.length > 1 && (
              <label className="village-map-select">
                <span>{text.villageMapChooseResult}</span>
                <select value={selectedCandidate.id} onChange={(event) => setSelectedId(event.target.value)}>
                  {results.map((result, index) => (
                    <option key={result.id} value={result.id}>
                      {index + 1}. {result.displayName}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <p className="village-map-candidate-status">{text.villageMapCandidateStatus}</p>
            <div className="village-map-canvas">
              <MapContainer
                key={selectedCandidate.id}
                center={[selectedCandidate.latitude, selectedCandidate.longitude]}
                zoom={13}
                scrollWheelZoom={false}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[selectedCandidate.latitude, selectedCandidate.longitude]} icon={villageCandidateIcon}>
                  <Popup>{selectedCandidate.displayName}</Popup>
                </Marker>
              </MapContainer>
            </div>
            <p className="village-map-result-label">
              <strong>{text.villageMapResultType}:</strong> {selectedCandidate.placeType.replace(/_/g, " ")}
              <br />
              {selectedCandidate.displayName}
            </p>
            <p className="village-map-result-label">
              <strong>{text.villageMapCoordinates}:</strong> {selectedCandidate.latitude.toFixed(6)}, {selectedCandidate.longitude.toFixed(6)}
            </p>
            <p className="village-map-result-label">
              <strong>{text.villageMapDistance}:</strong> {text.villageMapDistanceUnavailable}
            </p>
            <p className="village-map-point-caveat">{text.villageMapPointCaveat}</p>
            <p className="village-map-attribution">{text.villageMapAttribution}</p>
          </div>
        )}
      </section>
    </div>
  );
}
