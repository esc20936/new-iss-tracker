"use client";

import {
  Code,
  LocateFixed,
  type LucideIcon,
  Map,
  Radio,
  Spline,
} from "lucide-react";
import { LINKEDIN_URL, REPO_URL } from "@/lib/constants";

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}
import { useUiStore, type IssMarkerStyle } from "@/store/uiStore";

type ToggleKey = "followIss" | "showStations" | "showOrbit" | "show2d";

const ISS_STYLES: { value: IssMarkerStyle; label: string }[] = [
  { value: "satellite", label: "🛰️" },
  { value: "rocket", label: "🚀" },
  { value: "dot", label: "●" },
];

function Toggle({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-sm transition-colors ${
        active
          ? "border-sky-400/40 bg-sky-400/15 text-white"
          : "border-white/10 bg-white/5 text-white/60 hover:bg-white/10"
      }`}
    >
      <span className="flex items-center gap-2.5">
        <Icon className="h-4 w-4" />
        {label}
      </span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
          active ? "bg-sky-400" : "bg-white/15"
        }`}
      >
        <span
          className={`absolute left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
            active ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}

export function ControlPanel() {
  const { followIss, showStations, showOrbit, show2d, toggle, issMarker, setIssMarker } =
    useUiStore();

  const toggles: { key: ToggleKey; icon: LucideIcon; label: string; active: boolean }[] =
    [
      { key: "followIss", icon: LocateFixed, label: "Follow ISS", active: followIss },
      { key: "show2d", icon: Map, label: "2D map", active: show2d },
      { key: "showOrbit", icon: Spline, label: "Orbit path", active: showOrbit },
      { key: "showStations", icon: Radio, label: "Ground stations", active: showStations },
    ];

  return (
    <div className="pointer-events-auto w-[min(15rem,calc(100vw-1.5rem))] rounded-2xl border border-white/[0.08] bg-black/35 p-3 shadow-2xl backdrop-blur-2xl backdrop-saturate-150">
      <p className="mb-2 px-1 text-[10px] uppercase tracking-wider text-white/40">
        Controls
      </p>
      <div className="flex flex-col gap-2">
        {toggles.map((t) => (
          <Toggle
            key={t.key}
            icon={t.icon}
            label={t.label}
            active={t.active}
            onClick={() => toggle(t.key)}
          />
        ))}

        <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
          <p className="mb-1.5 text-[10px] uppercase tracking-wider text-white/40">
            ISS marker
          </p>
          <div className="flex gap-1">
            {ISS_STYLES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setIssMarker(s.value)}
                className={`flex-1 rounded-lg py-1 text-center text-base transition-colors ${
                  issMarker === s.value
                    ? "bg-sky-400/20 ring-1 ring-sky-400/50"
                    : "bg-white/5 hover:bg-white/10"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/10"
        >
          <LinkedinIcon className="h-4 w-4" />
          LinkedIn
        </a>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/10"
        >
          <Code className="h-4 w-4" />
          Source code
        </a>
      </div>
    </div>
  );
}
