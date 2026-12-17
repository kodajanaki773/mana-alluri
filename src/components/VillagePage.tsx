import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Droplets,
  ExternalLink,
  HeartPulse,
  Lightbulb,
  RefreshCw,
  Route,
  Search,
  School,
  Trash2,
  X,
} from "lucide-react";
import { villageCopy, type GrievanceStatus, type VillageLanguage } from "../i18n/village";
import { asrMandals, asrVillagesData, type AsrVillageRecord } from "../data/asrVillagesData";
import { findLocalGrievance, listLocalGrievances, localGrievanceChangeEvent, saveLocalGrievance } from "../services/localGrievanceStore";
import type { GrievanceSubmission, PublicGrievance } from "../services/grievanceService";

type InfrastructureCategory = keyof AsrVillageRecord["infrastructure"];

const grievanceCategories = ["Water", "Roads", "Electricity", "Drainage", "Sanitation", "Education", "Health", "Ration/Pension", "Website Feedback", "Other"] as const;
const infrastructureCategories: InfrastructureCategory[] = ["water", "roads", "electricity", "schools", "health", "sanitation"];
const infrastructureIcons = {
  water: Droplets,
  roads: Route,
  electricity: Lightbulb,
  schools: School,
  health: HeartPulse,
  sanitation: Trash2,
};
const issueCategories: Record<InfrastructureCategory, string> = {
  water: "Water",
  roads: "Roads",
  electricity: "Electricity",
  schools: "Education",
  health: "Health",
  sanitation: "Sanitation",
};

function localeFor(language: VillageLanguage): string {
  return language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
}

function formatDate(value: string, language: VillageLanguage): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString(localeFor(language));
}

function villageLabel(village: AsrVillageRecord, language: VillageLanguage): string {
  return language === "te" ? village.villageName.te : village.villageName.en;
}

function mandalLabel(village: AsrVillageRecord, language: VillageLanguage): string {
  return language === "te" ? village.mandal.te : village.mandal.en;
}

function newGrievanceForm(village: AsrVillageRecord): GrievanceSubmission {
  return {
    reporterName: "",
    category: "",
    title: "",
    mandal: village.mandal.en,
    village: village.villageName.en,
    description: "",
    contact: "",
    images: [],
  };
}

