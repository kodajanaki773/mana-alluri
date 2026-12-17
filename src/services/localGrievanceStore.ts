import type { GrievanceSubmission, PublicGrievance } from "./grievanceService";

const storageKey = "mana-alluri:local-grievances";
const submissionCountKey = "mana-alluri:grievance-submission-count";
export const localGrievanceChangeEvent = "mana-alluri:local-grievance-change";

type LocalGrievance = PublicGrievance & { reporterName?: string };

function isPublicGrievance(value: unknown): value is LocalGrievance {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<PublicGrievance>;
  return typeof record.reference === "string"
    && typeof record.category === "string"
    && typeof record.title === "string"
    && typeof record.mandal === "string"
    && typeof record.village === "string"
    && typeof record.description === "string"
    && typeof record.submittedAt === "string"
    && Array.isArray(record.statusHistory);
}

export function listLocalGrievances(): LocalGrievance[] {
  const stored = window.localStorage.getItem(storageKey);
  if (!stored) return [];
  const records: unknown = JSON.parse(stored);
  if (!Array.isArray(records) || !records.every(isPublicGrievance)) {
    throw new Error("Saved on-device grievance data is invalid. Clear this browser's saved data and try again.");
  }
  return records;
}

export function getGrievanceSubmissionCount(): number {
  const storedCount = window.localStorage.getItem(submissionCountKey);
  if (storedCount === null) return listLocalGrievances().length;
  const count = Number(storedCount);
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error("Saved on-device grievance count is invalid.");
  }
  return Math.max(count, listLocalGrievances().length);
}

export function recordGrievanceSubmission(): void {
  window.localStorage.setItem(submissionCountKey, String(getGrievanceSubmissionCount() + 1));
  window.dispatchEvent(new Event(localGrievanceChangeEvent));
}

export function saveLocalGrievance(input: GrievanceSubmission): PublicGrievance {
  const submittedAt = new Date().toISOString();
  const reference = `ASR-LOCAL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const grievance: LocalGrievance = {
    reference,
    category: input.category,
    title: input.title.trim(),
    reporterName: input.reporterName?.trim(),
    mandal: input.mandal.trim(),
    village: input.village.trim(),
    description: input.description.trim(),
    status: "Submitted",
    submittedAt,
    statusHistory: [{
      status: "Submitted",
      message: "Saved on this device only. This report was not sent to an authority or the application server.",
      createdAt: submittedAt,
    }],
  };
  const records = listLocalGrievances();
  window.localStorage.setItem(storageKey, JSON.stringify([grievance, ...records]));
  recordGrievanceSubmission();
  return grievance;
}

export function findLocalGrievance(reference: string): LocalGrievance | undefined {
  return listLocalGrievances().find((record) => record.reference.toLocaleLowerCase() === reference.trim().toLocaleLowerCase());
}
