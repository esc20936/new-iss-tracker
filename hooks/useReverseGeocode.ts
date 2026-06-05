"use client";

import { useEffect, useRef, useState } from "react";
import { fetchOver } from "@/lib/geo";
import { angularDistanceDeg } from "@/lib/coords";
import type { GeoOver } from "@/lib/types";
import { GEO_POLL_MS } from "@/lib/constants";

/**
 * Reverse-geocodes the ISS sub-point, throttled: it only re-queries when the
 * ISS has moved more than ~2deg since the last lookup (and at most every
 * GEO_POLL_MS), respecting Nominatim's usage policy.
 */
export function useReverseGeocode(
  lat: number | null,
  lon: number | null,
): GeoOver | null {
  const [over, setOver] = useState<GeoOver | null>(null);
  const last = useRef<{ lat: number; lon: number; t: number } | null>(null);

  useEffect(() => {
    if (lat == null || lon == null || document.hidden) return;

    const now = Date.now();
    const prev = last.current;
    const moved =
      !prev || angularDistanceDeg(prev.lat, prev.lon, lat, lon) > 2;
    const due = !prev || now - prev.t > GEO_POLL_MS;
    if (!moved || !due) return;

    last.current = { lat, lon, t: now };
    const controller = new AbortController();
    fetchOver(lat, lon, controller.signal)
      .then(setOver)
      .catch(() => {
        /* keep previous label */
      });

    return () => controller.abort();
  }, [lat, lon]);

  return over;
}
