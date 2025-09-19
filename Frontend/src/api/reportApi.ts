const API_BASE = "https://surfsight-backend.onrender.com/api";

export async function getOverviewCsv(
  lat: number,
  lon: number,
  hours = 24,
  opts?: { signal?: AbortSignal }
): Promise<Blob> {
  const url = `${API_BASE}/reports/overview.csv?lat=${lat}&lon=${lon}&hours=${hours}`;
  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "text/csv" },
    signal: opts?.signal,
  });


  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const maybeJson = await res.clone().json();
      if (maybeJson?.error) msg = maybeJson.error;
    } catch {}
    throw new Error(msg);
  }

  return res.blob();
}

export async function downloadOverviewCsv(
  lat: number,
  lon: number,
  hours = 24,
  filename?: string,
  opts?: { signal?: AbortSignal }
): Promise<void> {
  const blob = await getOverviewCsv(lat, lon, hours, opts);
  const name =
    filename ??
    `overview_${new Date().toISOString().replace(/[:T\-\.Z]/g, "")}_${lat.toFixed(4)}_${lon.toFixed(4)}.csv`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
