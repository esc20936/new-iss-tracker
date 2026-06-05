import { NextResponse } from "next/server";
import type { GeoOver } from "@/lib/types";
import { NOMINATIM_CONTACT } from "@/lib/constants";

export const runtime = "edge";

/**
 * Reverse-geocode the sub-satellite point via Nominatim. Proxied server-side so
 * we can attach the required User-Agent and snap coordinates (coarsening the
 * cache key + respecting Nominatim's usage policy).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json({ error: "bad_coords" }, { status: 400 });
  }

  // Snap to ~0.5deg so nearby requests reuse the edge cache.
  const snap = (v: number) => (Math.round(v * 2) / 2).toFixed(1);
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=5&lat=${snap(lat)}&lon=${snap(lon)}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 60 },
      headers: {
        "User-Agent": `iss-tracker/1.0 (${NOMINATIM_CONTACT})`,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      return NextResponse.json<GeoOver>(
        { label: "Open ocean", ocean: true },
        { headers: { "Cache-Control": "public, s-maxage=60" } },
      );
    }

    const data = (await res.json()) as {
      address?: { state?: string; country?: string };
      display_name?: string;
    };

    let payload: GeoOver;
    const addr = data.address;
    if (addr?.country) {
      payload = {
        label: addr.state ? `${addr.state}, ${addr.country}` : addr.country,
        ocean: false,
      };
    } else if (data.display_name) {
      payload = { label: data.display_name, ocean: false };
    } else {
      payload = { label: "Open ocean", ocean: true };
    }

    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch {
    return NextResponse.json<GeoOver>(
      { label: "Open ocean", ocean: true },
      { headers: { "Cache-Control": "public, s-maxage=60" } },
    );
  }
}
