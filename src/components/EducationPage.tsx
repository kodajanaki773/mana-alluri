import { useEffect, useMemo, useState } from "react";
import { ExternalLink, GraduationCap, Library, MapPin, Search, School, X } from "lucide-react";
import {
  educationMandalOptions,
  type EducationCategory,
  type InstitutionRecord,
  type ScholarshipRecord,
} from "../data/educationRecords";
import { getAlluriMandalOptions } from "../data/mandalOptions";
import { educationCopy, type EducationLanguage } from "../i18n/education";
import { educationService } from "../services/educationService";
import { usePortalDataRevision } from "../services/liveUpdates";

const institutionIcons = { schools: School, colleges: GraduationCap, hostels: Library };
type EducationDetail =
  | { kind: "institution"; record: InstitutionRecord }
  | { kind: "scholarship"; record: ScholarshipRecord };

export default function EducationPage({ language }: { language: EducationLanguage }) {
  const dataRevision = usePortalDataRevision();
  const copy = educationCopy[language];
  const [category, setCategory] = useState<EducationCategory>("schools");
  const [mandal, setMandal] = useState("");
  const [query, setQuery] = useState("");
  const [institutions, setInstitutions] = useState<InstitutionRecord[]>([]);
  const [scholarships, setScholarships] = useState<ScholarshipRecord[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [detail, setDetail] = useState<EducationDetail | null>(null);
  const isTelugu = language === "te";
  const mandalOptions = useMemo(() => getAlluriMandalOptions(educationMandalOptions), []);

  useEffect(() => {
    let active = true;
    educationService.getEducationRecords()
      .then((records) => {
        if (!active) return;
        setInstitutions(records.institutions);
        setScholarships(records.scholarships);
        setLoadState("ready");
      })
      .catch(() => {
        if (active) setLoadState("error");
      });
    return () => { active = false; };
  }, [dataRevision]);

  useEffect(() => {
    if (!detail) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDetail(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [detail]);

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleInstitutions = useMemo(() => institutions.filter((record) => {
    if (record.category !== category || (mandal && record.mandal !== mandal)) return false;
    if (!normalizedQuery) return true;
    return [
      record.name,
      record.teluguName,
      record.type,
      record.teluguType,
      record.mandal,
      record.location,
      ...record.details,
      ...record.teluguDetails,
    ].some((value) => value.toLocaleLowerCase().includes(normalizedQuery));
  }), [category, institutions, mandal, normalizedQuery]);

  const visibleScholarships = useMemo(() => scholarships.filter((record) => {
    if (mandal && !record.mandals.includes(mandal)) return false;
    if (!normalizedQuery) return true;
    return [
      record.name,
      record.teluguName,
      record.benefit,
      record.teluguBenefit,
      record.eligibility,
      record.teluguEligibility,
      record.sourceName,
      record.teluguSourceName,
    ].some((value) => value.toLocaleLowerCase().includes(normalizedQuery));
  }), [mandal, normalizedQuery, scholarships]);

  const titleOf = (record: InstitutionRecord | ScholarshipRecord) =>
    isTelugu ? record.teluguName : record.name;
  const selectedInstitution = detail?.kind === "institution" ? detail.record : null;
  const selectedScholarship = detail?.kind === "scholarship" ? detail.record : null;

  return (
    <main className="education-page" id="main-content">
      <section className="education-heading" aria-labelledby="education-page-title">
        <h1 id="education-page-title">{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </section>

      <div className="education-tools">
        <label className="education-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
            aria-label={copy.search}
          />
        </label>
        <label>
          <span className="sr-only">{copy.mandalFilter}</span>
          <select value={mandal} onChange={(event) => setMandal(event.target.value)} aria-label={copy.mandalFilter}>
            <option value="">{copy.allMandals}</option>
            {mandalOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
      </div>
      <p className="education-source-notice" role="note">{copy.sourceNotice}</p>

      <section className="institution-section" aria-labelledby="education-institutions-title">
        <h2 id="education-institutions-title">{copy.institutionsTitle}</h2>
        <p>{copy.institutionsHint}</p>
        <div className="education-tabs" role="tablist" aria-label={copy.institutionsTitle}>
          {(Object.keys(institutionIcons) as EducationCategory[]).map((id) => (
            <button
              key={id}
              id={`education-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={category === id}
              aria-controls="education-institution-list"
              className={category === id ? "active" : ""}
              onClick={() => setCategory(id)}
            >
              {copy.tabs[id]}
            </button>
          ))}
        </div>
        {loadState === "loading" ? (
          <p className="education-message" role="status">{copy.loading}</p>
        ) : loadState === "error" ? (
          <p className="education-message" role="alert">{copy.loadError}</p>
        ) : visibleInstitutions.length ? (
          <div className="institution-grid" id="education-institution-list" role="tabpanel" aria-labelledby={`education-tab-${category}`}>
            {visibleInstitutions.map((record) => {
              const Icon = institutionIcons[record.category];
              return (
                <article key={record.id}>
                  <Icon aria-hidden="true" />
                  <span className="education-source-badge">{isTelugu ? "వినియోగదారు అందించినది · ధృవీకరణ అవసరం" : "User-provided · verification needed"}</span>
                  <h3>{titleOf(record)}</h3>
                  <dl>
                    <div><dt>{copy.type}</dt><dd>{isTelugu ? record.teluguType : record.type}</dd></div>
                    <div><dt>{copy.location}</dt><dd><MapPin aria-hidden="true" /> {record.location}</dd></div>
                  </dl>
                  <button className="education-detail-button" type="button" onClick={() => setDetail({ kind: "institution", record })}>
                    {copy.recordDetails}
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="education-message" role="status">{copy.noInstitutions}</p>
        )}
      </section>

      <section className="education-record-section" aria-labelledby="education-scholarships-title">
        <h2 id="education-scholarships-title">{copy.scholarshipsTitle}</h2>
        <p>{copy.scholarshipsHint}</p>
        {loadState === "loading" ? (
          <p className="education-message" role="status">{copy.loading}</p>
        ) : loadState === "error" ? (
          <p className="education-message" role="alert">{copy.loadError}</p>
        ) : visibleScholarships.length ? (
          <div className="education-record-grid">
            {visibleScholarships.map((record) => (
              <article className="education-record" key={record.id}>
                <span className="education-source-badge">{isTelugu ? "వినియోగదారు అందించినది · ధృవీకరణ అవసరం" : "User-provided · verification needed"}</span>
                <h3>{titleOf(record)}</h3>
                <dl>
                  <div><dt>{copy.benefit}</dt><dd>{isTelugu ? record.teluguBenefit : record.benefit}</dd></div>
                  <div><dt>{copy.eligibility}</dt><dd>{isTelugu ? record.teluguEligibility : record.eligibility}</dd></div>
                  <div><dt>{copy.source}</dt><dd>
                    <a href={record.sourceUrl} target="_blank" rel="noopener noreferrer">
                      {isTelugu ? record.teluguSourceName : record.sourceName} <ExternalLink aria-hidden="true" />
                    </a>
                    {record.additionalSource && (
                      <>
                        {" · "}
                        <a href={record.additionalSource.url} target="_blank" rel="noopener noreferrer">
                          {isTelugu ? record.additionalSource.teluguName : record.additionalSource.name} <ExternalLink aria-hidden="true" />
                        </a>
                      </>
                    )}
                  </dd></div>
                </dl>
                <p className="education-provided-date">{copy.suppliedDate}: {record.providedDate}</p>
                <div className="education-record-actions">
                  <a className="education-apply-button" href={record.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {copy.apply} <ExternalLink aria-hidden="true" />
                  </a>
                  <button className="education-detail-button" type="button" onClick={() => setDetail({ kind: "scholarship", record })}>
                    {copy.recordDetails}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="education-message" role="status">{copy.noScholarships}</p>
        )}
      </section>

      {detail && (
        <div className="education-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDetail(null);
        }}>
          <section className="education-modal" role="dialog" aria-modal="true" aria-labelledby="education-modal-title">
            <button className="education-modal-close" type="button" aria-label={copy.close} onClick={() => setDetail(null)}>
              <X aria-hidden="true" />
            </button>
            {selectedInstitution ? (
              <>
                <span className="education-source-badge">{isTelugu ? "వినియోగదారు అందించినది · ధృవీకరణ అవసరం" : "User-provided · verification needed"}</span>
                <h2 id="education-modal-title">{titleOf(selectedInstitution)}</h2>
                <dl>
                  <div><dt>{copy.type}</dt><dd>{isTelugu ? selectedInstitution.teluguType : selectedInstitution.type}</dd></div>
                  <div><dt>{copy.location}</dt><dd>{selectedInstitution.location}</dd></div>
                  <div><dt>{copy.contact}</dt><dd>{copy.contactNotProvided}</dd></div>
                  <div><dt>{copy.details}</dt><dd>{(isTelugu ? selectedInstitution.teluguDetails : selectedInstitution.details).join(" · ")}</dd></div>
                </dl>
              </>
            ) : selectedScholarship ? (
              <>
                <span className="education-source-badge">{isTelugu ? "వినియోగదారు అందించినది · ధృవీకరణ అవసరం" : "User-provided · verification needed"}</span>
                <h2 id="education-modal-title">{titleOf(selectedScholarship)}</h2>
                <dl>
                  <div><dt>{copy.benefit}</dt><dd>{isTelugu ? selectedScholarship.teluguBenefit : selectedScholarship.benefit}</dd></div>
                  <div><dt>{copy.eligibility}</dt><dd>{isTelugu ? selectedScholarship.teluguEligibility : selectedScholarship.eligibility}</dd></div>
                  <div><dt>{copy.source}</dt><dd>
                    <a href={selectedScholarship.sourceUrl} target="_blank" rel="noopener noreferrer">{isTelugu ? selectedScholarship.teluguSourceName : selectedScholarship.sourceName} <ExternalLink aria-hidden="true" /></a>
                    {selectedScholarship.additionalSource && (
                      <>
                        {" · "}
                        <a href={selectedScholarship.additionalSource.url} target="_blank" rel="noopener noreferrer">
                          {isTelugu ? selectedScholarship.additionalSource.teluguName : selectedScholarship.additionalSource.name} <ExternalLink aria-hidden="true" />
                        </a>
                      </>
                    )}
                  </dd></div>
                  <div><dt>{copy.suppliedDate}</dt><dd>{selectedScholarship.providedDate}</dd></div>
                </dl>
                <a className="education-apply-button" href={selectedScholarship.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {copy.apply} <ExternalLink aria-hidden="true" />
                </a>
              </>
            ) : null}
          </section>
        </div>
      )}
    </main>
  );
}
