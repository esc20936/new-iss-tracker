"use client";

import { create } from "zustand";

type ToggleKey = "followIss" | "showStations" | "showOrbit" | "show2d";

export type IssMarkerStyle = "satellite" | "rocket" | "dot";

interface UiState {
  followIss: boolean;
  showStations: boolean;
  showOrbit: boolean;
  /** Show the 2D ground-track map overlay. */
  show2d: boolean;
  /** Hide all overlay UI (immersive / mobile mode). */
  hideUi: boolean;
  /** How the ISS is drawn on the globe. */
  issMarker: IssMarkerStyle;
  toggle: (key: ToggleKey) => void;
  set: (key: ToggleKey, value: boolean) => void;
  setIssMarker: (style: IssMarkerStyle) => void;
  toggleHideUi: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  followIss: true,
  showStations: true,
  showOrbit: true,
  show2d: false,
  hideUi: false,
  issMarker: "satellite",
  toggle: (key) => set((s) => ({ [key]: !s[key] }) as Partial<UiState>),
  set: (key, value) => set({ [key]: value } as Partial<UiState>),
  setIssMarker: (issMarker) => set({ issMarker }),
  toggleHideUi: () => set((s) => ({ hideUi: !s.hideUi })),
}));
