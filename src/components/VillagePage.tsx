import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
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
import { getGrievanceError, grievanceService, type GrievanceSubmission, type PublicGrievance } from "../services/grievanceService";
import {
  getVillageError,
  villageService,
  type GramPanchayatRecord,
  type MandalRecord,
  type VillageDashboard,
  type VillageRecord,
} from "../services/villageService";
import { usePortalDataRevision } from "../services/liveUpdates";
import { alluriDistrictName } from "../data/alluriMandals";

type InfrastructureCategory = "water" | "roads" | "electricity" | "schools" | "health" | "sanitation";

const grievanceCategories = ["Water", "Roads", "Electricity", "Drainage", "Sanitation", "Education", "Health", "Ration/Pension", "Website Feedback", "Other"] as const;
const infrastructureCategories: InfrastructureCategory[] = ["water", "roads", "electricity", "schools", "health", "sanitation"];
const serviceCategories: Record<InfrastructureCategory, string> = {
  water: "Water",
  roads: "Roads",
  electricity: "Electricity",
  schools: "School",
  health: "Health",
  sanitation: "Sanitation",
};
const infrastructureAliases: Record<InfrastructureCategory, string[]> = {
  water: ["water", "drinking water"],
  roads: ["road", "connectivity"],
  electricity: ["electricity", "power", "street light"],
  schools: ["school", "education"],
  health: ["health", "hospital", "phc"],
  sanitation: ["sanitation", "drainage", "waste"],
};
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

function villageLabel(village: VillageRecord, language: VillageLanguage): string {
  return language === "te" ? village.teluguName || village.name : village.name;
}

function mandalLabel(village: VillageRecord): string {
  return village.mandal;
}

function newGrievanceForm(): GrievanceSubmission {
  return {
    reporterName: "",
    category: "",
    title: "",
    district: "",
    mandal: "",
    gramPanchayat: "",
    village: "",
    description: "",
    contact: "",
    images: [],
  };
}

function getInfrastructureItems(dashboard: VillageDashboard | null, category: InfrastructureCategory) {
  if (!dashboard) return [];
  const matches = (value: string) => {
    const normalized = value.toLocaleLowerCase();
    return infrastructureAliases[category].some((alias) => normalized.includes(alias));
  };
  return [
    ...dashboard.services
      .filter((record) => record.category === serviceCategories[category] || matches(record.category))
      .map((record) => ({
        id: record.id,
        name: record.name,
        details: record.details,
        sourceName: record.sourceName,
        sourceLink: record.sourceLink,
      })),
    ...dashboard.projects
      .filter((record) => matches(record.category))
      .map((record) => ({
        id: record.id,
        name: record.name,
        details: [
          record.location,
          record.projectStatus,
          record.progressPercent === undefined ? "" : `${record.progressPercent}%`,
        ].filter(Boolean).join(" · "),
        sourceName: record.sourceName,
        sourceLink: record.sourceLink,
      })),
    ...dashboard.reports
      .filter((record) => matches(record.category))
      .map((record) => ({
        id: record.id,
        name: record.title,
        details: record.description,
        sourceName: record.sourceName,
        sourceLink: record.sourceLink,
      })),
  ];
}

