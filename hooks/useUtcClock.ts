"use client";

import { useEffect, useState } from "react";

/** Ticks once per second; returns the current Date (read as UTC in the UI). */
export function useUtcClock(): Date {
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}
