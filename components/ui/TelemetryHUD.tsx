"use client";

import { Gauge, MapPin, Mountain, Orbit, Sun, Moon } from "lucide-react";
import { formatLat, formatLon } from "@/lib/coords";
import { useIssStore } from "@/store/issStore";
import { useUtcClock } from "@/hooks/useUtcClock";
import { UtcClock } from "./UtcClock";

/** Consider the feed "stale" only after several missed updates, not one blip. */
const STALE_MS = 12000;

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-sky-300/80">{icon}</div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider text-white/40">
          {label}
        </p>
        <p className="truncate font-mono text-sm text-white/90 tabular-nums">
          {value}
        </p>
      </div>
    </div>
  );
}

export function TelemetryHUD() {
  const telemetry = useIssStore((s) => s.telemetry);
  const over = useIssStore((s) => s.over);
  const lastUpdated = useIssStore((s) => s.lastUpdated);
  const now = useUtcClock();

  const age = lastUpdated ? now.getTime() - lastUpdated : Infinity;
  const status: "connecting" | "stale" | "live" =
    telemetry == null ? "connecting" : age > STALE_MS ? "stale" : "live";
  const daylight = telemetry?.visibility === "daylight";

  const statusStyle = {
    live: { dot: "animate-pulse bg-emerald-400", label: "Live" },
    stale: { dot: "animate-pulse bg-amber-400", label: "Reconnecting" },
    connecting: { dot: "bg-amber-400", label: "Connecting" },
  }[status];

  return (
    <div className="pointer-events-auto w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-white/[0.08] bg-black/35 p-4 shadow-2xl backdrop-blur-2xl backdrop-saturate-150">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Orbit className="h-4 w-4 text-sky-400" />
          <h1 className="text-sm font-semibold tracking-wide text-white">
            ISS Tracker
          </h1>
        </div>
        <span className="flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
          <span className="text-[10px] uppercase tracking-wider text-white/50">
            {statusStyle.label}
          </span>
        </span>
      </div>

      <UtcClock now={now} />

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/10 pt-3">
        <Stat
          icon={<MapPin className="h-4 w-4" />}
          label="Latitude"
          value={telemetry ? formatLat(telemetry.latitude) : "—"}
        />
        <Stat
          icon={<MapPin className="h-4 w-4" />}
          label="Longitude"
          value={telemetry ? formatLon(telemetry.longitude) : "—"}
        />
        <Stat
          icon={<Mountain className="h-4 w-4" />}
          label="Altitude"
          value={telemetry ? `${telemetry.altitudeKm.toFixed(1)} km` : "—"}
        />
        <Stat
          icon={<Gauge className="h-4 w-4" />}
          label="Velocity"
          value={
            telemetry
              ? `${Math.round(telemetry.velocityKmh).toLocaleString()} km/h`
              : "—"
          }
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
        <Stat
          icon={<MapPin className="h-4 w-4" />}
          label="Currently over"
          value={over ? over.label : "—"}
        />
        {telemetry && (
          <span
            className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium ${
              daylight
                ? "bg-amber-400/15 text-amber-300"
                : "bg-indigo-400/15 text-indigo-300"
            }`}
          >
            {daylight ? (
              <Sun className="h-3 w-3" />
            ) : (
              <Moon className="h-3 w-3" />
            )}
            {daylight ? "Daylight" : "Eclipsed"}
          </span>
        )}
      </div>

      {status === "stale" && (
        <p className="mt-2 text-[10px] text-amber-400/80">
          Reconnecting — showing last known position.
        </p>
      )}
    </div>
  );
}
