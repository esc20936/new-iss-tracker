import * as satellite from "satellite.js";
import type { Tle } from "./types";
import {
  ORBIT_FUTURE_MIN,
  ORBIT_PAST_MIN,
  ORBIT_STEP_SEC,
} from "./constants";

/**
 * Ground track as geographic lat/lon points across a time window centered on
 * `center`, propagated from the TLE with SGP4. Used by the 2D map.
 */
export function computeGroundTrack(
  tle: Tle,
  center: Date = new Date(),
): { lat: number; lon: number }[] {
  const satrec = satellite.twoline2satrec(tle.line1, tle.line2);
  const out: { lat: number; lon: number }[] = [];

  const startMs = center.getTime() - ORBIT_PAST_MIN * 60_000;
  const endMs = center.getTime() + ORBIT_FUTURE_MIN * 60_000;
  const stepMs = ORBIT_STEP_SEC * 1000;

  for (let t = startMs; t <= endMs; t += stepMs) {
    const date = new Date(t);
    const eci = satellite.propagate(satrec, date);
    if (!eci || !eci.position || typeof eci.position === "boolean") continue;
    const gmst = satellite.gstime(date);
    const geo = satellite.eciToGeodetic(eci.position, gmst);
    out.push({
      lat: satellite.degreesLat(geo.latitude),
      lon: satellite.degreesLong(geo.longitude),
    });
  }
  return out;
}
