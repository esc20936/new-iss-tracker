"use client";

import { AnimatePresence, motion } from "framer-motion";
import { RadioTower } from "lucide-react";
import { useIssStore } from "@/store/issStore";

export function ProximityList() {
  const nearby = useIssStore((s) => s.nearby);
  if (nearby.length === 0) return null;

  return (
    <div className="pointer-events-auto w-[min(16rem,calc(100vw-1.5rem))] rounded-2xl border border-white/[0.08] bg-black/35 p-3 shadow-2xl backdrop-blur-2xl backdrop-saturate-150">
      <p className="mb-2 flex items-center gap-2 px-1 text-[10px] uppercase tracking-wider text-white/40">
        <RadioTower className="h-3 w-3" />
        Stations in range
      </p>
      <ul className="flex flex-col gap-1">
        <AnimatePresence initial={false}>
          {nearby.map((name) => (
            <motion.li
              key={name}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-white/80"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              {name}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
