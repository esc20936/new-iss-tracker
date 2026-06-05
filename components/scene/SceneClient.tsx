"use client";

import { Globe } from "./Globe";
import { DataController } from "@/components/DataController";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { TelemetryHUD } from "@/components/ui/TelemetryHUD";
import { ControlPanel } from "@/components/ui/ControlPanel";
import { ProximityList } from "@/components/ui/ProximityList";
import { MobileDrawer } from "@/components/ui/MobileDrawer";
import { Map2D } from "@/components/ui/Map2D";
import { UiToggle } from "@/components/ui/UiToggle";
import { ASSETS } from "@/lib/constants";
import { useUiStore } from "@/store/uiStore";

export default function SceneClient() {
  const hideUi = useUiStore((s) => s.hideUi);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#05070d]">
      {/* Starfield backdrop */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-50"
        style={{ backgroundImage: `url(${ASSETS.stars})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#05070d]" />

      {/* Globe */}
      <Globe />

      {/* Headless: owns live data fetching, writes to the store. */}
      <DataController />

      {/* DOM overlay */}
      <LoadingScreen />
      <UiToggle />
      {!hideUi && (
        <>
          <div className="pointer-events-none fixed inset-0 z-10">
            <div className="absolute left-3 top-3">
              <TelemetryHUD />
            </div>
            <div className="absolute right-3 top-14 hidden md:block">
              <ControlPanel />
            </div>
            <div className="absolute bottom-3 left-3 hidden md:block">
              <ProximityList />
            </div>
          </div>
          <Map2D />
          <MobileDrawer />
        </>
      )}
    </div>
  );
}
