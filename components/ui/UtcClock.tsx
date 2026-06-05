"use client";

import { useUtcClock } from "@/hooks/useUtcClock";

export function UtcClock({ now: external }: { now?: Date }) {
  const internal = useUtcClock();
  const now = external ?? internal;
  const date = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const time = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "UTC",
  });

  return (
    <div className="flex items-baseline justify-between">
      <span className="font-mono text-xs text-white/50">{date}</span>
      <span className="font-mono text-sm tabular-nums text-white/80">
        {time}{" "}
        <span className="text-[10px] text-white/40">UTC</span>
      </span>
    </div>
  );
}
