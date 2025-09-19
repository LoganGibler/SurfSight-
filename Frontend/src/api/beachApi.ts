export async function httpJson<T>(
  url: string,
  init: RequestInit = {}
): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();

  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (
    method !== "GET" &&
    method !== "HEAD" &&
    init.body &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, { ...init, headers });

  const contentLength = res.headers.get("content-length");
  const isLikelyEmpty =
    res.status === 204 || res.status === 304 || contentLength === "0";

  const isJson = (res.headers.get("content-type") || "").includes(
    "application/json"
  );
  let data: unknown = undefined;

  if (!isLikelyEmpty && isJson) {
    data = await res.json().catch(() => undefined);
  }

  if (!res.ok) {
    const msg = (data as any)?.error ?? `${res.status} ${res.statusText}`;
    throw new Error(msg);
  }

  return data as T;
}

const API_BASE = "https://surfsight-backend.onrender.com/api";

export type FeaturedSpotDto = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  state: string;
  county: string;
  notes: string | null;
};

export async function getFeaturedSpots(opts?: { signal?: AbortSignal }) {
  return httpJson<FeaturedSpotDto[]>(`${API_BASE}/featuredSpots/featured`, {
    signal: opts?.signal,
  });
}

export async function fetchOverview(
  lat: number,
  lon: number,
  hours = 24,
  p0: string | undefined
) {
  const res = await fetch(
    `${API_BASE}/forecast/overview?lat=${lat}&lon=${lon}&hours=${hours}`
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  void p0;
  return res.json();
}
