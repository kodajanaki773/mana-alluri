import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  villageAdminService,
  type AdminRecordStatus,
  type AdminVillageRecord,
  type AdminVillageResource,
} from "../services/villageAdminService";

type AdminRole = "admin" | "editor" | "reviewer";
type FieldType = "text" | "number" | "date" | "select" | "textarea";
interface FieldDefinition {
  key: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  options?: string[];
}
const resourceNames: Record<AdminVillageResource, string> = {
  villages: "Villages",
  "village-services": "Village services",
  "village-projects": "Village projects",
  "village-reports": "Village reports",
  "news-events": "News and announcements",
};

const categories: Record<Exclude<AdminVillageResource, "villages">, string[]> = {
  "village-services": ["Water", "Roads", "Electricity", "School", "Health", "Sanitation", "Service Centre"],
  "village-projects": ["Water", "Roads", "Electricity", "Education", "Health", "Sanitation", "Other"],
  "village-reports": ["Water", "Roads", "Electricity", "Drainage", "Sanitation", "Health", "Education", "Other"],
  "news-events": ["district", "mandal", "village", "program", "health", "education", "farmer", "job", "skill", "cultural", "sports", "community", "awareness"],
};

const statusOptions: Array<AdminRecordStatus | "All"> = ["All", "Unverified", "Verified", "Rejected", "Expired"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function fieldsFor(resource: AdminVillageResource): FieldDefinition[] {
  const sourceFields = [
    { key: "sourceName", label: "Verified source name", required: true },
    { key: "sourceLink", label: "Source URL", required: true },
    { key: "officialLink", label: "Related official URL" },
  ];
  if (resource === "villages") {
    return [
      { key: "name", label: "Village name", required: true },
      { key: "mandal", label: "Mandal", required: true },
      { key: "district", label: "District", required: true },
      { key: "state", label: "State", required: true },
      { key: "pinCode", label: "PIN code" },
      { key: "latitude", label: "Latitude", type: "number" },
      { key: "longitude", label: "Longitude", type: "number" },
      ...sourceFields,
    ];
  }
  if (resource === "news-events") {
    return [
      { key: "kind", label: "Record type", type: "select", required: true, options: ["News", "Announcement", "Notification"] },
      { key: "title", label: "Title", required: true },
      { key: "description", label: "Verified details", type: "textarea" },
      { key: "category", label: "Category", type: "select", required: true, options: categories[resource] },
      { key: "notificationType", label: "Notification type", type: "select", options: ["schemes", "agriculture", "weather", "healthCamps", "jobs", "education", "sports", "travel", "villageNotices", "complaintStatus"] },
      { key: "eventDate", label: "Event date", type: "date" },
      { key: "venue", label: "Venue" },
      { key: "organizer", label: "Organizer" },
      { key: "mandal", label: "Mandal" },
      { key: "village", label: "Village" },
      { key: "latest", label: "Mark as latest", type: "select", options: ["false", "true"] },
      ...sourceFields,
    ];
  }
  const villageField: FieldDefinition = { key: "villageId", label: "Village record", type: "select", required: true };
  if (resource === "village-services") {
    return [
      villageField,
      { key: "category", label: "Service category", type: "select", required: true, options: categories[resource] },
      { key: "name", label: "Service or facility name", required: true },
      { key: "details", label: "Verified details", type: "textarea", required: true },
      ...sourceFields,
    ];
  }
  if (resource === "village-projects") {
    return [
      villageField,
      { key: "name", label: "Project name", required: true },
      { key: "category", label: "Project category", type: "select", required: true, options: categories[resource] },
      { key: "location", label: "Project location", required: true },
      { key: "budget", label: "Verified budget (INR)", type: "number" },
      { key: "startDate", label: "Start date", type: "date" },
      { key: "expectedCompletionDate", label: "Expected completion", type: "date" },
      { key: "progressPercent", label: "Verified progress (%)", type: "number" },
      { key: "projectStatus", label: "Project status", type: "select", options: ["Planned", "In Progress", "Completed", "On Hold"] },
      ...sourceFields,
    ];
  }
  return [
    villageField,
    { key: "category", label: "Report category", type: "select", required: true, options: categories[resource] },
    { key: "title", label: "Report title", required: true },
    { key: "description", label: "Verified report details", type: "textarea", required: true },
    { key: "reportedAt", label: "Report date", type: "date" },
    ...sourceFields,
  ];
}

function recordLabel(record: AdminVillageRecord): string {
  const value = record.name ?? record.title ?? record.id;
  return typeof value === "string" ? value : record.id;
}

function inputValue(record: AdminVillageRecord, key: string): string {
  const coordinates = record.coordinates;
  const value = key === "latitude" || key === "longitude"
    ? isRecord(coordinates) ? coordinates[key] : undefined
    : record[key];
  if (value === undefined || value === null) return "";
  if (key.toLowerCase().includes("date")) {
    const text = value instanceof Date ? value.toISOString() : String(value);
    return text.slice(0, 10);
  }
  return String(value);
}

export default function VillageRecordsAdmin({ token, role }: { token: string; role: AdminRole }) {
  const canEdit = role === "admin" || role === "editor";
  const canApprove = role === "admin" || role === "reviewer";
  const [resource, setResource] = useState<AdminVillageResource>("villages");
  const [status, setStatus] = useState<AdminRecordStatus | "All">("All");
  const [records, setRecords] = useState<AdminVillageRecord[]>([]);
  const [villages, setVillages] = useState<AdminVillageRecord[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);
  const fields = useMemo(() => fieldsFor(resource), [resource]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      villageAdminService.list(token, resource, status),
      ["village-services", "village-projects", "village-reports"].includes(resource)
        ? villageAdminService.list(token, "villages", "All")
        : Promise.resolve([]),
    ])
      .then(([items, villageItems]) => {
        if (!active) return;
        setRecords(items);
        setVillages(villageItems);
      })
      .catch((cause: unknown) => {
        if (active) setError(villageAdminService.errorMessage(cause, "Could not load village records."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token, resource, status, reload]);

  function startEditing(record: AdminVillageRecord) {
    setSelectedId(record.id);
    setValues(Object.fromEntries(fields.map((field) => [field.key, inputValue(record, field.key)])));
    setError("");
    setNotice("");
  }

  function clearForm() {
    setSelectedId("");
    setValues({});
    setError("");
    setNotice("");
  }

  function buildPayload(): Record<string, unknown> | null {
    const payload: Record<string, unknown> = {};
    for (const field of fields) {
      const value = (values[field.key] ?? "").trim();
      if (!value) {
        if (field.required) {
          setError(`${field.label} is required.`);
          return null;
        }
        continue;
      }
      if (field.type === "number") {
        const number = Number(value);
        if (!Number.isFinite(number)) {
          setError(`${field.label} must be a valid number.`);
          return null;
        }
        payload[field.key] = number;
      } else if (field.type === "date") {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
          setError(`${field.label} must be a valid date.`);
          return null;
        }
        payload[field.key] = date.toISOString();
      } else if (field.key === "latest") {
        payload[field.key] = value === "true";
      } else {
        payload[field.key] = value;
      }
    }

    if (resource === "news-events" && payload.kind === "Notification" && !payload.notificationType) {
      setError("Choose a notification type.");
      return null;
    }

    if (resource === "villages") {
      const latitude = values.latitude?.trim() ?? "";
      const longitude = values.longitude?.trim() ?? "";
      if (Boolean(latitude) !== Boolean(longitude)) {
        setError("Enter both latitude and longitude, or leave both blank.");
        return null;
      }
      if (latitude && longitude) {
        const lat = Number(latitude);
        const lon = Number(longitude);
        if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
          setError("Enter valid latitude and longitude coordinates.");
          return null;
        }
        payload.coordinates = { latitude: lat, longitude: lon };
        delete payload.latitude;
        delete payload.longitude;
      }
    }
    return payload;
  }

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canEdit || saving) return;
    setError("");
    setNotice("");
    const payload = buildPayload();
    if (!payload) return;
    setSaving(true);
    try {
      if (selectedId) await villageAdminService.update(token, resource, selectedId, payload);
      else await villageAdminService.create(token, resource, payload);
      clearForm();
      setNotice("Record saved as unverified. An authorized reviewer must approve its source before it appears publicly.");
      setStatus("Unverified");
      setReload((value) => value + 1);
    } catch (cause) {
      setError(villageAdminService.errorMessage(cause, "Could not save this village record."));
    } finally {
      setSaving(false);
    }
  }

  async function approveRecord(record: AdminVillageRecord) {
    setError("");
    setNotice("");
    try {
      await villageAdminService.approve(token, resource, record.id);
      setNotice("Record source approved.");
      setReload((value) => value + 1);
    } catch (cause) {
      setError(villageAdminService.errorMessage(cause, "Could not verify this record source."));
    }
  }

  async function verifyVillageCoordinates(record: AdminVillageRecord) {
    setError("");
    setNotice("");
    try {
      await villageAdminService.verifyCoordinates(token, record.id);
      setNotice("Village coordinates verified.");
      setReload((value) => value + 1);
    } catch (cause) {
      setError(villageAdminService.errorMessage(cause, "Could not verify village coordinates."));
    }
  }

  return (
    <section className="village-admin-records" aria-labelledby="village-admin-records-title">
      <header>
        <div>
          <h2 id="village-admin-records-title">
            {resource === "news-events" ? "News and announcements management" : "Village data management"}
          </h2>
          <p>Records stay hidden from the public until an authorized reviewer approves their source.</p>
        </div>
      </header>
      <div className="village-admin-toolbar">
        <label>
          Record type
          <select value={resource} onChange={(event) => { setResource(event.target.value as AdminVillageResource); clearForm(); }}>
            {Object.entries(resourceNames).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>
          Review status
          <select value={status} onChange={(event) => setStatus(event.target.value as AdminRecordStatus | "All")}>
            {statusOptions.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="grievance-error" role="alert">{error}</p>}
      {notice && <p className="village-admin-notice" role="status">{notice}</p>}
      {loading ? <p role="status">Loading records…</p> : records.length ? (
        <div className="village-admin-list">
          {records.map((record) => (
            <article key={record.id}>
              <div>
                <strong>{recordLabel(record)}</strong>
                <span>{record.status} · {typeof record.sourceName === "string" ? record.sourceName : "No source name"}</span>
              </div>
              <div className="village-admin-actions">
                {canEdit && <button type="button" onClick={() => startEditing(record)}>Edit</button>}
                {canApprove && record.status !== "Verified" && (
                  <button type="button" onClick={() => void approveRecord(record)}>Approve source</button>
                )}
                {role === "admin" && resource === "villages" && record.status === "Verified"
                  && isRecord(record.coordinates)
                  && record.coordinates.status !== "Verified" && (
                    <button type="button" onClick={() => void verifyVillageCoordinates(record)}>Verify coordinates</button>
                  )}
              </div>
            </article>
          ))}
        </div>
      ) : <p className="village-admin-empty" role="status">No records match this filter.</p>}

      {canEdit && (
        <form className="village-admin-form" onSubmit={(event) => void saveRecord(event)}>
          <h3>{selectedId ? "Update record" : `Add ${resourceNames[resource].toLowerCase()}`}</h3>
          <div className="village-admin-fields">
            {fields.map((field) => (
              <label key={field.key}>
                {field.label}{field.required ? " *" : ""}
                {field.type === "select" && (field.options || field.key === "villageId") ? (
                  <select
                    required={field.required}
                    value={values[field.key] ?? ""}
                    onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                  >
                    <option value="">Choose…</option>
                    {(field.options ?? villages.map((village) => village.id)).map((option) => (
                      <option key={option} value={option}>
                        {field.key === "villageId"
                          ? `${villages.find((village) => village.id === option) ? recordLabel(villages.find((village) => village.id === option)!) : option} (${villages.find((village) => village.id === option)?.status ?? "unknown"})`
                          : option}
                      </option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea
                    required={field.required}
                    value={values[field.key] ?? ""}
                    onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                  />
                ) : (
                  <input
                    required={field.required}
                    type={field.type ?? "text"}
                    value={values[field.key] ?? ""}
                    onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                  />
                )}
              </label>
            ))}
          </div>
          <div className="village-admin-actions">
            <button type="submit" disabled={saving}>{saving ? "Saving…" : selectedId ? "Save changes" : "Add record"}</button>
            {selectedId && <button type="button" onClick={clearForm}>Cancel edit</button>}
          </div>
        </form>
      )}
    </section>
  );
}