export default function VillagePage({ language }: { language: VillageLanguage }) {
  const { facility } = useParams<{ facility?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const routeVillageId = new URLSearchParams(location.search).get("villageId") ?? "";
  const dataRevision = usePortalDataRevision();
  const copy = villageCopy[language];
  const [villages, setVillages] = useState<VillageRecord[]>([]);
  const [mandalRecords, setMandalRecords] = useState<MandalRecord[]>([]);
  const [gramPanchayatRecords, setGramPanchayatRecords] = useState<GramPanchayatRecord[]>([]);
  const [directoryLoading, setDirectoryLoading] = useState(true);
  const [mandalVillagesLoading, setMandalVillagesLoading] = useState(false);
  const [directoryError, setDirectoryError] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState(alluriDistrictName);
  const [selectedMandal, setSelectedMandal] = useState("");
  const [selectedGramPanchayat, setSelectedGramPanchayat] = useState("");
  const [selectedVillageId, setSelectedVillageId] = useState("");
  const [dashboard, setDashboard] = useState<VillageDashboard | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<VillageRecord[]>([]);
  const [searchMandalResults, setSearchMandalResults] = useState<MandalRecord[]>([]);
  const [searchGramPanchayatResults, setSearchGramPanchayatResults] = useState<GramPanchayatRecord[]>([]);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchMessage, setSearchMessage] = useState("");
  const [activeInfrastructure, setActiveInfrastructure] = useState<InfrastructureCategory | null>(null);
  const [facilitySearch, setFacilitySearch] = useState("");
  const [form, setForm] = useState<GrievanceSubmission>(() => newGrievanceForm());
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [tracking, setTracking] = useState(false);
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

  const districts = [alluriDistrictName];
  const mandals = mandalRecords;
  const selectedMandalRecord = mandals.find((mandal) => mandal.name === selectedMandal) ?? null;
  const mandalVillages = villages;
  const gramPanchayats = gramPanchayatRecords.length
    ? gramPanchayatRecords.map((record) => record.name)
    : [...new Set(mandalVillages.flatMap((village) => village.gramPanchayat ? [village.gramPanchayat] : []))].sort();
  const selectedGpVillages = mandalVillages.filter((village) =>
    (village.gramPanchayat ?? "").toLocaleLowerCase() === selectedGramPanchayat.toLocaleLowerCase(),
  );
  const selectedVillage = villages.find((village) => village.id === selectedVillageId) ?? null;
  const villageDashboardPath = `/my-village${selectedVillage ? `?villageId=${encodeURIComponent(selectedVillage.id)}` : ""}`;
  const selectedVillageQuery = selectedVillage ? `?villageId=${encodeURIComponent(selectedVillage.id)}` : "";
  const selectedInfrastructure = useMemo(
    () => activeInfrastructure ? getInfrastructureItems(dashboard, activeInfrastructure) : [],
    [activeInfrastructure, dashboard],
  );
  const filteredInfrastructure = useMemo(() => {
    const query = facilitySearch.trim().toLocaleLowerCase();
    if (!query) return selectedInfrastructure;
    return selectedInfrastructure.filter((item) =>
      [item.name, item.details].some((value) => value.toLocaleLowerCase().includes(query)),
    );
  }, [facilitySearch, selectedInfrastructure]);

  useEffect(() => {
    if (!facility) {
      setActiveInfrastructure(null);
      return;
    }
    const category = infrastructureCategories.find((item) => item === facility);
    if (category) {
      setActiveInfrastructure(category);
      setFacilitySearch("");
      return;
    }
    navigate(villageDashboardPath, { replace: true });
  }, [facility, navigate, villageDashboardPath]);

  useEffect(() => {
    const controller = new AbortController();
    setDirectoryLoading(true);
    setDirectoryError("");
    villageService.listMandals("", controller.signal)
      .then(async (items) => {
        if (items.length !== 11) throw new Error("The API must return all 11 district mandals.");
        setMandalRecords(items);
        setSelectedDistrict(alluriDistrictName);
        let routeVillage: VillageRecord | null = null;
        if (routeVillageId) {
          try {
            routeVillage = await villageService.getVillage(routeVillageId, controller.signal);
          } catch (error) {
            if (!controller.signal.aborted) setDirectoryError(getVillageError(error, copy.directoryUnavailable));
          }
        }
        if (controller.signal.aborted) return;
        const routeMandal = routeVillage && items.find((mandal) => mandal.name === routeVillage?.mandal);
        setSelectedMandal((current) => routeMandal?.name
          ?? (items.some((mandal) => mandal.name === current) ? current : items[0].name));
        if (routeVillage && routeMandal) {
          setSelectedGramPanchayat(routeVillage.gramPanchayat ?? "");
          setSelectedVillageId(routeVillage.id);
          setForm((current) => ({
            ...current,
            district: routeVillage.district,
            mandal: routeVillage.mandal,
            gramPanchayat: routeVillage.gramPanchayat ?? "",
            village: routeVillage.name,
          }));
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setDirectoryError(getVillageError(error, copy.directoryUnavailable));
      })
      .finally(() => {
        if (!controller.signal.aborted) setDirectoryLoading(false);
      });
    return () => controller.abort();
  }, [dataRevision, routeVillageId, copy.directoryUnavailable]);

  useEffect(() => {
    if (!selectedMandalRecord) return;
    const controller = new AbortController();
    setMandalVillagesLoading(true);
    setVillages([]);
    setGramPanchayatRecords([]);
    setDirectoryError("");
    Promise.all([
      villageService.listMandalVillages(selectedMandalRecord.key, controller.signal, true),
      villageService.listMandalGramPanchayats(selectedMandalRecord.key, controller.signal),
    ])
      .then(([items, gramPanchayatItems]) => {
        if (controller.signal.aborted) return;
        setVillages(items);
        setGramPanchayatRecords(gramPanchayatItems);
        setSelectedGramPanchayat((current) => {
          const currentName = current.toLocaleLowerCase();
          if (gramPanchayatItems.some((record) => record.name.toLocaleLowerCase() === currentName)) return current;
          const villageGp = items.find((village) =>
            village.gramPanchayat?.toLocaleLowerCase() === currentName,
          )?.gramPanchayat;
          return villageGp ?? items.find((village) => village.gramPanchayat)?.gramPanchayat
            ?? gramPanchayatItems[0]?.name ?? "";
        });
        setSelectedVillageId((current) => items.some((village) => village.id === current) ? current : "");
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setDirectoryError(getVillageError(error, copy.directoryUnavailable));
      })
      .finally(() => {
        if (!controller.signal.aborted) setMandalVillagesLoading(false);
      });
    return () => controller.abort();
  }, [selectedMandalRecord?.key, dataRevision, copy.directoryUnavailable]);

  useEffect(() => {
    if (!selectedVillageId || selectedVillage?.status !== "Verified") {
      setDashboard(null);
      setDashboardError("");
      setDashboardLoading(false);
      return;
    }
    const controller = new AbortController();
    setDashboardLoading(true);
    setDashboardError("");
    villageService.getDashboard(selectedVillageId, controller.signal)
      .then((record) => setDashboard(record))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setDashboard(null);
          setDashboardError(getVillageError(error, copy.dashboardError));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDashboardLoading(false);
      });
    return () => controller.abort();
  }, [selectedVillageId, selectedVillage?.status, dataRevision, copy.dashboardError]);

  useEffect(() => {
    if (!trackedGrievance?.reference) return;
    let active = true;
    void grievanceService.track(trackedGrievance.reference)
      .then((record) => { if (active) setTrackedGrievance(record); })
      .catch((error: unknown) => {
        if (!active) return;
        setTrackedGrievance(null);
        setTrackingError(getGrievanceError(error, copy.trackingError));
      });
    return () => { active = false; };
  }, [trackedGrievance?.reference, dataRevision, copy.trackingError]);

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
      if (event.key === "Escape") navigate(villageDashboardPath);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activeInfrastructure, navigate, villageDashboardPath]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selectVillage = (village: VillageRecord) => {
    setSelectedDistrict(village.district);
    setSelectedMandal(village.mandal);
    setSelectedGramPanchayat(village.gramPanchayat ?? "");
    setSelectedVillageId(village.id);
    setForm((current) => ({
      ...current,
      district: village.district,
      mandal: village.mandal,
      gramPanchayat: village.gramPanchayat ?? "",
      village: village.name,
    }));
    if (facility) {
      const selectedVillageQuery = village.status === "Verified"
        ? `?villageId=${encodeURIComponent(village.id)}`
        : "";
      navigate(`/my-village/${facility}${selectedVillageQuery}`, { replace: true });
    }
    setSearchMessage(village.status === "Verified"
      ? `${copy.localSearchSelected} ${copy.verifiedRecordLabel}.`
      : `${copy.localSearchSelected} ${copy.unverifiedRecordLabel}.`);
  };

  const selectDistrict = (district: string) => {
    setSelectedDistrict(district);
  };

  const selectMandal = (mandal: string) => {
    if (!mandalRecords.some((record) => record.name === mandal)) return;
    setSelectedDistrict(alluriDistrictName);
    setSelectedMandal(mandal);
    setSelectedGramPanchayat("");
    setGramPanchayatRecords([]);
    setVillages([]);
    setSelectedVillageId("");
    setDashboard(null);
    setSearchMessage("");
    setForm((current) => ({
      ...current,
      district: alluriDistrictName,
      mandal,
      gramPanchayat: "",
      village: "",
    }));
    navigate(facility ? `/my-village/${facility}` : "/my-village", { replace: true });
  };

  const selectGramPanchayat = (gramPanchayat: string) => {
    const firstVillage = mandalVillages.find((village) =>
      (village.gramPanchayat ?? "").toLocaleLowerCase() === gramPanchayat.toLocaleLowerCase(),
    );
    if (firstVillage) {
      selectVillage(firstVillage);
      return;
    }
    setSelectedGramPanchayat(gramPanchayat);
    setSelectedVillageId("");
    setDashboard(null);
    setForm((current) => ({ ...current, gramPanchayat, village: "" }));
  };

  const selectGramPanchayatRecord = (record: GramPanchayatRecord) => {
    const mandal = mandalRecords.find((item) => item.key === record.mandalKey);
    if (!mandal) return;
    if (mandal.key === selectedMandalRecord?.key) {
      selectGramPanchayat(record.name);
      return;
    }
    setSelectedDistrict(alluriDistrictName);
    setSelectedMandal(mandal.name);
    setSelectedGramPanchayat(record.name);
    setSelectedVillageId("");
    setDashboard(null);
    setForm((current) => ({
      ...current,
      district: alluriDistrictName,
      mandal: mandal.name,
      gramPanchayat: record.name,
      village: "",
    }));
    navigate(facility ? `/my-village/${facility}` : "/my-village", { replace: true });
  };

  const handleLocalSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (query.length < 2) {
      setSearchMessage(copy.localSearchEmpty);
      return;
    }
    setSearchLoading(true);
    setSearchMessage("");
    setSearchPerformed(false);
    try {
      const [matchingMandals, matchingVillages, matchingGramPanchayats] = await Promise.all([
        villageService.listMandals(query),
        villageService.searchVillages(query, undefined, true),
        villageService.searchGramPanchayats(query),
      ]);
      setSearchMandalResults(matchingMandals);
      setSearchResults(matchingVillages);
      setSearchGramPanchayatResults(matchingGramPanchayats);
      setSearchPerformed(true);
      if (!matchingMandals.length && !matchingVillages.length && !matchingGramPanchayats.length) {
        setSearchMessage(copy.localSearchEmpty);
      }
    } catch (error) {
      setSearchMessage(getVillageError(error, copy.directoryUnavailable));
      setSearchMandalResults([]);
      setSearchResults([]);
      setSearchGramPanchayatResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleRefresh = async () => {
    setDirectoryLoading(true);
    setSearchQuery("");
    setSearchResults([]);
    setSearchMandalResults([]);
    setSearchGramPanchayatResults([]);
    setSearchPerformed(false);
    setSearchMessage("");
    setDirectoryError("");
    try {
      const items = await villageService.listMandals();
      if (items.length !== 11) throw new Error("The API must return all 11 district mandals.");
      setMandalRecords(items);
      const currentMandal = items.find((mandal) => mandal.name === selectedMandal) ?? items[0];
      setSelectedMandal(currentMandal.name);
      const [villageItems, gramPanchayatItems] = await Promise.all([
        villageService.listMandalVillages(currentMandal.key, undefined, true),
        villageService.listMandalGramPanchayats(currentMandal.key),
      ]);
      setVillages(villageItems);
      setGramPanchayatRecords(gramPanchayatItems);
      const selected = villageItems.find((village) => village.id === selectedVillageId);
      const selectedGp = selected?.gramPanchayat
        ?? gramPanchayatItems.find((record) =>
          record.name.toLocaleLowerCase() === selectedGramPanchayat.toLocaleLowerCase(),
        )?.name
        ?? villageItems.find((village) => village.gramPanchayat)?.gramPanchayat
        ?? gramPanchayatItems[0]?.name
        ?? "";
      setSelectedVillageId(selected?.id ?? "");
      setSelectedGramPanchayat(selectedGp);
      if (selected) {
        setForm((current) => ({
          ...current,
          district: selected.district,
          mandal: selected.mandal,
          gramPanchayat: selected.gramPanchayat ?? "",
          village: selected.name,
        }));
        if (selected.status === "Verified") {
          setDashboard(await villageService.getDashboard(selected.id));
        } else {
          setDashboard(null);
        }
        setDashboardError("");
      } else {
        setDashboard(null);
        setForm((current) => ({
          ...current,
          district: alluriDistrictName,
          mandal: currentMandal.name,
          gramPanchayat: selectedGp,
          village: "",
        }));
      }
      setToast(copy.updated);
    } catch (error) {
      setDirectoryError(getVillageError(error, copy.directoryUnavailable));
      setToast("");
    } finally {
      setDirectoryLoading(false);
    }
  };

  const handleFacilityRefresh = async () => {
    if (!selectedVillage || selectedVillage.status !== "Verified" || dashboardLoading) return;
    setDashboardLoading(true);
    setDashboardError("");
    try {
      setDashboard(await villageService.getDashboard(selectedVillageId));
    } catch (error) {
      setDashboardError(getVillageError(error, copy.dashboardError));
    } finally {
      setDashboardLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFormError("");
    setSubmissionReference("");
    try {
      const result = await grievanceService.submit(form);
      setSubmissionReference(result.reference);
      setForm((current) => ({
        ...newGrievanceForm(),
        district: current.district,
        mandal: current.mandal,
        gramPanchayat: current.gramPanchayat,
        village: current.village,
      }));
      setImageInputKey((value) => value + 1);
    } catch (error) {
      setFormError(getGrievanceError(error, copy.submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (tracking) return;
    setTracking(true);
    setTrackingError("");
    setTrackedGrievance(null);
    try {
      const grievance = await grievanceService.track(trackingReference.trim());
      setTrackedGrievance(grievance);
    } catch (error) {
      setTrackedGrievance(null);
      setTrackingError(getGrievanceError(error, copy.trackingError));
    } finally {
      setTracking(false);
    }
  };

  const handleDashboardIssueSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeInfrastructure || !selectedVillage || submitting) return;
    setSubmitting(true);
    setDashboardIssueError("");
    setDashboardIssueReference("");
    try {
      const result = await grievanceService.submit({
        category: issueCategories[activeInfrastructure],
        title: dashboardIssueTitle.trim(),
        district: selectedVillage.district,
        mandal: selectedVillage.mandal,
        gramPanchayat: selectedVillage.gramPanchayat,
        village: selectedVillage.name,
        description: dashboardIssueDescription.trim(),
        contact: dashboardIssueContact.trim(),
      });
      setDashboardIssueReference(result.reference);
      setDashboardIssueTitle("");
      setDashboardIssueDescription("");
      setDashboardIssueContact("");
    } catch (error) {
      setDashboardIssueError(getGrievanceError(error, copy.submitError));
    } finally {
      setSubmitting(false);
    }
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
          <button type="button" onClick={() => void handleRefresh()} disabled={directoryLoading || mandalVillagesLoading}>
            <RefreshCw aria-hidden="true" />
            {directoryLoading ? copy.refreshing : copy.refresh}
          </button>
        </div>
        {toast && <p className="village-local-toast" role="status">{toast}</p>}
        <p className="village-local-directory-badge" role="status">{copy.localDirectoryBadge}</p>
        {directoryError && <p className="grievance-error" role="alert">{directoryError}</p>}
        {directoryLoading ? (
          <p role="status">{copy.loadingVillages}</p>
        ) : mandalRecords.length > 0 ? (
          <div className="village-dashboard-location-selectors">
            <label className="village-location-select">
              <span>{copy.district}</span>
              <select value={selectedDistrict} onChange={(event) => selectDistrict(event.target.value)}>
                {districts.map((district) => <option key={district} value={district}>{district}</option>)}
              </select>
            </label>
            <label className="village-location-select">
              <span>{copy.mandal}</span>
              <select value={selectedMandal} onChange={(event) => selectMandal(event.target.value)}>
                {mandals.map((mandal) => (
                  <option key={mandal.key} value={mandal.name}>{mandal.name} · {mandal.teluguName}</option>
                ))}
              </select>
            </label>
            <label className="village-location-select">
              <span>{copy.gpName}</span>
              <select value={selectedGramPanchayat} disabled={mandalVillagesLoading || gramPanchayats.length === 0} onChange={(event) => selectGramPanchayat(event.target.value)}>
                {gramPanchayats.length === 0 && <option value="">{copy.contactUnavailable}</option>}
                {gramPanchayats.map((gramPanchayat) => {
                  const records = mandalVillages.filter((village) =>
                    (village.gramPanchayat ?? "").toLocaleLowerCase() === gramPanchayat.toLocaleLowerCase(),
                  );
                  const catalogRecord = gramPanchayatRecords.find((record) =>
                    record.name.toLocaleLowerCase() === gramPanchayat.toLocaleLowerCase(),
                  );
                  const unverifiedOnly = records.length > 0
                    && records.every((village) => village.status === "Unverified");
                  const statusLabel = catalogRecord?.status === "Unverified" || (!catalogRecord && unverifiedOnly)
                    ? ` · ${copy.unverifiedRecordLabel}`
                    : "";
                  return (
                    <option key={gramPanchayat} value={gramPanchayat}>
                      {gramPanchayat}{statusLabel}
                    </option>
                  );
                })}
              </select>
            </label>
            <label className="village-location-select">
              <span>{copy.village}</span>
              <select value={selectedVillageId} disabled={mandalVillagesLoading || selectedGpVillages.length === 0} onChange={(event) => {
                const village = selectedGpVillages.find((record) => record.id === event.target.value);
                if (village) selectVillage(village);
              }}>
                {selectedGpVillages.length === 0 && (
                  <option value="">{villages.length > 0 ? copy.noGpVillageRecords : copy.noVillageRecords}</option>
                )}
                {selectedGpVillages.map((village) => (
                  <option key={village.id} value={village.id}>
                    {villageLabel(village, language)}
                    {village.status === "Unverified" ? ` · ${copy.unverifiedRecordLabel}` : ""}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : (
          <p className="village-empty" role="status">{copy.directoryUnavailable}</p>
        )}
        {mandalVillagesLoading && <p role="status">{copy.loadingVillages}</p>}
        {!directoryLoading && !mandalVillagesLoading && mandalRecords.length > 0 && villages.length === 0 && (
          <p className="village-empty" role="status">{copy.noVillageRecords}</p>
        )}
        {!mandalVillagesLoading && villages.length > 0 && selectedGramPanchayat
          && gramPanchayats.some((name) => name.toLocaleLowerCase() === selectedGramPanchayat.toLocaleLowerCase())
          && selectedGpVillages.length === 0 && (
            <p className="village-empty" role="status">{copy.noGpVillageRecords}</p>
          )}

        <form className="village-location-search" onSubmit={(event) => void handleLocalSearch(event)}>
          <label htmlFor="village-place-search">
            {copy.placeSearch}
            <small>{copy.localSearchHint}</small>
          </label>
          <div>
            <input
              id="village-place-search"
              value={searchQuery}
              maxLength={100}
              disabled={directoryLoading || mandalRecords.length === 0}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setSearchMessage("");
                setSearchResults([]);
                setSearchMandalResults([]);
                setSearchGramPanchayatResults([]);
                setSearchPerformed(false);
              }}
            />
            <button type="submit" disabled={directoryLoading || searchLoading || mandalRecords.length === 0}>
              <Search aria-hidden="true" />
              {searchLoading ? copy.searchingPlaces : copy.searchPlaces}
            </button>
          </div>
        </form>
        {searchMessage && <p className="village-status" role="status">{searchMessage}</p>}
        {searchQuery.trim().length >= 2 && searchLoading && <p role="status">{copy.searchingPlaces}</p>}
        {searchQuery.trim().length >= 2 && searchPerformed && (
          searchResults.length || searchMandalResults.length || searchGramPanchayatResults.length ? (
            <ul className="village-location-results">
              {searchMandalResults.map((mandal) => (
                <li key={`mandal-${mandal.key}`}>
                  <div>
                    <strong>{mandal.name} · {mandal.teluguName}</strong>
                    <span>{mandal.district}, {mandal.state}</span>
                  </div>
                  <button type="button" onClick={() => selectMandal(mandal.name)}>{copy.useMandal}</button>
                </li>
              ))}
              {searchGramPanchayatResults.map((gramPanchayat) => (
                <li key={`gram-panchayat-${gramPanchayat.id}`}>
                  <div>
                    <strong>
                      {gramPanchayat.name}
                      {gramPanchayat.status === "Unverified" ? ` · ${copy.unverifiedRecordLabel}` : ""}
                    </strong>
                    <span>{gramPanchayat.mandal} · {gramPanchayat.district}</span>
                  </div>
                  <button type="button" onClick={() => selectGramPanchayatRecord(gramPanchayat)}>
                    {copy.useGramPanchayat}
                  </button>
                </li>
              ))}
              {searchResults.map((village) => (
                <li key={village.id}>
                  <div>
                    <strong>
                      {villageLabel(village, language)}
                      {village.status === "Unverified" ? ` · ${copy.unverifiedRecordLabel}` : ""}
                    </strong>
                    <span>{mandalRecords.find((mandal) => mandal.name === village.mandal)?.teluguName
                      ? `${mandalLabel(village)} · ${mandalRecords.find((mandal) => mandal.name === village.mandal)?.teluguName}`
                      : mandalLabel(village)} · {village.gramPanchayat || copy.contactUnavailable} · {village.district}</span>
                  </div>
                  <button type="button" onClick={() => selectVillage(village)}>{copy.usePlace}</button>
                </li>
              ))}
            </ul>
          ) : <p className="village-empty">{copy.localSearchEmpty}</p>
        )}
      </section>

      {selectedVillage && (
        <section className="village-selected-record" aria-label={villageLabel(selectedVillage, language)}>
          <div>
            <h2>{villageLabel(selectedVillage, language)}</h2>
            <p className="village-record-status" data-status={selectedVillage.status}>
              {selectedVillage.status === "Verified" ? copy.verifiedRecordLabel : copy.unverifiedRecordLabel}
            </p>
            {selectedVillage.status === "Unverified" && (
              <p role="note">{copy.unverifiedRecordNotice}</p>
            )}
            <p>{selectedVillage.district}, {mandalLabel(selectedVillage)}{selectedVillage.gramPanchayat ? ` · ${selectedVillage.gramPanchayat}` : ""}</p>
            <dl>
              <div><dt>{copy.state}</dt><dd>{selectedVillage.state}</dd></div>
              {selectedVillage.pinCode && <div><dt>{copy.pinCode}</dt><dd>{selectedVillage.pinCode}</dd></div>}
              {selectedVillage.coordinates && (
                <div>
                  <dt>{copy.coordinates}</dt>
                  <dd>{selectedVillage.coordinates.latitude}, {selectedVillage.coordinates.longitude}</dd>
                </div>
              )}
              <div>
                <dt>{copy.source}</dt>
                <dd><a href={selectedVillage.sourceLink} target="_blank" rel="noopener noreferrer">{selectedVillage.sourceName}<ExternalLink aria-hidden="true" /></a></dd>
              </div>
              <div><dt>{copy.lastUpdated}</dt><dd>{formatDate(selectedVillage.lastUpdated, language)}</dd></div>
            </dl>
          </div>
        </section>
      )}

      <section className="village-dashboard" aria-labelledby="village-dashboard-heading">
        <h2 id="village-dashboard-heading">{copy.dashboard}</h2>
        {selectedVillage && (
          <p className="village-dashboard-context">
            {copy.locationContext}: <strong>{villageLabel(selectedVillage, language)}, {mandalLabel(selectedVillage)}</strong>
            {selectedVillage.gramPanchayat ? <> · {copy.gpName}: <strong>{selectedVillage.gramPanchayat}</strong></> : null}
          </p>
        )}
        {dashboardError && <p className="grievance-error" role="alert">{dashboardError}</p>}
        {dashboardLoading && <p role="status">{copy.loadingDashboard}</p>}
        {!selectedVillage && !directoryLoading && !mandalVillagesLoading && <p className="village-empty" role="status">{copy.noData}</p>}
        <div className="village-dashboard-grid">
          {infrastructureCategories.map((category) => {
            const Icon = infrastructureIcons[category];
            const count = getInfrastructureItems(dashboard, category).length;
            return (
              <button
                type="button"
                className="village-dashboard-card"
                key={category}
                onClick={() => {
                  setDashboardIssueReference("");
                  setDashboardIssueError("");
                  navigate(`/my-village/${category}${selectedVillageQuery}`);
                }}
                aria-haspopup="dialog"
              >
                <Icon aria-hidden="true" />
                <span className="village-dashboard-card-title">{copy.dashboardItems[category]}</span>
                <span className="village-dashboard-card-summary">{count ? `${count} · ${copy.verifiedLocationLabel}` : copy.noData}</span>
                <span className="village-dashboard-card-action">{copy.viewDetails} <ArrowRight aria-hidden="true" /></span>
              </button>
            );
          })}
        </div>
      </section>

      {activeInfrastructure && (
        <div
          className="village-detail-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) navigate(villageDashboardPath);
          }}
        >
          <section className="village-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="village-detail-title">
            <div className="village-detail-heading">
              <div>
                <p>{selectedVillage ? `${villageLabel(selectedVillage, language)} · ${mandalLabel(selectedVillage)}` : copy.noData}</p>
                <h2 id="village-detail-title">{copy.dashboardItems[activeInfrastructure]}</h2>
              </div>
              <button type="button" className="village-detail-close" aria-label={copy.closeDetails} onClick={() => navigate(villageDashboardPath)}>
                <X aria-hidden="true" />
              </button>
            </div>
            <div className="village-detail-tools">
              <button type="button" onClick={() => navigate(villageDashboardPath)}>{copy.backToVillage}</button>
              <label>
                <span className="sr-only">{copy.searchFacilities}</span>
                <input
                  type="search"
                  value={facilitySearch}
                  onChange={(event) => setFacilitySearch(event.target.value)}
                  placeholder={copy.searchFacilities}
                  disabled={!selectedVillage || dashboardLoading}
                />
              </label>
              <button type="button" onClick={() => void handleFacilityRefresh()} disabled={!selectedVillage || selectedVillage.status !== "Verified" || dashboardLoading}>
                <RefreshCw aria-hidden="true" className={dashboardLoading ? "district-refresh-spinning" : ""} />
                {dashboardLoading ? copy.refreshing : copy.refreshFacilities}
              </button>
            </div>
            {dashboardError && <p className="grievance-error" role="alert">{dashboardError}</p>}
            {dashboardLoading ? (
              <p role="status">{copy.loadingDashboard}</p>
            ) : filteredInfrastructure.length ? (
              <div className="village-detail-source-list">
                {filteredInfrastructure.map((service) => (
                  <article className="village-detail-source-record" key={service.id}>
                    <h3>{service.name}</h3>
                    <p>{service.details}</p>
                    <a href={service.sourceLink} target="_blank" rel="noopener noreferrer">
                      {copy.source}: {service.sourceName}<ExternalLink aria-hidden="true" />
                    </a>
                  </article>
                ))}
              </div>
            ) : (
              <div className="village-empty" role="status">
                <p>{facilitySearch.trim() ? copy.noFacilityMatches : copy.noData}</p>
                <Link to="/admin-dashboard">{copy.adminUpdate}</Link>
              </div>
            )}
            {selectedVillage && (
              <div className="village-quick-report">
                <h3>{copy.reportIssue}</h3>
                <p>{copy.localOnlyDisclosure}</p>
                <form onSubmit={(event) => void handleDashboardIssueSubmit(event)}>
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
                  <button type="submit" disabled={submitting}>{submitting ? copy.submitting : copy.reportIssue}</button>
                </form>
              </div>
            )}
          </section>
        </div>
      )}

      <section className="village-forms-layout" id="report-problem" aria-label={copy.reportProblem}>
        <article className="village-report-form">
          <h2>{copy.reportProblem}</h2>
          <p>{copy.localOnlyDisclosure}</p>
          <form onSubmit={(event) => void handleSubmit(event)}>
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
            {villages.length ? (
              <p>{copy.locationContext}: {form.district}, {form.mandal}{form.gramPanchayat ? ` · ${form.gramPanchayat}` : ""}, {form.village}</p>
            ) : (
              <>
                <label>
                  {copy.district}
                  <input required maxLength={100} value={form.district ?? ""} onChange={(event) => setForm((current) => ({ ...current, district: event.target.value }))} />
                </label>
                <label>
                  {copy.mandal}
                  <input required maxLength={100} value={form.mandal} onChange={(event) => setForm((current) => ({ ...current, mandal: event.target.value }))} />
                </label>
                <label>
                  {copy.gpName}
                  <input maxLength={120} value={form.gramPanchayat ?? ""} onChange={(event) => setForm((current) => ({ ...current, gramPanchayat: event.target.value }))} />
                </label>
                <label>
                  {copy.village}
                  <input required maxLength={100} value={form.village} onChange={(event) => setForm((current) => ({ ...current, village: event.target.value }))} />
                </label>
              </>
            )}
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
              <input type="tel" maxLength={30} autoComplete="tel" value={form.contact} onChange={(event) => setForm((current) => ({ ...current, contact: event.target.value }))} />
              <small>{copy.contactOptional}</small>
            </label>
            {formError && <p className="grievance-error" role="alert">{formError}</p>}
            <button type="submit" disabled={submitting}>{submitting ? copy.submitting : copy.submitComplaint}</button>
          </form>
          {submissionReference && (
            <div className="grievance-confirmation" role="status">
              <p>{copy.submittedSuccessfully}</p>
              <p><strong>{copy.reference}:</strong> <code>{submissionReference}</code></p>
              <p>{copy.saveReference}</p>
            </div>
          )}
        </article>

        <article className="village-tracking">
          <h2>{copy.trackingTitle}</h2>
          <p>{copy.saveReference}</p>
          <form onSubmit={(event) => void handleTrack(event)}>
            <label>
              {copy.trackReference}
              <input required maxLength={40} autoComplete="off" value={trackingReference} onChange={(event) => setTrackingReference(event.target.value)} />
            </label>
            {trackingError && <p className="grievance-error" role="alert">{trackingError}</p>}
            <button type="submit" disabled={tracking}>{tracking ? copy.tracking : copy.trackComplaint}</button>
          </form>
          {trackedGrievance && (
            <div className="grievance-tracking-result" role="status">
              <p className="grievance-local-notice">{copy.submittedSuccessfully}</p>
              <p><strong>{copy.reference}:</strong> <code>{trackedGrievance.reference}</code></p>
              <p><strong>{copy.district}:</strong> {trackedGrievance.district || copy.contactUnavailable}</p>
              <p><strong>{copy.mandal}:</strong> {trackedGrievance.mandal}</p>
              {trackedGrievance.gramPanchayat && <p><strong>{copy.gpName}:</strong> {trackedGrievance.gramPanchayat}</p>}
              <p><strong>{copy.village}:</strong> {trackedGrievance.village}</p>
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
