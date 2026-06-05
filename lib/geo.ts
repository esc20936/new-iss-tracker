import type { GeoOver } from "./types";

/** Client-side fetcher for our /api/geo reverse-geocode proxy. */
export async function fetchOver(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<GeoOver> {
  const res = await fetch(
    `/api/geo?lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}`,
    { signal },
  );
  if (!res.ok) throw new Error(`/api/geo ${res.status}`);
  return (await res.json()) as GeoOver;
}
