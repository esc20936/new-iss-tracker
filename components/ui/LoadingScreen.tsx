"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useIssStore } from "@/store/issStore";

/**
 * Brief intro overlay. The globe renders instantly, so we fade out once the
 * first telemetry fix arrives (or after a short fallback timeout).
 */
export function LoadingScreen() {
  const telemetry = useIssStore((s) => s.telemetry);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (telemetry) {
      const t = setTimeout(() => setDone(true), 450);
      return () => clearTimeout(t);
    }
  }, [telemetry]);

  useEffect(() => {
    const t = setTimeout(() => setDone(true), 4500);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05070d]"
        >
          <div className="flex flex-col items-center gap-6 px-8">
            <div className="relative h-16 w-16">
              <div className="absolute inset-0 animate-spin rounded-full border-2 border-white/10 border-t-sky-400" />
              <div className="absolute inset-2 rounded-full bg-sky-400/10 blur-md" />
            </div>
            <div className="text-center">
              <p className="font-mono text-sm uppercase tracking-[0.3em] text-sky-300/90">
                Initializing
              </p>
              <p className="mt-1 text-xs text-white/40">
                Acquiring orbital telemetry
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
