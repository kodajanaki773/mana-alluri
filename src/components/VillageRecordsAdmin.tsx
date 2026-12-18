import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  villageAdminService,
  type AdminRecordStatus,
  type AdminVillageRecord,
  type AdminVillageResource,
} from "../services/villageAdminService";
import { newsImageAdminService } from "../services/newsImageAdminService";
import type { NewsCategoryId } from "../i18n/newsEvents";
import type { NewsEventImage } from "../services/newsEventsService";
import { usePortalDataRevision } from "../services/liveUpdates";

type AdminRole = "admin" | "editor" | "reviewer";
type FieldType = "text" | "number" | "date" | "select" | "textarea";
interface FieldDefinition {
  key: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  options?: string[];
  array?: boolean;
}
type PreviewLoadResult =
  | { imageId: string; url: string; error?: never }
  | { imageId: string; error: string; url?: never };
const resourceNames: Record<AdminVillageResource, string> = {
  villages: "Villages",
  "village-services": "Village services",
  "village-projects": "Village projects",
  "village-reports": "Village reports",
  "news-events": "News and announcements",
  schemes: "Government schemes",
  centres: "Digital assistance centres",
};

const categories: Record<Exclude<AdminVillageResource, "villages">, string[]> = {
  "village-services": ["Water", "Roads", "Electricity", "School", "Health", "Sanitation", "Service Centre"],
  "village-projects": ["Water", "Roads", "Electricity", "Education", "Health", "Sanitation", "Other"],
  "village-reports": ["Water", "Roads", "Electricity", "Drainage", "Sanitation", "Health", "Education", "Other"],
  "news-events": ["district", "mandal", "village", "program", "health", "education", "farmer", "job", "skill", "cultural", "sports", "community", "awareness"],
  centres: ["Secretariat", "CSC", "Bank", "Post Office", "Hospital", "School", "Agriculture", "Assistance", "MeeSeva", "Other"],
  schemes: [
    "Agriculture", "Education", "Healthcare", "Tribal Welfare", "Women Welfare", "Pension",
    "Housing", "Employment and Skill Development", "Health", "Women and Child",
    "Financial Inclusion", "Entrepreneurship", "Employment", "Social Security", "Rural Development",
  ],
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
      { key: "teluguName", label: "Village name (Telugu)" },
      { key: "mandal", label: "Mandal", required: true },
      { key: "gramPanchayat", label: "Gram Panchayat" },
      { key: "lgdCode", label: "LGD code (as supplied)" },
      { key: "sourceCode", label: "Other provided village code" },
      { key: "district", label: "District", required: true },
      { key: "state", label: "State", required: true },
      { key: "pinCode", label: "PIN code" },
      { key: "latitude", label: "Latitude", type: "number" },
      { key: "longitude", label: "Longitude", type: "number" },
      ...sourceFields,
    ];
  }
  if (resource === "centres") {
    return [
      { key: "name", label: "Centre name", required: true },
      { key: "category", label: "Centre category", type: "select", required: true, options: categories.centres },
      { key: "district", label: "District", required: true },
      { key: "mandal", label: "Mandal", required: true },
      { key: "village", label: "Village" },
      { key: "address", label: "Complete address", required: true },
      { key: "pinCode", label: "PIN code" },
      { key: "contact", label: "Contact number" },
      { key: "hours", label: "Working hours" },
      { key: "services", label: "Available services (one per line)", type: "textarea", array: true },
      { key: "active", label: "Active", type: "select", options: ["true", "false"] },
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
      { key: "district", label: "District" },
      { key: "department", label: "Department" },
      { key: "mandal", label: "Mandal" },
      { key: "village", label: "Village" },
      { key: "latest", label: "Mark as latest", type: "select", options: ["false", "true"] },
      ...sourceFields,
    ];
  }
  if (resource === "schemes") {
    return [
      { key: "slug", label: "URL identifier", required: true },
      { key: "name", label: "Scheme name", required: true },
      { key: "department", label: "Department", required: true },
      { key: "category", label: "Category", type: "select", required: true, options: categories.schemes },
      { key: "scope", label: "Scope", type: "select", required: true, options: ["Central", "Andhra Pradesh"] },
      { key: "description", label: "Description", type: "textarea", required: true },
      { key: "beneficiaries", label: "Beneficiaries (one per line)", type: "textarea", required: true, array: true },
      { key: "keywords", label: "Search keywords (one per line)", type: "textarea", array: true },
      { key: "eligibility", label: "Eligibility (one per line)", type: "textarea", required: true, array: true },
      { key: "benefits", label: "Benefits (one per line)", type: "textarea", required: true, array: true },
      { key: "documents", label: "Required documents (one per line)", type: "textarea", required: true, array: true },
      { key: "applicationProcess", label: "Application steps (one per line)", type: "textarea", required: true, array: true },
      { key: "officialLink", label: "Official application URL", required: true },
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
  if (Array.isArray(value)) return value.map((item) => String(item)).join("\n");
  if (key.toLowerCase().includes("date")) {
    const text = value instanceof Date ? value.toISOString() : String(value);
    return text.slice(0, 10);
  }
  return String(value);
}

function NewsImageManager({
  token,
  category,
  images,
  featuredImageId,
  previews,
  loading,
  saving,
  onFeature,
  onAdd,
  onRemove,
  onSaveMetadata,
}: {
  token: string;
  category: string;
  images: NewsEventImage[];
  featuredImageId: string;
  previews: Record<string, string>;
  loading: boolean;
  saving: boolean;
  onFeature: (id: string) => void;
  onAdd: (file: File, altText: string, caption: string, replacingId?: string) => Promise<void>;
  onRemove: (id: string) => void;
  onSaveMetadata: (image: NewsEventImage, altText: string, caption: string) => Promise<void>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState("");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [replacingId, setReplacingId] = useState("");
  const [drafts, setDrafts] = useState<Record<string, { altText: string; caption: string }>>({});
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fetchedPreviewUrls = useRef(new Map<string, string>());
  const [fetchedPreviews, setFetchedPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    setDrafts(Object.fromEntries(images.map((image) => [
      image.id,
      { altText: image.altText, caption: image.caption ?? "" },
    ])));
  }, [images]);

  useEffect(() => () => {
    if (filePreview) URL.revokeObjectURL(filePreview);
  }, [filePreview]);

  useEffect(() => {
    if (!token || !images.length) return;
    let active = true;
    const pending = images.filter((image) => !previews[image.id] && !fetchedPreviews[image.id]);
    void Promise.all(pending.map(async (image): Promise<PreviewLoadResult> => {
      try {
        const variant = image.variants[image.variants.length - 1];
        if (!variant) throw new Error("The image has no preview variant.");
        const url = await newsImageAdminService.preview(
          token,
          image.id,
          variant.width,
        );
        return { imageId: image.id, url };
      } catch (cause) {
        return { imageId: image.id, error: newsImageAdminService.errorMessage(cause, "Could not load an image preview.") };
      }
    })).then((result) => {
      if (!active) {
        result.forEach((item) => { if (item.url) URL.revokeObjectURL(item.url); });
        return;
      }
      result.forEach((item) => {
        if (item.url) {
          fetchedPreviewUrls.current.set(item.imageId, item.url);
          setFetchedPreviews((current) => ({ ...current, [item.imageId]: item.url }));
        } else if (item.error) {
          setError(item.error);
        }
      });
    });
    return () => { active = false; };
  }, [token, images, previews, fetchedPreviews]);

  useEffect(() => {
    const attachedIds = new Set(images.map((image) => image.id));
    for (const [imageId, preview] of fetchedPreviewUrls.current) {
      if (!attachedIds.has(imageId)) {
        URL.revokeObjectURL(preview);
        fetchedPreviewUrls.current.delete(imageId);
        setFetchedPreviews((current) => {
          const next = { ...current };
          delete next[imageId];
          return next;
        });
      }
    }
  }, [images]);

  useEffect(() => () => {
    fetchedPreviewUrls.current.forEach((preview) => URL.revokeObjectURL(preview));
  }, []);

  function chooseFile(nextFile: File | undefined) {
    setError("");
    if (!nextFile) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(nextFile.type)) {
      setError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (nextFile.size > 8 * 1024 * 1024) {
      setError("Image files must be 8 MB or smaller.");
      return;
    }
    setFile(nextFile);
    setFilePreview(URL.createObjectURL(nextFile));
  }

  async function uploadImage() {
    if (!file || uploading) return;
    if (!category) {
      setError("Choose a news category before uploading.");
      return;
    }
    if (!altText.trim()) {
      setError("Alternative text is required.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      await onAdd(file, altText.trim(), caption.trim(), replacingId);
      setFile(null);
      setAltText("");
      setCaption("");
      setReplacingId("");
      setFilePreview("");
    } catch (cause) {
      setError(newsImageAdminService.errorMessage(cause, "Could not upload this image."));
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="news-admin-image-manager" aria-labelledby="news-admin-images-title">
      <header>
        <div>
          <h4 id="news-admin-images-title">News images</h4>
          <p>Images are stored with this record’s category. Upload a maximum of six optimized images.</p>
        </div>
        <span>{category || "Choose a news category first"}</span>
      </header>
      {loading ? <p role="status">Loading saved images…</p> : null}
      {error && <p className="grievance-error" role="alert">{error}</p>}
      {images.length > 0 && (
        <div className="news-admin-image-grid">
          {images.map((image) => {
            const draft = drafts[image.id] ?? { altText: image.altText, caption: image.caption ?? "" };
            const dirty = draft.altText !== image.altText || draft.caption !== (image.caption ?? "");
            return (
              <article key={image.id}>
                {previews[image.id] || fetchedPreviews[image.id] ? (
                  <img src={previews[image.id] ?? fetchedPreviews[image.id]} alt={image.altText} />
                ) : (
                  <div className="news-admin-image-preview" role="status">Preview unavailable</div>
                )}
                <label className="news-admin-featured">
                  <input
                    type="radio"
                    name="featured-news-image"
                    checked={featuredImageId === image.id}
                    onChange={() => onFeature(image.id)}
                    disabled={saving}
                  />
                  Featured image
                </label>
                <label>
                  Alternative text
                  <input
                    value={draft.altText}
                    maxLength={300}
                    onChange={(event) => setDrafts((current) => ({
                      ...current,
                      [image.id]: { ...draft, altText: event.target.value },
                    }))}
                  />
                </label>
                <label>
                  Caption
                  <input
                    value={draft.caption}
                    maxLength={300}
                    onChange={(event) => setDrafts((current) => ({
                      ...current,
                      [image.id]: { ...draft, caption: event.target.value },
                    }))}
                  />
                </label>
                <div className="village-admin-actions">
                  <button
                    type="button"
                    disabled={!dirty || saving}
                    onClick={() => void onSaveMetadata(image, draft.altText, draft.caption)}
                  >Save image details</button>
                  <button type="button" disabled={saving} onClick={() => {
                    setReplacingId(image.id);
                    setError("");
                  }}>Replace image</button>
                  <button type="button" disabled={saving} onClick={() => onRemove(image.id)}>
                    Remove image
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <div className="news-admin-upload">
        <label>
          {replacingId ? "Select replacement image" : "Choose image"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => chooseFile(event.target.files?.[0])}
            disabled={!category || uploading || saving}
          />
        </label>
        {filePreview && (
          <div className="news-admin-upload-preview">
            <img src={filePreview} alt={altText || "Selected image preview"} />
            <p>Preview before upload and publishing</p>
          </div>
        )}
        {file && (
          <>
            <label>
              Alternative text *
              <input value={altText} maxLength={300} onChange={(event) => setAltText(event.target.value)} required />
            </label>
            <label>
              Caption
              <input value={caption} maxLength={300} onChange={(event) => setCaption(event.target.value)} />
            </label>
            <div className="village-admin-actions">
              <button type="button" disabled={uploading || saving} onClick={() => void uploadImage()}>
                {uploading ? "Uploading…" : replacingId ? "Upload and replace image" : "Upload image"}
              </button>
              <button type="button" disabled={uploading} onClick={() => {
                setFile(null);
                setFilePreview("");
                setReplacingId("");
              }}>Cancel upload</button>
            </div>
          </>
        )}
        <p>JPEG, PNG, or WebP · maximum 8 MB. Uploaded files are optimized and stored persistently.</p>
      </div>
      {images.length > 0 && <p className="news-admin-image-hint">Choose a featured image. Removed images are deleted after you save the news record.</p>}
    </section>
  );
}

export default function VillageRecordsAdmin({ token, role }: { token: string; role: AdminRole }) {
  const dataRevision = usePortalDataRevision();
  const canEdit = role === "admin" || role === "editor";
  const canApprove = role === "admin" || role === "reviewer";
  const [resource, setResource] = useState<AdminVillageResource>("villages");
  const [status, setStatus] = useState<AdminRecordStatus | "All">("All");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [records, setRecords] = useState<AdminVillageRecord[]>([]);
  const [villages, setVillages] = useState<AdminVillageRecord[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);
  const [newsImages, setNewsImages] = useState<NewsEventImage[]>([]);
  const [featuredImageId, setFeaturedImageId] = useState("");
  const [pendingDeleteImageIds, setPendingDeleteImageIds] = useState<string[]>([]);
  const [uploadedImageIds, setUploadedImageIds] = useState<string[]>([]);
  const [imagePreviews, setImagePreviews] = useState<Record<string, string>>({});
  const [imageLoading, setImageLoading] = useState(false);
  const imageRequestId = useRef(0);
  const fields = useMemo(() => fieldsFor(resource), [resource]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      villageAdminService.list(token, resource, status, page),
      ["village-services", "village-projects", "village-reports"].includes(resource)
        ? villageAdminService.listAll(token, "villages", "Verified")
        : Promise.resolve([]),
    ])
      .then(([result, villageItems]) => {
        if (!active) return;
        setRecords(result.records);
        setPageCount(result.pages);
        setTotalRecords(result.total);
        setVillages(villageItems);
      })
      .catch((cause: unknown) => {
        if (active) setError(villageAdminService.errorMessage(cause, "Could not load village records."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token, resource, status, page, reload, dataRevision]);

  async function startEditing(record: AdminVillageRecord) {
    if (!await cancelForm()) return;
    imageRequestId.current += 1;
    const requestId = imageRequestId.current;
    setSelectedId(record.id);
    setValues(Object.fromEntries(fields.map((field) => [field.key, inputValue(record, field.key)])));
    setError("");
    setNotice("");
    setNewsImages([]);
    setFeaturedImageId("");
    setPendingDeleteImageIds([]);
    setUploadedImageIds([]);
    setImagePreviews({});
    if (resource !== "news-events") return;
    setImageLoading(true);
    try {
      const result = await newsImageAdminService.listForEvent(token, record.id);
      if (requestId !== imageRequestId.current) return;
      setNewsImages(result.images);
      setFeaturedImageId(result.featuredImageId);
    } catch (cause) {
      if (requestId === imageRequestId.current) {
        setError(newsImageAdminService.errorMessage(cause, "Could not load the news images."));
      }
    } finally {
      if (requestId === imageRequestId.current) setImageLoading(false);
    }
  }

  function clearForm() {
    imageRequestId.current += 1;
    Object.values(imagePreviews).forEach((preview) => URL.revokeObjectURL(preview));
    setSelectedId("");
    setValues({});
    setError("");
    setNotice("");
    setNewsImages([]);
    setFeaturedImageId("");
    setPendingDeleteImageIds([]);
    setUploadedImageIds([]);
    setImagePreviews({});
    setImageLoading(false);
  }

  async function cancelForm(): Promise<boolean> {
    const uploadedIds = [...uploadedImageIds];
    setError("");
    for (const imageId of uploadedIds) {
      try {
        await newsImageAdminService.remove(token, imageId);
      } catch (cause) {
        setError(newsImageAdminService.errorMessage(cause, "Could not delete an unsaved image."));
        return false;
      }
    }
    clearForm();
    return true;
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
        if (field.array && selectedId) payload[field.key] = [];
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
      } else if (field.key === "latest" || field.key === "active") {
        payload[field.key] = value === "true";
      } else if (field.array) {
        payload[field.key] = value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
      } else {
        payload[field.key] = value;
      }
    }

    if (resource === "news-events" && payload.kind === "Notification" && !payload.notificationType) {
      setError("Choose a notification type.");
      return null;
    }
    if (resource === "news-events") {
      if (newsImages.length > 6) {
        setError("A news record can include at most six images.");
        return null;
      }
      payload.imageIds = newsImages.map((image) => image.id);
      payload.featuredImageId = newsImages.some((image) => image.id === featuredImageId)
        ? featuredImageId
        : newsImages[0]?.id ?? null;
    }

    if (resource === "villages" || resource === "centres") {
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
    const imagesToDelete = [...pendingDeleteImageIds];
    if (resource === "news-events" && typeof payload.category === "string") {
      try {
        const category = payload.category as NewsCategoryId;
        for (const image of newsImages) {
          if (image.category === category) continue;
          await newsImageAdminService.update(token, image.id, {
            category,
            altText: image.altText,
            caption: image.caption ?? "",
          });
        }
        setNewsImages((current) => current.map((image) => ({ ...image, category })));
      } catch (cause) {
        setError(newsImageAdminService.errorMessage(cause, "Could not update an image category."));
        setSaving(false);
        return;
      }
    }
    try {
      if (selectedId) await villageAdminService.update(token, resource, selectedId, payload);
      else await villageAdminService.create(token, resource, payload);
      setUploadedImageIds([]);
      clearForm();
      setNotice("Record saved as unverified. An authorized reviewer must approve its source before it appears publicly.");
      setStatus("Unverified");
      setPage(1);
      setReload((value) => value + 1);
    } catch (cause) {
      setError(villageAdminService.errorMessage(cause, "Could not save this record."));
      setSaving(false);
      return;
    }
    try {
      for (const imageId of imagesToDelete) {
        try {
        await newsImageAdminService.remove(token, imageId);
        } catch (cause) {
          setError(`Record saved, but a removed image could not be deleted: ${newsImageAdminService.errorMessage(cause, "image deletion failed.")}`);
          break;
        }
      }
    } finally {
      setSaving(false);
    }
  }

  async function addNewsImage(file: File, altText: string, caption: string, replacingId = ""): Promise<void> {
    if (resource !== "news-events" || !values.category) {
      throw new Error("Choose a news category before uploading an image.");
    }
    if (!replacingId && newsImages.length >= 6) {
      throw new Error("A news record can include at most six images.");
    }
    const image = await newsImageAdminService.upload(token, file, {
      category: values.category,
      altText,
      caption,
    });
    const preview = URL.createObjectURL(file);
    setImagePreviews((current) => ({ ...current, [image.id]: preview }));
    setUploadedImageIds((current) => [...current, image.id]);
    setNewsImages((current) => {
      if (!replacingId) return [...current, image];
      const index = current.findIndex((item) => item.id === replacingId);
      if (index < 0) return [...current, image];
      const next = [...current];
      next[index] = image;
      return next;
    });
    if (!featuredImageId || featuredImageId === replacingId) setFeaturedImageId(image.id);
    if (replacingId) {
      setPendingDeleteImageIds((current) => [...new Set([...current, replacingId])]);
      const oldPreview = imagePreviews[replacingId];
      if (oldPreview) URL.revokeObjectURL(oldPreview);
      setImagePreviews((current) => {
        const next = { ...current };
        delete next[replacingId];
        next[image.id] = preview;
        return next;
      });
    }
  }

  function removeNewsImage(imageId: string) {
    setNewsImages((current) => current.filter((image) => image.id !== imageId));
    setPendingDeleteImageIds((current) => [...new Set([...current, imageId])]);
    if (featuredImageId === imageId) {
      setFeaturedImageId(newsImages.find((image) => image.id !== imageId)?.id ?? "");
    }
    const preview = imagePreviews[imageId];
    if (preview) URL.revokeObjectURL(preview);
    setImagePreviews((current) => {
      const next = { ...current };
      delete next[imageId];
      return next;
    });
  }

  async function saveImageMetadata(image: NewsEventImage, altText: string, caption: string) {
    try {
      await newsImageAdminService.update(token, image.id, {
        category: image.category,
        altText: altText.trim(),
        caption: caption.trim(),
      });
      setNewsImages((current) => current.map((item) => item.id === image.id
        ? { ...item, altText: altText.trim(), ...(caption.trim() ? { caption: caption.trim() } : { caption: undefined }) }
        : item));
      setNotice("Image alternative text and caption saved.");
    } catch (cause) {
      setError(newsImageAdminService.errorMessage(cause, "Could not save image details."));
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

  async function verifyRecordCoordinates(record: AdminVillageRecord) {
    setError("");
    setNotice("");
    try {
      const coordinateResource = resource === "centres" ? "centres" : "villages";
      await villageAdminService.verifyCoordinates(token, coordinateResource, record.id);
      setNotice(`${resource === "centres" ? "Centre" : "Village"} coordinates verified.`);
      setReload((value) => value + 1);
    } catch (cause) {
      setError(villageAdminService.errorMessage(cause, "Could not verify record coordinates."));
    }
  }

  async function deleteRecord(record: AdminVillageRecord) {
    if (!canEdit || deletingId || !window.confirm(`Permanently delete "${recordLabel(record)}"?`)) return;
    setError("");
    setNotice("");
    setDeletingId(record.id);
    try {
      await villageAdminService.remove(token, resource, record.id);
      setNotice("Record deleted.");
      if (records.length === 1 && page > 1) setPage((current) => current - 1);
      else setReload((value) => value + 1);
    } catch (cause) {
      setError(villageAdminService.errorMessage(cause, "Could not delete this record."));
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section className="village-admin-records" aria-labelledby="village-admin-records-title">
      <header>
        <div>
          <h2 id="village-admin-records-title">
            {resource === "news-events"
              ? "News and announcements management"
              : resource === "schemes"
                ? "Government schemes management"
                : resource === "centres"
                  ? "Digital assistance centre management"
                  : "Village data management"}
          </h2>
          <p>Records stay hidden from the public until an authorized reviewer approves their source.</p>
        </div>
      </header>
      <div className="village-admin-toolbar">
        <label>
          Record type
          <select value={resource} onChange={(event) => {
            const nextResource = event.target.value as AdminVillageResource;
            void (async () => {
              if (await cancelForm()) {
                setResource(nextResource);
                setPage(1);
              }
            })();
          }}>
            {Object.entries(resourceNames).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>
          Review status
          <select value={status} onChange={(event) => { setStatus(event.target.value as AdminRecordStatus | "All"); setPage(1); }}>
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
                {canEdit && <button type="button" onClick={() => void startEditing(record)}>Edit</button>}
                {canEdit && <button type="button" disabled={Boolean(deletingId)} onClick={() => void deleteRecord(record)}>
                  {deletingId === record.id ? "Deleting…" : "Delete"}
                </button>}
                {canApprove && record.status !== "Verified" && (
                  <button type="button" onClick={() => void approveRecord(record)}>Approve source</button>
                )}
                {role === "admin" && (resource === "villages" || resource === "centres") && record.status === "Verified"
                  && isRecord(record.coordinates)
                  && record.coordinates.status !== "Verified" && (
                    <button type="button" onClick={() => void verifyRecordCoordinates(record)}>Verify coordinates</button>
                  )}
              </div>
            </article>
          ))}
        </div>
      ) : <p className="village-admin-empty" role="status">No records match this filter.</p>}

      {pageCount > 1 && (
        <nav className="village-admin-actions" aria-label="Village record pages">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)}>Previous</button>
          <span>Page {page} of {pageCount} · {totalRecords} records</span>
          <button type="button" disabled={page >= pageCount || loading} onClick={() => setPage((current) => current + 1)}>Next</button>
        </nav>
      )}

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
          {resource === "news-events" && (
            <NewsImageManager
              token={token}
              category={values.category ?? ""}
              images={newsImages}
              featuredImageId={featuredImageId}
              previews={imagePreviews}
              loading={imageLoading}
              saving={saving}
              onFeature={setFeaturedImageId}
              onAdd={addNewsImage}
              onRemove={removeNewsImage}
              onSaveMetadata={saveImageMetadata}
            />
          )}
          <div className="village-admin-actions">
            <button type="submit" disabled={saving}>{saving ? "Saving…" : selectedId ? "Save changes" : "Add record"}</button>
            {(selectedId || newsImages.length > 0) && <button type="button" disabled={saving} onClick={() => void cancelForm()}>Cancel edit</button>}
          </div>
        </form>
      )}
    </section>
  );
}
