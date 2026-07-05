const BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

async function get(path, params = {}) {
  const url = new URL(BASE + path);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  });
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  seasons: () => get("/api/seasons"),
  events: (year) => get("/api/events", { year }),
  sessions: (year, event) => get("/api/sessions", { year, event }),
  drivers: (year, event, session) => get("/api/drivers", { year, event, session }),
  compareTelemetry: (params) => get("/api/telemetry/compare", params),
  cornerTable: (params) => get("/api/telemetry/corners", params),
  tyres: (year, event, session, drivers) =>
    get("/api/tyres", { year, event, session, drivers: drivers.join(",") }),
  trackEvolution: (year, event, session) => get("/api/track-evolution", { year, event, session }),
};
