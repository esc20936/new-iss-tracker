"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { computeGroundTrack } from "@/lib/orbit";
import { subsolarPoint } from "@/lib/sun";
import { GROUND_STATIONS } from "@/lib/groundStations";
import { formatLat, formatLon } from "@/lib/coords";
import { ASSETS } from "@/lib/constants";
import { useIssStore } from "@/store/issStore";
import { useUiStore } from "@/store/uiStore";

// Equirectangular projection into a 360x180 viewBox.
const projX = (lon: number) => lon + 180;
const projY = (lat: number) => 90 - lat;

/** Split a track into polyline segments, breaking at the antimeridian. */
function toSegments(points: { lat: number; lon: number }[]): string[] {
  const segments: string[] = [];
  let current: string[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (i > 0 && Math.abs(p.lon - points[i - 1].lon) > 180) {
      if (current.length > 1) segments.push(current.join(" "));
      current = [];
    }
    current.push(`${projX(p.lon).toFixed(2)},${projY(p.lat).toFixed(2)}`);
  }
  if (current.length > 1) segments.push(current.join(" "));
  return segments;
}

export function Map2D() {
  const show2d = useUiStore((s) => s.show2d);
  const toggle = useUiStore((s) => s.toggle);
  const telemetry = useIssStore((s) => s.telemetry);
  const tle = useIssStore((s) => s.tle);
  const showStations = useUiStore((s) => s.showStations);
  const showOrbit = useUiStore((s) => s.showOrbit);

  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!show2d) return;
    const id = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(id);
  }, [show2d]);

  const segments = useMemo(() => {
    if (!tle) return [];
    try {
      return toSegments(computeGroundTrack(tle, new Date()));
    } catch {
      return [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tle, tick]);

  // Day/night terminator: shade the night hemisphere on the map.
  const nightPath = useMemo(() => {
    const { lat: ssLat, lon: ssLon } = subsolarPoint(new Date());
    const DEG = Math.PI / 180;
    // Avoid the singularity when the sun sits on the equator.
    const decl = Math.abs(ssLat) < 0.5 ? (ssLat >= 0 ? 0.5 : -0.5) : ssLat;
    const tanDecl = Math.tan(decl * DEG);
    const pts: string[] = [];
    for (let lon = -180; lon <= 180; lon += 2) {
      const h = (lon - ssLon) * DEG;
      const lat = Math.atan(-Math.cos(h) / tanDecl) / DEG;
      pts.push(`${projX(lon).toFixed(2)},${projY(lat).toFixed(2)}`);
    }
    // Night cap is the pole opposite the subsolar latitude.
    return ssLat >= 0
      ? `M ${pts.join(" ")} L 360,180 L 0,180 Z`
      : `M ${pts.join(" ")} L 360,0 L 0,0 Z`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  return (
    <AnimatePresence>
      {show2d && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="pointer-events-auto fixed bottom-4 left-1/2 z-20 w-[min(46rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden rounded-2xl border border-white/[0.08] bg-black/45 shadow-2xl backdrop-blur-2xl backdrop-saturate-150"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-wide text-white">
                Ground Track
              </span>
              {telemetry && (
                <span className="font-mono text-[11px] text-white/50">
                  {formatLat(telemetry.latitude)} ·{" "}
                  {formatLon(telemetry.longitude)}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => toggle("show2d")}
              aria-label="Close 2D map"
              className="rounded-full p-1 text-white/60 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative aspect-[2/1] w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ASSETS.earthDay}
              alt="World map"
              className="absolute inset-0 h-full w-full object-fill"
            />

            <svg
              viewBox="0 0 360 180"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              {/* Night-side shading (day/night terminator). */}
              <path d={nightPath} fill="#03060f" fillOpacity={0.66} />

              {showOrbit &&
                segments.map((seg, i) => (
                  <polyline
                    key={i}
                    points={seg}
                    fill="none"
                    stroke="#5ad1ff"
                    strokeWidth={0.8}
                    strokeOpacity={0.9}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}

              {showStations &&
                GROUND_STATIONS.map((s) => (
                  <circle
                    key={s.name}
                    cx={projX(s.lon)}
                    cy={projY(s.lat)}
                    r={1.1}
                    fill="#ff5d5d"
                  />
                ))}

              {telemetry && (
                <g>
                  <circle
                    cx={projX(telemetry.longitude)}
                    cy={projY(telemetry.latitude)}
                    r={4}
                    fill="#5ad1ff"
                    fillOpacity={0.25}
                  >
                    <animate
                      attributeName="r"
                      values="3;6;3"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle
                    cx={projX(telemetry.longitude)}
                    cy={projY(telemetry.latitude)}
                    r={1.8}
                    fill="#ffffff"
                    stroke="#5ad1ff"
                    strokeWidth={0.8}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              )}
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
