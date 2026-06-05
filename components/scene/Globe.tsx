"use client";

import { useEffect, useRef, useState } from "react";
import createGlobe, { type Arc } from "cobe";
import { computeGroundTrack } from "@/lib/orbit";
import { GROUND_STATIONS } from "@/lib/groundStations";
import { angularDistanceDeg, formatLat, formatLon } from "@/lib/coords";
import { PROXIMITY_DEG } from "@/lib/constants";
import { useIssStore } from "@/store/issStore";
import { useUiStore } from "@/store/uiStore";

const DEG = Math.PI / 180;
const PHI_OFFSET = Math.PI * 1.5; // cobe convention: phi = 1.5π - lon faces it forward
const ARC_COLOR: [number, number, number] = [0.36, 0.82, 1];
const MARKER_RADIUS = 0.85; // cobe ee(0.8) + markerElevation(0.05)

function shortestAngleLerp(current: number, target: number, t: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

/**
 * Project a lat/lon to normalized canvas coords [0,1] using cobe's exact
 * internal projection, so DOM markers track the globe pixel-for-pixel.
 */
function project(lat: number, lon: number, phi: number, theta: number) {
  const r0 = lat * DEG;
  const a0 = lon * DEG - Math.PI;
  const o0 = Math.cos(r0);
  const x = -o0 * Math.cos(a0) * MARKER_RADIUS;
  const y = Math.sin(r0) * MARKER_RADIUS;
  const z = o0 * Math.sin(a0) * MARKER_RADIUS;

  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const cf = Math.cos(phi);
  const sf = Math.sin(phi);

  const c = cf * x + sf * z;
  const s = sf * st * x + ct * y - cf * st * z;
  const front = -sf * ct * x + st * y + cf * ct * z >= 0;

  return { x: (c + 1) / 2, y: (-s + 1) / 2, front };
}

export function Globe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const issRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [size, setSize] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  const phi = useRef(0);
  const theta = useRef(0.18);
  const arcs = useRef<Arc[]>([]);
  const drag = useRef({ x: 0, y: 0, active: false, vel: 0, moved: false });

  const showOrbit = useUiStore((s) => s.showOrbit);
  const tle = useIssStore((s) => s.tle);
  const telemetry = useIssStore((s) => s.telemetry);
  const issMarker = useUiStore((s) => s.issMarker);

  // Measure container (square globe).
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () =>
      setSize(Math.floor(Math.min(el.clientWidth, el.clientHeight) * 0.9));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Orbit arcs from the TLE.
  useEffect(() => {
    const build = () => {
      if (!showOrbit || !tle) {
        arcs.current = [];
        return;
      }
      try {
        const track = computeGroundTrack(tle, new Date());
        const out: Arc[] = [];
        for (let i = 1; i < track.length; i++) {
          const a = track[i - 1];
          const b = track[i];
          if (Math.abs(a.lon - b.lon) > 180) continue;
          out.push({ from: [a.lat, a.lon], to: [b.lat, b.lon], color: ARC_COLOR });
        }
        arcs.current = out;
      } catch {
        arcs.current = [];
      }
    };
    build();
    const id = setInterval(build, 30_000);
    return () => clearInterval(id);
  }, [showOrbit, tle]);

  // Create globe + RAF loop (cobe v2 has no internal loop).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size === 0) return;

    let raf = 0;
    const globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio ?? 1, 2),
      width: size,
      height: size,
      phi: phi.current,
      theta: theta.current,
      dark: 1,
      diffuse: 1.25,
      mapSamples: 18000,
      mapBrightness: 5.2,
      baseColor: [0.28, 0.32, 0.4],
      markerColor: ARC_COLOR,
      glowColor: [0.08, 0.14, 0.26],
      arcColor: ARC_COLOR,
      arcWidth: 0.5,
      // Hug the surface so the many short segments form one smooth track
      // instead of a "twirly" string of bulging arcs.
      arcHeight: 0,
      markers: [],
      arcs: [],
    });

    const place = (
      el: HTMLElement | null,
      lat: number,
      lon: number,
      visible: boolean,
    ) => {
      if (!el) return;
      if (!visible) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        return;
      }
      const p = project(lat, lon, phi.current, theta.current);
      el.style.left = `${p.x * 100}%`;
      el.style.top = `${p.y * 100}%`;
      el.style.opacity = p.front ? "1" : "0";
      el.style.pointerEvents = p.front ? "auto" : "none";
    };

    const frame = () => {
      const { followIss, showStations } = useUiStore.getState();
      const t = useIssStore.getState().telemetry;

      phi.current += drag.current.vel;
      drag.current.vel *= 0.92;

      if (drag.current.active) {
        // user controls
      } else if (followIss && t) {
        phi.current = shortestAngleLerp(phi.current, PHI_OFFSET - t.longitude * DEG, 0.06);
        const targetTheta = Math.max(-0.55, Math.min(0.55, t.latitude * DEG));
        theta.current += (targetTheta - theta.current) * 0.06;
      }

      globe.update({
        phi: phi.current,
        theta: theta.current,
        markers: [],
        arcs: arcs.current,
      });

      for (let i = 0; i < GROUND_STATIONS.length; i++) {
        const s = GROUND_STATIONS[i];
        place(chipRefs.current[i], s.lat, s.lon, showStations);
      }
      place(issRef.current, t?.latitude ?? 0, t?.longitude ?? 0, t != null);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      globe.destroy();
    };
  }, [size]);

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current.active = true;
    drag.current.moved = false;
    drag.current.x = e.clientX;
    drag.current.y = e.clientY;
    if (useUiStore.getState().followIss) useUiStore.getState().set("followIss", false);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current.x = e.clientX;
    drag.current.y = e.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 2) drag.current.moved = true;
    const k = 0.005;
    phi.current += dx * k;
    theta.current = Math.max(-1.1, Math.min(1.1, theta.current + dy * k));
    drag.current.vel = dx * k * 0.4;
  };
  const onPointerUp = () => {
    drag.current.active = false;
  };

  const distanceKm = (lat: number, lon: number) =>
    telemetry
      ? Math.round(
          angularDistanceDeg(telemetry.latitude, telemetry.longitude, lat, lon) *
            111.32,
        )
      : null;

  return (
    <div ref={containerRef} className="absolute inset-0 flex items-center justify-center">
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        style={{
          width: size,
          height: size,
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
        }}
        className="cursor-grab touch-none active:cursor-grabbing"
      />

      {/* DOM overlay (markers + labels), matching the canvas box. */}
      <div
        className="pointer-events-none absolute"
        style={{
          width: size,
          height: size,
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        {/* ISS marker */}
        <div
          ref={issRef}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ opacity: 0, transition: "opacity 150ms" }}
        >
          {issMarker === "dot" ? (
            <span className="block h-3 w-3 rounded-full bg-sky-300 shadow-[0_0_10px_3px_rgba(90,209,255,0.7)]" />
          ) : (
            <span
              className="block text-2xl leading-none"
              style={{ filter: "drop-shadow(0 0 6px rgba(90,209,255,0.6))" }}
            >
              {issMarker === "rocket" ? "🚀" : "🛰️"}
            </span>
          )}
        </div>

        {/* Ground-station interactive labels */}
        {GROUND_STATIONS.map((station, i) => {
          const dist = distanceKm(station.lat, station.lon);
          const inRange =
            telemetry != null &&
            angularDistanceDeg(
              telemetry.latitude,
              telemetry.longitude,
              station.lat,
              station.lon,
            ) <= PROXIMITY_DEG;
          const open = selected === i;
          return (
            <div
              key={station.name}
              ref={(el) => {
                chipRefs.current[i] = el;
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ opacity: 0, transition: "opacity 150ms" }}
            >
              <button
                type="button"
                onClick={() => {
                  if (drag.current.moved) return;
                  setSelected(open ? null : i);
                }}
                className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 py-1 pl-1 pr-2 backdrop-blur-md transition-colors hover:bg-black/60"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    inRange ? "bg-amber-300" : "bg-rose-400"
                  }`}
                />
                <span className="whitespace-nowrap text-[10px] font-medium text-white/85">
                  {station.name.split(",")[0]}
                </span>
              </button>

              {open && (
                <div className="pointer-events-auto absolute left-1/2 top-full z-20 mt-1.5 w-44 -translate-x-1/2 rounded-xl border border-white/10 bg-black/70 p-3 text-left shadow-2xl backdrop-blur-xl">
                  <p className="text-xs font-semibold text-white">{station.name}</p>
                  <div className="mt-1.5 space-y-0.5 font-mono text-[10px] text-white/60">
                    <p>{formatLat(station.lat)}</p>
                    <p>{formatLon(station.lon)}</p>
                    {dist != null && (
                      <p className="text-white/80">
                        {dist.toLocaleString()} km from ISS
                      </p>
                    )}
                  </div>
                  <span
                    className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[9px] font-medium ${
                      inRange
                        ? "bg-amber-400/20 text-amber-300"
                        : "bg-white/10 text-white/50"
                    }`}
                  >
                    {inRange ? "ISS in range" : "Out of range"}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
