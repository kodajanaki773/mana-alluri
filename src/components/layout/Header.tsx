import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronDown, Languages, Lightbulb, Menu, X } from "lucide-react";
import { translations, type Language } from "../../i18n";

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Mana Alluri home">
      <span className="brand-mark" aria-hidden="true"><img src="/images/mana-alluri-logo.png" alt="" /></span>
      <span className="brand-copy">
        <strong>MANA ALLURI</strong>
        <small>{translations.en.portalSubtitle}</small>
        <small lang="te">{translations.te.portalSubtitle}</small>
      </span>
    </Link>
  );
}

function LanguageSelect({ language, setLanguage, t }: {
  language: Language;
  setLanguage: (language: Language) => void;
  t: typeof translations.en;
}) {
  return (
    <label className="language-button" aria-label={t.languageLabel}>
      <Languages aria-hidden="true" />
      <select value={language} onChange={(event) => {
        const value = event.target.value;
        if (value === "te" || value === "en" || value === "hi") setLanguage(value);
      }} aria-label={t.languageLabel}>
        <option value="en">English / తెలుగు</option>
        <option value="te">తెలుగు / English</option>
        <option value="hi">हिन्दी / English</option>
      </select>
    </label>
  );
}

export function Header({ language, setLanguage, t }: {
  language: Language;
  setLanguage: (language: Language) => void;
  t: typeof translations.en;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobileNavigation = () => setMobileOpen(false);

  return (
    <header className="site-header">
      <div className="header-branding">
        <div className="header-branding-inner">
          <Brand />
          <span className="district-seal" aria-label="Government of Andhra Pradesh emblem">
            <img src="/images/ap-government-emblem.png" alt="" />
          </span>
          <div className="header-actions">
            <LanguageSelect language={language} setLanguage={setLanguage} t={t} />
            <Link className="header-auth-link" to="/login">{t.login}</Link>
            <Link className="header-auth-link" to="/register">{t.register}</Link>
            <Link className="quick-assistance" to="/my-village#report-problem"><Lightbulb aria-hidden="true" /><span>Quick Assistance</span></Link>
          </div>
          <button className="mobile-menu-button" type="button" aria-expanded={mobileOpen} aria-controls="mobile-navigation" onClick={() => setMobileOpen((open) => !open)}>
            {mobileOpen ? <X /> : <Menu />}
            <span>{mobileOpen ? t.closeMenu : t.menu}</span>
          </button>
        </div>
      </div>

      <div className="header-navigation">
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>{t.home}</NavLink>
          <NavLink to="/about-district">{t.aboutDistrict}</NavLink>
          <details className="nav-dropdown">
            <summary>{t.servicesMenu}<ChevronDown /></summary>
            <div className="dropdown-panel">
              <Link to="/education">{t.educationScholarships}</Link>
              <Link to="/tribal-support">{t.tribalSupport}</Link>
              <Link to="/agriculture">{t.agriculture}</Link>
              <Link to="/health">{t.health}</Link>
              <Link to="/weather">{t.weather}</Link>
              <Link to="/digital-help-centres">{language === "en" ? "Certificates & Applications" : language === "te" ? "ధృవపత్రాలు & దరఖాస్తులు" : "प्रमाणपत्र और आवेदन"}</Link>
              <Link to="/skills-employment">{t.skillsDevelopment}</Link>
              <Link to="/emergency">{t.emergencyHelp}</Link>
            </div>
          </details>
          <NavLink to="/schemes">{t.schemes}</NavLink>
          <NavLink to="/district-finder">{language === "en" ? "Village Directory" : language === "te" ? "గ్రామాల డైరెక్టరీ" : "गाँव निर्देशिका"}</NavLink>
          <NavLink to="/sports-travel?category=transport">{language === "te" ? "బస్సు సమయాలు" : language === "hi" ? "बस समय" : "Bus Timings"}</NavLink>
          <NavLink to="/news-events">{t.newsEvents}</NavLink>
          <NavLink to="/contact-help">{t.helpCenter}</NavLink>
        </nav>
      </div>

      {mobileOpen && (
        <nav className="mobile-navigation" id="mobile-navigation" aria-label={t.menu}>
          <LanguageSelect language={language} setLanguage={setLanguage} t={t} />
          <Link to="/" onClick={closeMobileNavigation}>{t.home}</Link>
          <Link to="/about-district" onClick={closeMobileNavigation}>{t.aboutDistrict}</Link>
          <details>
            <summary>{t.servicesMenu}<ChevronDown /></summary>
            <Link to="/education" onClick={closeMobileNavigation}>{t.educationScholarships}</Link>
            <Link to="/tribal-support" onClick={closeMobileNavigation}>{t.tribalSupport}</Link>
            <Link to="/agriculture" onClick={closeMobileNavigation}>{t.agriculture}</Link>
            <Link to="/health" onClick={closeMobileNavigation}>{t.health}</Link>
            <Link to="/weather" onClick={closeMobileNavigation}>{t.weather}</Link>
            <Link to="/digital-help-centres" onClick={closeMobileNavigation}>{language === "en" ? "Certificates & Applications" : language === "te" ? "ధృవపత్రాలు & దరఖాస్తులు" : "प्रमाणपत्र और आवेदन"}</Link>
            <Link to="/skills-employment" onClick={closeMobileNavigation}>{t.skillsDevelopment}</Link>
            <Link to="/emergency" onClick={closeMobileNavigation}>{t.emergencyHelp}</Link>
          </details>
          <Link to="/schemes" onClick={closeMobileNavigation}>{t.schemes}</Link>
          <Link to="/district-finder" onClick={closeMobileNavigation}>{language === "en" ? "Village Directory" : language === "te" ? "గ్రామాల డైరెక్టరీ" : "गाँव निर्देशिका"}</Link>
          <Link to="/sports-travel?category=transport" onClick={closeMobileNavigation}>{language === "te" ? "బస్సు సమయాలు" : language === "hi" ? "बस समय" : "Bus Timings"}</Link>
          <Link to="/news-events" onClick={closeMobileNavigation}>{t.newsEvents}</Link>
          <Link to="/contact-help" onClick={closeMobileNavigation}>{t.helpCenter}</Link>
          <div className="mobile-account-actions">
            <Link className="login-button" to="/login" onClick={closeMobileNavigation}>{t.login}</Link>
            <Link className="register-button" to="/register" onClick={closeMobileNavigation}>{t.register}</Link>
            <Link className="quick-assistance" to="/my-village#report-problem" onClick={closeMobileNavigation}><Lightbulb aria-hidden="true" />Quick Assistance</Link>
          </div>
        </nav>
      )}

      <div className="announcement-strip">{t.tagline}</div>
    </header>
  );
}
