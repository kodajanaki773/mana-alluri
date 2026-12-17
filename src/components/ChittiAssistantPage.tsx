import { chittiCopy, type ChittiLanguage } from "../i18n/chitti";

export default function ChittiAssistantPage({ language }: { language: ChittiLanguage }) {
  const copy = chittiCopy[language];

  return (
    <main className="chitti-page" id="main-content">
      <header className="chitti-heading">
        <p className="section-kicker">{copy.title}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>
      <div className="chitti-privacy" role="note">
        <p>{copy.privacy}</p>
      </div>
    </main>
  );
}
