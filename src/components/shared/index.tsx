import { useEffect, useId, useState, type ButtonHTMLAttributes, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Search } from "lucide-react";
import { MapContainer, TileLayer } from "react-leaflet";

export type AppLanguage = "te" | "en" | "hi";

type ClassNameProps = { className?: string };

export function Header({ brand, navigation, actions, navigationLabel, className = "" }: {
  brand: ReactNode;
  navigation: ReactNode;
  navigationLabel: string;
  actions?: ReactNode;
} & ClassNameProps) {
  return (
    <header className={`shared-header ${className}`}>
      {brand}
      <nav aria-label={navigationLabel}>{navigation}</nav>
      {actions && <div className="shared-header-actions">{actions}</div>}
    </header>
  );
}

export function Footer({ children, className = "" }: { children: ReactNode } & ClassNameProps) {
  return <footer className={`shared-footer ${className}`}>{children}</footer>;
}

export function Hero({ title, description, children, className = "" }: {
  title: string;
  description?: string;
  children?: ReactNode;
} & ClassNameProps) {
  const titleId = useId();
  return (
    <section className={`shared-hero ${className}`} aria-labelledby={titleId}>
      <h1 id={titleId}>{title}</h1>
      {description && <p>{description}</p>}
      {children}
    </section>
  );
}

export function AccessibleButton({ type = "button", className = "", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={`shared-button ${className}`} {...props}>{children}</button>;
}

export function SourceInfo({ sourceUrl, verifiedAt, sourceLabel = "Official source", verifiedLabel = "Last verified", notVerifiedLabel = "Not yet verified" }: {
  sourceUrl?: string | null;
  verifiedAt?: string | null;
  sourceLabel?: string;
  verifiedLabel?: string;
  notVerifiedLabel?: string;
}) {
  const isHttpUrl = (value?: string | null) => {
    if (!value) return false;
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  };
  const validSource = isHttpUrl(sourceUrl);
  const verified = validSource && Boolean(verifiedAt?.trim());

  return (
    <dl className="shared-source-info">
      <div>
        <dt>{sourceLabel}</dt>
        <dd>
          {verified && sourceUrl
            ? <a href={sourceUrl} target="_blank" rel="noopener noreferrer">{sourceUrl}<ExternalLink aria-hidden="true" size={14} /></a>
            : notVerifiedLabel}
        </dd>
      </div>
      <div>
        <dt>{verifiedLabel}</dt>
        <dd>{verified && verifiedAt ? verifiedAt : notVerifiedLabel}</dd>
      </div>
    </dl>
  );
}

export function SearchBar({ label, value, onChange, placeholder, className = "" }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
} & ClassNameProps) {
  const id = useId();
  return (
    <label className={`shared-search ${className}`} htmlFor={id}>
      <Search aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <input id={id} type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder ?? label} />
    </label>
  );
}

export function LanguageSwitcher({ value, onChange, label = "Language" }: {
  value: AppLanguage;
  onChange: (language: AppLanguage) => void;
  label?: string;
}) {
  return (
    <label className="shared-language-switcher">
      <span>{label}</span>
      <select value={value} onChange={(event) => {
        const selected = event.target.value;
        if (selected === "te" || selected === "en" || selected === "hi") onChange(selected);
      }}>
        <option value="te">తెలుగు</option>
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
      </select>
    </label>
  );
}

export function AudioButton({ text, language, playLabel = "Listen", stopLabel = "Stop", unavailableLabel = "Speech is unavailable in this browser" }: {
  text: string;
  language: AppLanguage;
  playLabel?: string;
  stopLabel?: string;
  unavailableLabel?: string;
}) {
  const [speaking, setSpeaking] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const toggle = () => {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setMessage(unavailableLabel);
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const requestedLanguage = { te: "te-IN", en: "en-IN", hi: "hi-IN" }[language];
    const requestedBaseLanguage = requestedLanguage.slice(0, 2).toLowerCase();
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((candidate) => candidate.lang.toLowerCase() === requestedLanguage.toLowerCase())
      ?? voices.find((candidate) => candidate.lang.toLowerCase().startsWith(requestedBaseLanguage))
      ?? voices[0];
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang ?? requestedLanguage;
    if (voice) utterance.voice = voice;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = (event) => {
      setSpeaking(false);
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setMessage(unavailableLabel);
      }
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
    setMessage("");
  };

  return (
    <div className="shared-audio">
      <AccessibleButton onClick={toggle} aria-pressed={speaking}>{speaking ? stopLabel : playLabel}</AccessibleButton>
      {message && <span role="status">{message}</span>}
    </div>
  );
}

type CardContentProps = {
  title: string;
  description?: string;
  href?: string;
  sourceLabel?: string;
  verifiedLabel?: string;
  notVerifiedLabel?: string;
  children?: ReactNode;
} & ClassNameProps;

type CardProps = CardContentProps & (
  | { status: "verified"; sourceUrl: string; verifiedAt: string }
  | { status: "unverified"; sourceUrl?: never; verifiedAt?: never }
);

