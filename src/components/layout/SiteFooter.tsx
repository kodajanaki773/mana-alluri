import { Link } from "react-router-dom";
import { Footer } from "../shared";
import type { Language } from "../../i18n";

const footerCopy: Record<Language, {
  about: string;
  contact: string;
  privacy: string;
  disclaimer: string;
  savedResources: string;
  independentNotice: string;
  navigationLabel: string;
}> = {
  te: {
    about: "మా గురించి",
    contact: "సంప్రదింపు మరియు సహాయం",
    privacy: "గోప్యతా విధానం",
    disclaimer: "నిరాకరణ",
    savedResources: "సేవ్ చేసిన సేవలు",
    independentNotice: "స్వతంత్ర ప్రజా సహాయ వేదిక. ఇది ప్రభుత్వ వెబ్‌సైట్ కాదు.",
    navigationLabel: "దిగువ నావిగేషన్",
  },
  en: {
    about: "About",
    contact: "Contact and Help",
    privacy: "Privacy Policy",
    disclaimer: "Disclaimer",
    savedResources: "Saved resources",
    independentNotice: "Independent public assistance platform. Not a government website.",
    navigationLabel: "Footer navigation",
  },
  hi: {
    about: "हमारे बारे में",
    contact: "संपर्क और सहायता",
    privacy: "गोपनीयता नीति",
    disclaimer: "अस्वीकरण",
    savedResources: "सहेजे गए संसाधन",
    independentNotice: "स्वतंत्र सार्वजनिक सहायता मंच। यह सरकारी वेबसाइट नहीं है।",
    navigationLabel: "पृष्ठ के नीचे के लिंक",
  },
};

export function SiteFooter({ language }: { language: Language }) {
  const copy = footerCopy[language];

  return (
    <Footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-about">
          <strong>Mana Alluri</strong>
          <p>{copy.independentNotice}</p>
        </div>
        <nav className="site-footer-links" aria-label={copy.navigationLabel}>
          <Link to="/about">{copy.about}</Link>
          <Link to="/contact-help">{copy.contact}</Link>
          <Link to="/privacy-policy">{copy.privacy}</Link>
          <Link to="/disclaimer">{copy.disclaimer}</Link>
          <Link to="/saved">{copy.savedResources}</Link>
        </nav>
      </div>
    </Footer>
  );
}