export default function VillagePage({ language }: { language: VillageLanguage }) {
  const copy = villageCopy[language];
  const firstVillage = asrVillagesData[0];
  const [selectedMandal, setSelectedMandal] = useState(firstVillage.mandal.en);
  const [selectedVillageId, setSelectedVillageId] = useState(firstVillage.id);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [activeInfrastructure, setActiveInfrastructure] = useState<InfrastructureCategory | null>(null);
  const [form, setForm] = useState<GrievanceSubmission>(() => newGrievanceForm(firstVillage));
  const [localGrievances, setLocalGrievances] = useState<PublicGrievance[]>([]);
  const [localStorageError, setLocalStorageError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submissionReference, setSubmissionReference] = useState("");
  const [trackingReference, setTrackingReference] = useState("");
  const [trackingError, setTrackingError] = useState("");
  const [trackedGrievance, setTrackedGrievance] = useState<PublicGrievance | null>(null);
  const [dashboardIssueTitle, setDashboardIssueTitle] = useState("");
  const [dashboardIssueDescription, setDashboardIssueDescription] = useState("");
  const [dashboardIssueContact, setDashboardIssueContact] = useState("");
  const [dashboardIssueReference, setDashboardIssueReference] = useState("");
  const [dashboardIssueError, setDashboardIssueError] = useState("");
  const [imageInputKey, setImageInputKey] = useState(0);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [toast, setToast] = useState("");

  const selectedVillage = asrVillagesData.find((village) => village.id === selectedVillageId) ?? firstVillage;
  const mandalVillages = asrVillagesData.filter((village) => village.mandal.en === selectedMandal);
  const selectedInfrastructure = activeInfrastructure ? selectedVillage.infrastructure[activeInfrastructure] : null;

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (query.length < 2) return [];
    return asrVillagesData.filter((village) => [
      village.mandal.en,
      village.mandal.te,
      village.gpName.en,
      village.gpName.te,
      village.gpCode,
      village.villageName.en,
      village.villageName.te,
      village.villageCode,
    ].some((value) => value.toLocaleLowerCase().includes(query)));
  }, [searchQuery]);

  const reloadGrievances = () => {
    try {
      setLocalGrievances(listLocalGrievances());
      setLocalStorageError("");
      return true;
    } catch (error) {
      setLocalStorageError(error instanceof Error ? error.message : copy.localStorageError);
      return false;
    }
  };

  useEffect(() => {
    reloadGrievances();
    const onLocalChange = () => reloadGrievances();
    window.addEventListener(localGrievanceChangeEvent, onLocalChange);
    window.addEventListener("storage", onLocalChange);
    return () => {
      window.removeEventListener(localGrievanceChangeEvent, onLocalChange);
      window.removeEventListener("storage", onLocalChange);
    };
  }, []);

  useEffect(() => {
    const previews = (form.images ?? []).map((image) => URL.createObjectURL(image));
    setImagePreviews(previews);
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview));
  }, [form.images]);

  useEffect(() => {
    if (window.location.hash === "#report-problem") {
      document.getElementById("report-problem")?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    if (!activeInfrastructure) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveInfrastructure(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activeInfrastructure]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selectVillage = (village: AsrVillageRecord) => {
    setSelectedMandal(village.mandal.en);
    setSelectedVillageId(village.id);
    setForm((current) => ({ ...current, mandal: village.mandal.en, village: village.villageName.en }));
    setSearchMessage(copy.localSearchSelected);
  };

  const selectMandal = (mandal: string) => {
    const firstMandalVillage = asrVillagesData.find((village) => village.mandal.en === mandal);
    if (!firstMandalVillage) return;
    setSelectedMandal(mandal);
    setSelectedVillageId(firstMandalVillage.id);
    setForm((current) => ({ ...current, mandal, village: firstMandalVillage.villageName.en }));
    setSearchMessage("");
  };

  const handleLocalSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!searchResults.length) {
      setSearchMessage(copy.localSearchEmpty);
      return;
    }
    selectVillage(searchResults[0]);
  };

  const handleRefresh = () => {
    const refreshed = reloadGrievances();
    setSearchQuery("");
    setSearchMessage("");
    setToast(refreshed ? copy.updated : copy.localStorageError);
  };

  const saveComplaint = (submission: GrievanceSubmission): PublicGrievance | null => {
    try {
      const saved = saveLocalGrievance(submission);
      setLocalGrievances(listLocalGrievances());
      setLocalStorageError("");
      return saved;
    } catch (error) {
      setLocalStorageError(error instanceof Error ? error.message : copy.localStorageError);
      return null;
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFormError("");
    setSubmissionReference("");
    const saved = saveComplaint(form);
    if (saved) {
      setSubmissionReference(saved.reference);
      setForm(newGrievanceForm(selectedVillage));
      setImageInputKey((value) => value + 1);
    } else {
      setFormError(copy.submitError);
    }
    setSubmitting(false);
  };

  const handleTrack = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTrackingError("");
    const grievance = findLocalGrievance(trackingReference);
    if (!grievance) {
      setTrackedGrievance(null);
      setTrackingError(copy.trackingError);
      return;
    }
    setTrackedGrievance(grievance);
  };

  const handleDashboardIssueSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeInfrastructure) return;
    setDashboardIssueError("");
    setDashboardIssueReference("");
    const saved = saveComplaint({
      reporterName: form.reporterName,
      category: issueCategories[activeInfrastructure],
      title: dashboardIssueTitle.trim(),
      mandal: selectedVillage.mandal.en,
      village: selectedVillage.villageName.en,
      description: dashboardIssueDescription.trim(),
      contact: dashboardIssueContact.trim(),
    });
    if (!saved) {
      setDashboardIssueError(copy.submitError);
      return;
    }
    setDashboardIssueReference(saved.reference);
    setDashboardIssueTitle("");
    setDashboardIssueDescription("");
    setDashboardIssueContact("");
  };

  const handleImagesChange = (files: FileList | null) => {
    const selected = Array.from(files ?? []);
    if (selected.length > 3 || selected.some((file) =>
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024,
    )) {
      setFormError(copy.attachmentHint);
      setForm((current) => ({ ...current, images: [] }));
      setImageInputKey((value) => value + 1);
      return;
    }
    setFormError("");
    setForm((current) => ({ ...current, images: selected }));
  };

  const statusLabel = (status: GrievanceStatus) => copy.statusLabels[status];

  return (
    <main className="village-page" id="main-content">
      <header className="village-heading">
        <p className="section-kicker">{copy.independentNotice}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <section className="village-location-panel" aria-labelledby="village-location-heading">
        <div className="village-location-heading">
          <div>
            <h2 id="village-location-heading">{copy.placeHeading}</h2>
            <p>{copy.dashboardLocationsNote}</p>
          </div>
          <button type="button" onClick={handleRefresh}>
            <RefreshCw aria-hidden="true" />
            {copy.refresh}
          </button>
        </div>
        {toast && <p className="village-local-toast" role="status">{toast}</p>}
        <p className="village-local-directory-badge" role="status">{copy.localDirectoryBadge}</p>
        <p className="village-dashboard-sample-notice">{copy.demoDataNotice}</p>

        <div className="village-dashboard-location-selectors">
          <label className="village-location-select">
            <span>{copy.mandal}</span>
            <select value={selectedMandal} onChange={(event) => selectMandal(event.target.value)}>
              {asrMandals.map((mandal) => (
                <option key={mandal.en} value={mandal.en}>
                  {language === "te" ? mandal.te : mandal.en}
                </option>
              ))}
            </select>
          </label>
          <label className="village-location-select">
            <span>{copy.village}</span>
            <select value={selectedVillageId} onChange={(event) => {
              const village = mandalVillages.find((record) => record.id === event.target.value);
              if (village) selectVillage(village);
            }}>
              {mandalVillages.map((village) => (
                <option key={village.id} value={village.id}>
                  {villageLabel(village, language)} · {village.gpCode} · {village.villageCode}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="village-location-select village-verified-directory-select">
          <span>{copy.verifiedDirectorySelect}</span>
          <select value={selectedVillageId} onChange={(event) => {
            const village = mandalVillages.find((record) => record.id === event.target.value);
            if (village) selectVillage(village);
          }}>
            {mandalVillages.map((village) => (
              <option key={village.id} value={village.id}>
                {villageLabel(village, language)} · {village.gpName[language === "te" ? "te" : "en"]} · {village.gpCode} · {village.villageCode}
              </option>
            ))}
          </select>
        </label>

        <form className="village-location-search" onSubmit={handleLocalSearch}>
          <label htmlFor="village-place-search">
            {copy.placeSearch}
            <small>{copy.localSearchHint}</small>
          </label>
          <div>
            <input
              id="village-place-search"
              value={searchQuery}
              maxLength={100}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setSearchMessage("");
              }}
            />
            <button type="submit">
              <Search aria-hidden="true" />
              {copy.searchPlaces}
            </button>
          </div>
        </form>
        {searchMessage && <p className="village-status" role="status">{searchMessage}</p>}
        {searchQuery.trim().length >= 2 && (
          searchResults.length ? (
            <ul className="village-location-results">
              {searchResults.map((village) => (
                <li key={village.id}>
                  <div>
                    <strong>{villageLabel(village, language)}</strong>
                    <span>{mandalLabel(village, language)} · {village.gpName[language === "te" ? "te" : "en"]} · {village.gpCode} · {village.villageCode}</span>
                  </div>
                  <button type="button" onClick={() => selectVillage(village)}>{copy.usePlace}</button>
                </li>
              ))}
            </ul>
          ) : <p className="village-empty">{copy.localSearchEmpty}</p>
        )}
      </section>

      <section className="village-selected-record" aria-label={villageLabel(selectedVillage, language)}>
        <div>
          <h2>{villageLabel(selectedVillage, language)}</h2>
          <p>{mandalLabel(selectedVillage, language)} · {copy.gpName}: {selectedVillage.gpName[language === "te" ? "te" : "en"]}</p>
          <dl>
            <div><dt>{copy.gpCode}</dt><dd>{selectedVillage.gpCode}</dd></div>
            <div><dt>{copy.villageCode}</dt><dd>{selectedVillage.villageCode}</dd></div>
            <div><dt>{copy.secretaryName}</dt><dd>{selectedVillage.secretaryName}</dd></div>
            <div>
              <dt>{copy.secretaryPhone}</dt>
              <dd>
                {selectedVillage.secretaryPhone
                  ? <a href={`tel:${selectedVillage.secretaryPhone}`}>{selectedVillage.secretaryPhone}</a>
                  : copy.contactUnavailable}
              </dd>
            </div>
          </dl>
          <p className="village-dashboard-sample-notice">{copy.demoDataNotice}</p>
        </div>
      </section>

      <section className="village-dashboard" aria-labelledby="village-dashboard-heading">
        <h2 id="village-dashboard-heading">{copy.dashboard}</h2>
        <p className="village-dashboard-context">
          {copy.locationContext}: <strong>{villageLabel(selectedVillage, language)}, {mandalLabel(selectedVillage, language)}</strong>
          {" · "}{copy.gpCode}: <strong>{selectedVillage.gpCode}</strong>
          {" · "}{copy.villageCode}: <strong>{selectedVillage.villageCode}</strong>
        </p>
        <p className="village-dashboard-sample-notice">{copy.dashboardSampleNotice}</p>
        <div className="village-dashboard-grid">
          {infrastructureCategories.map((category) => {
            const Icon = infrastructureIcons[category];
            const infrastructure = selectedVillage.infrastructure[category];
            return (
              <button
                type="button"
                className="village-dashboard-card"
                key={category}
                onClick={() => {
                  setActiveInfrastructure(category);
                  setDashboardIssueReference("");
                  setDashboardIssueError("");
                }}
                aria-haspopup="dialog"
              >
                <Icon aria-hidden="true" />
                <span className="village-dashboard-card-title">{copy.dashboardItems[category]}</span>
                <span className="village-dashboard-card-summary">
                  {language === "te" ? infrastructure.teluguSummary : infrastructure.summary}
                </span>
                <span className="village-dashboard-card-badge">{copy.sampleDataBadge}</span>
                <span className="village-dashboard-card-action">{copy.viewDetails} <ArrowRight aria-hidden="true" /></span>
              </button>
            );
          })}
        </div>
      </section>

      {activeInfrastructure && selectedInfrastructure && (
        <div
          className="village-detail-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveInfrastructure(null);
          }}
        >
          <section className="village-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="village-detail-title">
            <div className="village-detail-heading">
              <div>
                <p>{villageLabel(selectedVillage, language)} · {selectedVillage.gpCode} · {selectedVillage.villageCode}</p>
                <h2 id="village-detail-title">{copy.dashboardItems[activeInfrastructure]}</h2>
              </div>
              <button type="button" className="village-detail-close" aria-label={copy.closeDetails} onClick={() => setActiveInfrastructure(null)}>
                <X aria-hidden="true" />
              </button>
            </div>
            <p className="village-dashboard-sample-notice">{copy.demoDataNotice}</p>
            <dl className="village-detail-list">
              {selectedInfrastructure.details.map((detail) => (
                <div key={detail.label}>
                  <dt>{language === "te" ? detail.teluguLabel : detail.label}</dt>
                  <dd>{language === "te" ? detail.teluguValue : detail.value}</dd>
                </div>
              ))}
            </dl>
            <div className="village-quick-report">
              <h3>{copy.reportIssue}</h3>
              <p>{copy.localOnlyDisclosure}</p>
              <form onSubmit={handleDashboardIssueSubmit}>
                <label>
                  <span>{copy.complaintTitle}</span>
                  <input value={dashboardIssueTitle} onChange={(event) => setDashboardIssueTitle(event.target.value)} maxLength={120} required />
                </label>
                <label>
                  <span>{copy.description}</span>
                  <textarea value={dashboardIssueDescription} onChange={(event) => setDashboardIssueDescription(event.target.value)} maxLength={2000} required />
                </label>
                <label>
                  <span>{copy.contact}</span>
                  <input type="tel" value={dashboardIssueContact} onChange={(event) => setDashboardIssueContact(event.target.value)} maxLength={30} />
                </label>
                {dashboardIssueError && <p className="grievance-error" role="alert">{dashboardIssueError}</p>}
                {dashboardIssueReference && (
                  <p className="village-quick-report-success" role="status">
                    {copy.localSavedDisclosure} {copy.reference}: <strong>{dashboardIssueReference}</strong>
                  </p>
                )}
                <button type="submit">{copy.reportIssue}</button>
              </form>
            </div>
          </section>
        </div>
      )}

      <section className="village-forms-layout" id="report-problem" aria-label={copy.reportProblem}>
        <article className="village-report-form">
          <h2>{copy.reportProblem}</h2>
          <p>{copy.localOnlyDisclosure}</p>
          {localStorageError && <p className="grievance-error" role="alert">{localStorageError}</p>}
          <form onSubmit={handleSubmit}>
            <label>
              {copy.fullName}
              <input required maxLength={100} autoComplete="name" value={form.reporterName ?? ""} onChange={(event) => setForm((current) => ({ ...current, reporterName: event.target.value }))} />
            </label>
            <label>
              {copy.category}
              <select required value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}>
                <option value="">{copy.chooseCategory}</option>
                {grievanceCategories.map((category) => <option key={category} value={category}>{copy.categories[category]}</option>)}
              </select>
            </label>
            <label>
              {copy.complaintTitle}
              <input required maxLength={120} value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} />
            </label>
            <label>
              {copy.mandal}
              <select value={form.mandal} onChange={(event) => {
                const village = asrVillagesData.find((record) => record.mandal.en === event.target.value);
                if (village) selectMandal(village.mandal.en);
              }}>
                {asrMandals.map((mandal) => <option key={mandal.en} value={mandal.en}>{language === "te" ? mandal.te : mandal.en}</option>)}
              </select>
            </label>
            <label>
              {copy.village}
              <select value={selectedVillageId} onChange={(event) => {
                const village = mandalVillages.find((record) => record.id === event.target.value);
                if (village) selectVillage(village);
              }}>
                {mandalVillages.map((village) => <option key={village.id} value={village.id}>{villageLabel(village, language)}</option>)}
              </select>
            </label>
            <label>
              {copy.description}
              <textarea required maxLength={2000} rows={5} aria-describedby="grievance-description-hint" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
              <small id="grievance-description-hint">{copy.descriptionHint}</small>
            </label>
            <label>
              {copy.attachments}
              <input key={imageInputKey} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => handleImagesChange(event.target.files)} />
              <small>{copy.attachmentHint}</small>
              {imagePreviews.length > 0 && (
                <div className="grievance-image-previews" aria-label={copy.attachments}>
                  {(form.images ?? []).map((image, index) => (
                    <figure key={`${image.name}-${index}`}>
                      <img src={imagePreviews[index]} alt={image.name} />
                      <figcaption>{image.name}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </label>
            <label>
              {copy.contact}
              <input type="tel" required maxLength={30} autoComplete="tel" value={form.contact} onChange={(event) => setForm((current) => ({ ...current, contact: event.target.value }))} />
              <small>{copy.contactOptional}</small>
            </label>
            {formError && <p className="grievance-error" role="alert">{formError}</p>}
            <button type="submit" disabled={submitting}>{submitting ? copy.submitting : copy.submitComplaint}</button>
          </form>
          {submissionReference && (
            <div className="grievance-confirmation" role="status">
              <p>{copy.localSavedDisclosure}</p>
              <p><strong>{copy.reference}:</strong> <code>{submissionReference}</code></p>
              <p>{copy.saveReference}</p>
            </div>
          )}
        </article>

        <article className="village-tracking">
          <h2>{copy.trackingTitle}</h2>
          <p>{copy.localOnlyDisclosure}</p>
          <form onSubmit={handleTrack}>
            <label>
              {copy.trackReference}
              <input required maxLength={40} autoComplete="off" value={trackingReference} onChange={(event) => setTrackingReference(event.target.value)} />
            </label>
            {trackingError && <p className="grievance-error" role="alert">{trackingError}</p>}
            <button type="submit">{copy.trackComplaint}</button>
          </form>
          {trackedGrievance && (
            <div className="grievance-tracking-result" role="status">
              <p className="grievance-local-notice">{copy.localSavedDisclosure}</p>
              <p><strong>{copy.reference}:</strong> <code>{trackedGrievance.reference}</code></p>
              <p><strong>{copy.status}:</strong> {copy.statusLabels[trackedGrievance.status]}</p>
              <p><strong>{copy.submittedAt}:</strong> {formatDate(trackedGrievance.submittedAt, language)}</p>
              <h3>{copy.statusHistory}</h3>
              <ol>
                {trackedGrievance.statusHistory.map((item, index) => (
                  <li key={`${item.createdAt}-${index}`}>
                    <strong>{statusLabel(item.status)}</strong>
                    <span>{formatDate(item.createdAt, language)}</span>
                    <p>{item.message}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <div className="village-local-grievance-list">
            <h3>{copy.savedReportsTitle} ({localGrievances.length})</h3>
            {localGrievances.length ? (
              <ul>
                {localGrievances.map((grievance) => (
                  <li key={grievance.reference}>
                    <div>
                      <strong>{grievance.title}</strong>
                      <span>{grievance.village}, {grievance.mandal} · {formatDate(grievance.submittedAt, language)}</span>
                      <code>{grievance.reference}</code>
                    </div>
                    <button type="button" onClick={() => {
                      setTrackingReference(grievance.reference);
                      setTrackedGrievance(grievance);
                      setTrackingError("");
                    }}>
                      {copy.trackComplaint}
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p>{copy.noSavedReports}</p>}
          </div>
        </article>
      </section>

      <section className="village-official-channels" aria-labelledby="village-official-channels-heading">
        <h2 id="village-official-channels-heading">{copy.officialChannels}</h2>
        <p>{copy.officialChannelNote}</p>
        <a href="https://pgportal.gov.in/" target="_blank" rel="noreferrer">
          {copy.officialChannelLink} <ExternalLink aria-hidden="true" />
        </a>
      </section>
    </main>
  );
}
