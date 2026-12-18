import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, ExternalLink, MapPin, Phone, Siren, X } from "lucide-react";
import { emergencyContactsCopy, type EmergencyCategoryId, type EmergencyLanguage } from "../i18n/emergencyContacts";
import { emergencyContactService, type EmergencyContactRecord } from "../services/emergencyContactService";
import { usePortalDataRevision } from "../services/liveUpdates";

const categories: EmergencyCategoryId[] = [
  "national",
  "policeSafety",
  "medical",
  "fireRescue",
  "womenSafety",
  "childProtection",
  "senior",
  "cybercrime",
  "mentalHealth",
  "disaster",
  "railway",
  "roadAccident",
  "electricityGas",
  "consumer",
  "legal",
  "government",
];

type Coordinates = { latitude: number; longitude: number };

export default function EmergencyContactsPage({ language }: { language: EmergencyLanguage }) {
  const dataRevision = usePortalDataRevision();
  const copy = emergencyContactsCopy[language];
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<EmergencyCategoryId | "all">("all");
  const [contacts, setContacts] = useState<EmergencyContactRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [locationError, setLocationError] = useState(false);
  const sosTriggerRef = useRef<HTMLButtonElement>(null);
  const sosDialogRef = useRef<HTMLElement>(null);
  const closeSosRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    emergencyContactService.search({ search, category })
      .then((items) => {
        if (active) setContacts(items);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, dataRevision]);

  useEffect(() => {
    if (!sosOpen) return;
    closeSosRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSos();
      if (event.key === "Tab") {
        const focusable = sosDialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])',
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
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sosOpen]);

  const sourceDate = useMemo(
    () => new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }),
    [language],
  );

  function closeSos() {
    setSosOpen(false);
    window.requestAnimationFrame(() => sosTriggerRef.current?.focus());
  }

  async function copyNumber(contact: EmergencyContactRecord) {
    setCopiedId(null);
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(contact.phone);
      setCopiedId(contact.id);
      window.setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setCopyError(true);
    }
  }

  function showLocation() {
    setLocation(null);
    setLocationError(false);
    if (!navigator.geolocation) {
      setLocationError(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setLocation({ latitude: coords.latitude, longitude: coords.longitude }),
      () => setLocationError(true),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  }

  async function copyLocation() {
    if (!location) return;
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(
        `https://www.openstreetmap.org/?mlat=${location.latitude}&mlon=${location.longitude}#map=16/${location.latitude}/${location.longitude}`,
      );
      setCopiedId("location");
      window.setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <main className="emergency-contacts-page" id="main-content">
      <header className="emergency-contacts-heading">
        <p className="section-kicker">{copy.independentNotice}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <section className="emergency-sos-panel" aria-label={copy.sos}>
        <div>
          <Siren aria-hidden="true" />
          <div>
            <h2>{copy.sos}</h2>
            <p>{copy.noDelivery}</p>
          </div>
        </div>
        <button ref={sosTriggerRef} type="button" onClick={() => setSosOpen(true)}>
          <Siren aria-hidden="true" /> {copy.sos}
        </button>
      </section>

      <section className="emergency-category-grid" aria-label={copy.category}>
        <button
          type="button"
          className={category === "all" ? "active" : ""}
          aria-pressed={category === "all"}
          onClick={() => setCategory("all")}
        >
          {copy.allCategories}
        </button>
        {categories.map((id) => (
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

      <section className="emergency-contact-tools" aria-label={copy.search}>
        <label className="emergency-contact-search">
          <span className="sr-only">{copy.search}</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            type="search"
            placeholder={copy.searchPlaceholder}
          />
        </label>
        <label>
          <span>{copy.category}</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as EmergencyCategoryId | "all")}
          >
            <option value="all">{copy.allCategories}</option>
            {categories.map((id) => <option key={id} value={id}>{copy.categories[id]}</option>)}
          </select>
        </label>
      </section>

      {loading ? (
        <div className="emergency-contact-loading" aria-label={copy.search} aria-busy="true">
          <span /><span /><span />
        </div>
      ) : loadError ? (
        <section className="emergency-contacts-unavailable" role="alert">
          <p>{copy.unavailable}</p>
        </section>
      ) : contacts.length > 0 ? (
        <section className="emergency-contact-results" aria-label={copy.title}>
          {contacts.map((contact) => (
            <article key={contact.id}>
              <div className="emergency-contact-status"><span>{copy.verified}</span></div>
              <h2>{contact.name[language]}</h2>
              <p>{copy.categories[contact.category]}</p>
              <p>{contact.description[language]}</p>
              <div className="emergency-contact-actions">
                <a className="emergency-call-button" href={`tel:${contact.phone}`}>
                  <Phone aria-hidden="true" /> {copy.call}: {contact.phone}
                </a>
                <button className="emergency-copy-button" type="button" onClick={() => void copyNumber(contact)}>
                  {copiedId === contact.id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  {copiedId === contact.id ? copy.copied : copy.copy}
                </button>
              </div>
              {copyError && <p className="emergency-copy-feedback" role="status">{copy.copyFailed}</p>}
              <dl>
                <div>
                  <dt>{copy.source}</dt>
                  <dd>{contact.source}</dd>
                </div>
                <div>
                  <dt>{copy.lastVerified}</dt>
                  <dd>{sourceDate.format(new Date(`${contact.lastVerified}T00:00:00Z`))}</dd>
                </div>
                <div>
                  <dt>{copy.officialLink}</dt>
                  <dd>
                    <a href={contact.sourceLink} target="_blank" rel="noreferrer">
                      Ministry of Home Affairs <ExternalLink aria-hidden="true" />
                    </a>
                    <a href={contact.officialLink} target="_blank" rel="noreferrer">
                      ERSS 112 portal <ExternalLink aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </section>
      ) : (
        <section className="emergency-contacts-unavailable" role="status">
          <p>{copy.unavailable}</p>
        </section>
      )}

      <section className="emergency-contacts-unavailable" role="note">
        <p>{copy.districtsUnavailable}</p>
      </section>

      {sosOpen && (
        <div className="emergency-sos-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeSos();
        }}>
          <section ref={sosDialogRef} className="emergency-sos-dialog" role="dialog" aria-modal="true" aria-labelledby="emergency-sos-title">
            <button ref={closeSosRef} className="emergency-sos-close" type="button" onClick={closeSos} aria-label="Close">
              <X aria-hidden="true" />
            </button>
            <Siren className="emergency-sos-icon" aria-hidden="true" />
            <h2 id="emergency-sos-title">{copy.sosTitle}</h2>
            <p>{copy.sosNotice}</p>
            <a className="emergency-call-button" href="tel:112" onClick={closeSos}>
              <Phone aria-hidden="true" /> {copy.call112}
            </a>
            <button className="emergency-location-button" type="button" onClick={showLocation}>
              <MapPin aria-hidden="true" /> {copy.useLocation}
            </button>
            {location && (
              <div className="emergency-location-result" role="status">
                <p>{copy.locationReady}</p>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${location.latitude}&mlon=${location.longitude}#map=16/${location.latitude}/${location.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                </a>
                <button className="emergency-copy-button" type="button" onClick={() => void copyLocation()}>
                  {copiedId === "location" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  {copiedId === "location" ? copy.copied : copy.copy}
                </button>
              </div>
            )}
            {locationError && <p className="emergency-copy-feedback" role="status">{copy.locationFailed}</p>}
            {copyError && <p className="emergency-copy-feedback" role="status">{copy.copyFailed}</p>}
            <p className="emergency-sos-footnote">{copy.noDelivery}</p>
          </section>
        </div>
      )}
    </main>
  );
}
