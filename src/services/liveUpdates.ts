import { useEffect, useState } from "react";

export const portalDataChangedEvent = "mana-alluri:data-changed";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || "/api";

export function connectPortalLiveUpdates(): () => void {
  const baseUrl = new URL(`${apiBaseUrl.replace(/\/+$/, "")}/`, window.location.origin);
  const source = new EventSource(new URL("events", baseUrl));
  const onDataChanged = () => window.dispatchEvent(new Event(portalDataChangedEvent));

  source.addEventListener("open", onDataChanged);
  source.addEventListener("data-changed", onDataChanged);
  return () => source.close();
}

export function usePortalDataRevision(): number {
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const onDataChanged = () => setRevision((value) => value + 1);
    window.addEventListener(portalDataChangedEvent, onDataChanged);
    return () => window.removeEventListener(portalDataChangedEvent, onDataChanged);
  }, []);

  return revision;
}
