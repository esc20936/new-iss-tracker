import { NextResponse } from "next/server";
import type { Tle } from "@/lib/types";
import { ISS_NORAD_ID } from "@/lib/constants";

export const runtime = "edge";

const UPSTREAM = `https://celestrak.org/NORAD/elements/gp.php?CATNR=${ISS_NORAD_ID}&FORMAT=TLE`;

export async function GET() {
  try {
    const res = await fetch(UPSTREAM, {
      // TLEs change slowly; refresh a few times a day.
      next: { revalidate: 21600 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "upstream_error", status: res.status },
        { status: 502 },
      );
    }

    const text = (await res.text()).trim();
    const lines = text.split("\n").map((l) => l.trim());
    if (lines.length < 3 || !lines[1].startsWith("1 ") || !lines[2].startsWith("2 ")) {
      return NextResponse.json({ error: "bad_tle" }, { status: 502 });
    }

    const tle: Tle = { name: lines[0], line1: lines[1], line2: lines[2] };
    return NextResponse.json(tle, {
      headers: {
        "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "fetch_failed", message: (err as Error).message },
      { status: 502 },
    );
  }
}
