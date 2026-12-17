import { useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, Contrast, Home } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Header } from "../components/layout/Header";
import { LiveDataNotice } from "../components/shared/LiveDataNotice";
import { SiteFooter } from "../components/layout/SiteFooter";
import { translations, type Language } from "../i18n";

export function SiteLayout({ language, setLanguage, t, children }: {
  language: Language;
  setLanguage: (language: Language) => void;
  t: typeof translations.en;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const isLocalVillagePage = [
    "/my-village",
    "/complaints",
    "/complaints-suggestions",
    "/grievance-registration",
    "/complaint-tracking",
    "/services/village-issues",
  ].includes(normalizedPath);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("large-text", largeText);
    document.body.classList.toggle("high-contrast", highContrast);
  }, [largeText, highContrast]);

  const goBack = () => {
    const historyIndex = window.history.state?.idx;
    if (typeof historyIndex === "number" && historyIndex > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <>
      <a className="skip-link" href="#main-content">{t.skipToContent}</a>
      <Header language={language} setLanguage={setLanguage} t={t} />
      {!isHome && (
        <>
          <div className="site-live-status">
            <LiveDataNotice language={language} localVillage={isLocalVillagePage} />
          </div>
          <Link className="emergency-button" to="/emergency" aria-label={t.emergencyHelp}>
            <AlertTriangle /><span>{t.emergencyHelp}</span>
          </Link>
          <nav className="easy-nav" aria-label={t.easyUse}>
            <button type="button" onClick={goBack}><ArrowLeft /><span>{t.back}</span></button>
            <Link to="/"><Home /><span>{t.home}</span></Link>
          </nav>
        </>
      )}
      {children}
      <SiteFooter language={language} />
      <details className="site-display-tools">
        <summary>{t.easyUse}</summary>
        <div>
          <button type="button" aria-pressed={largeText} onClick={() => setLargeText((value) => !value)}>
            <span aria-hidden="true">A</span>{largeText ? t.standardText : t.largerText}
          </button>
          <button type="button" aria-pressed={highContrast} onClick={() => setHighContrast((value) => !value)}>
            <Contrast aria-hidden="true" />{highContrast ? t.normalContrast : t.highContrast}
          </button>
        </div>
      </details>
    </>
  );
}
