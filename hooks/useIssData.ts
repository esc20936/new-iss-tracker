"use client";

import { useEffect, useRef, useState } from "react";
import { fetchIss } from "@/lib/iss";
import type { IssTelemetry } from "@/lib/types";
import { ISS_POLL_MS } from "@/lib/constants";

interface IssDataState {
  data: IssTelemetry | null;
  error: string | null;
}

/**
 * Polls /api/iss on an interval. Pauses while the tab is hidden and resumes
 * (with an immediate fetch) when it becomes visible again.
 */
/** Fast retry after a failed poll, capped, so a hiccup recovers quickly. */
const RETRY_MS = 1500;

export function useIssData(): IssDataState {
  const [state, setState] = useState<IssDataState>({ data: null, error: null });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const retry = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    let controller: AbortController | null = null;

    const load = async () => {
      if (document.hidden) return;
      controller?.abort();
      controller = new AbortController();
      try {
        const data = await fetchIss(controller.signal);
        if (!cancelled) setState({ data, error: null });
      } catch (err) {
        if (!cancelled && (err as Error).name !== "AbortError") {
          setState((s) => ({ data: s.data, error: (err as Error).message }));
          // Retry sooner than the regular interval after a failure.
          if (!retry.current) {
            retry.current = setTimeout(() => {
              retry.current = null;
              load();
            }, RETRY_MS);
          }
        }
      }
    };

    const start = () => {
      if (timer.current) return;
      load();
      timer.current = setInterval(load, ISS_POLL_MS);
    };
    const stop = () => {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
      if (retry.current) clearTimeout(retry.current);
      retry.current = null;
    };

    const onVisibility = () => (document.hidden ? stop() : start());

    start();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      controller?.abort();
      stop();
      if (retry.current) clearTimeout(retry.current);
      retry.current = null;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return state;
}
