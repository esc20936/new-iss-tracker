"use client";

import { create } from "zustand";
import type { GeoOver, IssTelemetry, Tle } from "@/lib/types";

interface IssState {
  telemetry: IssTelemetry | null;
  over: GeoOver | null;
  tle: Tle | null;
  /** Epoch ms of the last successful telemetry update (for staleness). */
  lastUpdated: number | null;
  /** Ground stations currently within range (written by the scene). */
  nearby: string[];
  setTelemetry: (t: IssTelemetry) => void;
  setOver: (o: GeoOver) => void;
  setTle: (t: Tle | null) => void;
  setNearby: (names: string[]) => void;
}

export const useIssStore = create<IssState>((set) => ({
  telemetry: null,
  over: null,
  tle: null,
  lastUpdated: null,
  nearby: [],
  setTelemetry: (telemetry) => set({ telemetry, lastUpdated: Date.now() }),
  setOver: (over) => set({ over }),
  setTle: (tle) => set({ tle }),
  setNearby: (nearby) => set({ nearby }),
}));
