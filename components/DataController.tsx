"use client";

import { useEffect, useRef } from "react";
import { useIssData } from "@/hooks/useIssData";
import { useReverseGeocode } from "@/hooks/useReverseGeocode";
import { fetchTle } from "@/lib/iss";
import { angularDistanceDeg } from "@/lib/coords";
import { GROUND_STATIONS } from "@/lib/groundStations";
import { PROXIMITY_DEG } from "@/lib/constants";
import { useIssStore } from "@/store/issStore";

/**
 * Headless client component that owns all live data fetching and pushes it into
 * the Zustand store, which both the DOM UI and the globe read from.
 */
export function DataController() {
  const { data } = useIssData();
  const over = useReverseGeocode(
    data?.latitude ?? null,
    data?.longitude ?? null,
  );

  const setTelemetry = useIssStore((s) => s.setTelemetry);
  const setOver = useIssStore((s) => s.setOver);
  const setTle = useIssStore((s) => s.setTle);
  const setNearby = useIssStore((s) => s.setNearby);
  const lastNearby = useRef("");

  useEffect(() => {
    if (data) setTelemetry(data);
  }, [data, setTelemetry]);

  // Ground stations within range of the ISS (great-circle).
  useEffect(() => {
    if (!data) return;
    const names = GROUND_STATIONS.filter(
      (s) =>
        angularDistanceDeg(data.latitude, data.longitude, s.lat, s.lon) <=
        PROXIMITY_DEG,
    ).map((s) => s.name);
    const key = names.join("|");
    if (key !== lastNearby.current) {
      lastNearby.current = key;
      setNearby(names);
    }
  }, [data, setNearby]);

  useEffect(() => {
    if (over) setOver(over);
  }, [over, setOver]);

  useEffect(() => {
    const controller = new AbortController();
    fetchTle(controller.signal)
      .then(setTle)
      .catch(() => setTle(null));
    return () => controller.abort();
  }, [setTle]);

  return null;
}
