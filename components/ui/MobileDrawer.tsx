"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { ControlPanel } from "./ControlPanel";
import { ProximityList } from "./ProximityList";

/** Bottom-sheet controls for small screens. */
export function MobileDrawer() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open controls"
        className="pointer-events-auto fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.08] bg-black/45 text-white shadow-2xl backdrop-blur-2xl backdrop-saturate-150"
      >
        <SlidersHorizontal className="h-5 w-5" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="pointer-events-auto fixed inset-0 z-30 bg-black/50"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="pointer-events-auto fixed inset-x-0 bottom-0 z-40 flex max-h-[80vh] flex-col gap-3 overflow-y-auto rounded-t-3xl border-t border-white/[0.08] bg-black/60 p-4 pb-8 backdrop-blur-2xl backdrop-saturate-150"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">
                  Controls
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close controls"
                  className="rounded-full p-1.5 text-white/60 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ControlPanel />
              <ProximityList />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
