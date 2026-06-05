"use client";

import { Eye, EyeOff } from "lucide-react";
import { useUiStore } from "@/store/uiStore";

/** Always-visible button to hide/show all overlay UI (immersive mode). */
export function UiToggle() {
  const hideUi = useUiStore((s) => s.hideUi);
  const toggleHideUi = useUiStore((s) => s.toggleHideUi);

  return (
    <button
      type="button"
      onClick={toggleHideUi}
      aria-label={hideUi ? "Show interface" : "Hide interface"}
      className="pointer-events-auto fixed right-3 top-3 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white/70 shadow-xl backdrop-blur-2xl transition-colors hover:text-white"
    >
      {hideUi ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
    </button>
  );
}