function RecordCard({ title, description, href, sourceUrl, verifiedAt, sourceLabel, verifiedLabel, notVerifiedLabel, children, className = "" }: CardProps) {
  return (
    <article className={`shared-record-card ${className}`}>
      <div className="shared-card-heading">
        <h3>{href ? <Link to={href}>{title}</Link> : title}</h3>
      </div>
      {description && <p>{description}</p>}
      {children}
      <SourceInfo sourceUrl={sourceUrl} verifiedAt={verifiedAt} sourceLabel={sourceLabel} verifiedLabel={verifiedLabel} notVerifiedLabel={notVerifiedLabel} />
    </article>
  );
}

export function ServiceCard({ title, description, href, icon, className = "" }: {
  title: string;
  description: string;
  href: string;
  icon?: ReactNode;
} & ClassNameProps) {
  return (
    <article className={`shared-service-card ${className}`}>
      {icon && <span aria-hidden="true">{icon}</span>}
      <h3>{title}</h3>
      <p>{description}</p>
      <Link to={href}>{title}</Link>
    </article>
  );
}

export function SchemeCard(props: CardProps) { return <RecordCard {...props} />; }
export function ScholarshipCard(props: CardProps) { return <RecordCard {...props} />; }
export function CourseCard(props: CardProps) { return <RecordCard {...props} />; }
export function MandalCard(props: CardProps) { return <RecordCard {...props} />; }
export function VillageCard(props: CardProps) { return <RecordCard {...props} />; }
export function WeatherCard(props: CardProps) { return <RecordCard {...props} />; }
export function AgricultureCard(props: CardProps) { return <RecordCard {...props} />; }
export function NewsCard(props: CardProps) { return <RecordCard {...props} />; }
export function EventCard(props: CardProps) { return <RecordCard {...props} />; }

export function VoiceAssistant({ title, disclosure, children, className = "" }: {
  title: string;
  disclosure: string;
  children: ReactNode;
} & ClassNameProps) {
  return (
    <section className={`shared-voice-assistant ${className}`} aria-label={title}>
      <h2>{title}</h2>
      <p>{disclosure}</p>
      {children}
    </section>
  );
}

export function MapView({ verifiedCenter, zoom = 12, attribution, className = "" }: {
  verifiedCenter: [number, number];
  zoom?: number;
  attribution: string;
} & ClassNameProps) {
  return (
    <div className={`shared-map ${className}`}>
      <MapContainer center={verifiedCenter} zoom={zoom} scrollWheelZoom={false} aria-label="Map of locations">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
      </MapContainer>
      <p>{attribution}</p>
    </div>
  );
}

export function ComplaintForm({ categories, mandals, villages, onSubmit, labels, disclosure, className = "" }: {
  categories: string[];
  mandals: string[];
  villages: string[];
  onSubmit: (data: { category: string; mandal: string; village: string; description: string; contact?: string }) => void;
  labels: {
    category: string;
    mandal: string;
    village: string;
    description: string;
    contact: string;
    consent: string;
    submit: string;
    consentRequired: string;
    descriptionRequired: string;
  };
  disclosure: string;
} & ClassNameProps) {
  const [contact, setContact] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (contact.trim() && !consent) {
      setError(labels.consentRequired);
      return;
    }
    const formData = new FormData(event.currentTarget);
    const description = String(formData.get("description") ?? "").trim();
    if (!description) {
      setError(labels.descriptionRequired);
      return;
    }
    onSubmit({
      category: String(formData.get("category") ?? ""),
      mandal: String(formData.get("mandal") ?? ""),
      village: String(formData.get("village") ?? ""),
      description,
      ...(contact.trim() ? { contact: contact.trim() } : {}),
    });
    setError("");
  };

  return (
    <form className={`shared-complaint-form ${className}`} onSubmit={handleSubmit}>
      <p>{disclosure}</p>
      <label>{labels.category}<select name="category" required defaultValue=""><option value="" disabled>{labels.category}</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>{labels.mandal}<select name="mandal" required defaultValue=""><option value="" disabled>{labels.mandal}</option>{mandals.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>{labels.village}<select name="village" required defaultValue=""><option value="" disabled>{labels.village}</option>{villages.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>{labels.description}<textarea name="description" required maxLength={2000} /></label>
      <label>{labels.contact}<input type="tel" value={contact} onChange={(event) => setContact(event.target.value)} autoComplete="tel" /></label>
      {contact.trim() && <label className="shared-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />{labels.consent}</label>}
      {error && <p role="alert">{error}</p>}
      <AccessibleButton type="submit">{labels.submit}</AccessibleButton>
    </form>
  );
}

export function DashboardSidebar({ items, className = "" }: {
  items: Array<{ label: string; href: string }>;
} & ClassNameProps) {
  return (
    <nav className={`shared-dashboard-sidebar ${className}`} aria-label="Dashboard navigation">
      {items.map((item) => <Link key={item.href} to={item.href}>{item.label}</Link>)}
    </nav>
  );
}
