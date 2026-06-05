import { NextResponse } from "next/server";
import { z } from "zod";
import * as satellite from "satellite.js";
import type { IssTelemetry, Visibility } from "@/lib/types";
import { ISS_NORAD_ID } from "@/lib/constants";

export const runtime = "edge";

const WTI = `https://api.wheretheiss.at/v1/satellites/${ISS_NORAD_ID}`;
const TLE_URL = `https://celestrak.org/NORAD/elements/gp.php?CATNR=${ISS_NORAD_ID}&FORMAT=TLE`;

const WhereTheIssSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  altitude: z.number(),
  velocity: z.number(),
  visibility: z.string().optional(),
  timestamp: z.number(),
});

function normalizeVisibility(v?: string): Visibility {
  if (v === "daylight" || v === "eclipsed") return v;
  return "unknown";
}

/** Primary source: live position + telemetry. */
async function fromWhereTheIss(): Promise<IssTelemetry | null> {
  try {
    const res = await fetch(WTI, {
      next: { revalidate: 1 },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const p = WhereTheIssSchema.parse(await res.json());
    return {
      latitude: p.latitude,
      longitude: p.longitude,
      altitudeKm: p.altitude,
      velocityKmh: p.velocity,
      visibility: normalizeVisibility(p.visibility),
      timestamp: p.timestamp,
    };
  } catch {
    return null;
  }
}

/** Fallback: propagate the TLE with SGP4 so the endpoint stays available. */
async function fromTle(): Promise<IssTelemetry | null> {
  try {
    const res = await fetch(TLE_URL, { next: { revalidate: 21600 } });
    if (!res.ok) return null;
    const lines = (await res.text())
      .trim()
      .split("\n")
      .map((l) => l.trim());
    if (lines.length < 3) return null;

    const satrec = satellite.twoline2satrec(lines[1], lines[2]);
    const now = new Date();
    const eci = satellite.propagate(satrec, now);
    if (!eci || !eci.position || typeof eci.position === "boolean") return null;

    const gmst = satellite.gstime(now);
    const geo = satellite.eciToGeodetic(eci.position, gmst);

    let velocityKmh = 27600;
    if (eci.velocity && typeof eci.velocity !== "boolean") {
      const v = eci.velocity;
      velocityKmh = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z) * 3600;
    }

    return {
      latitude: satellite.degreesLat(geo.latitude),
      longitude: satellite.degreesLong(geo.longitude),
      altitudeKm: geo.height,
      velocityKmh,
      visibility: "unknown",
      timestamp: Math.floor(now.getTime() / 1000),
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const data = (await fromWhereTheIss()) ?? (await fromTle());

  if (!data) {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=1, stale-while-revalidate=4",
    },
  });
}
