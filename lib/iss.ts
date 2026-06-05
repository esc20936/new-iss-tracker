import type { IssTelemetry, Tle } from "./types";

/** Client-side fetcher for our /api/iss route handler. */
export async function fetchIss(signal?: AbortSignal): Promise<IssTelemetry> {
  const res = await fetch("/api/iss", { signal, cache: "no-store" });
  if (!res.ok) throw new Error(`/api/iss ${res.status}`);
  return (await res.json()) as IssTelemetry;
}

/** Client-side fetcher for our /api/tle route handler. */
export async function fetchTle(signal?: AbortSignal): Promise<Tle> {
  const res = await fetch("/api/tle", { signal });
  if (!res.ok) throw new Error(`/api/tle ${res.status}`);
  return (await res.json()) as Tle;
}
