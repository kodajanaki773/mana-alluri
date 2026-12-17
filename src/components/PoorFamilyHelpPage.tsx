import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { poorFamilyHelpCopy, type PoorFamilyLanguage } from "../i18n/poorFamilyHelp";

export default function PoorFamilyHelpPage({ language }: { language: PoorFamilyLanguage }) {
  const copy = poorFamilyHelpCopy[language];

  return (
    <main className="poor-family-page" id="main-content">
      <header className="poor-family-heading">
        <p className="section-kicker">{copy.independentNotice}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <section className="poor-family-notices" aria-label={copy.title}>
        <p>{copy.privacyNotice}</p>
      </section>

      <section className="poor-family-guidance" aria-labelledby="poor-family-documents">
        <article>
          <h2 id="poor-family-documents">{copy.documentGuidanceTitle}</h2>
          <p>{copy.documentGuidance}</p>
        </article>
        <article>
          <h2>{copy.officialHelpTitle}</h2>
          <p>{copy.officialHelpGuidance}</p>
          <Link className="poor-family-centre-link" to="/digital-help-centres">
            {copy.helpCentreLink}<ArrowRight aria-hidden="true" />
          </Link>
        </article>
      </section>
    </main>
  );
}
