"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Thin progress bar at the top of the screen. It starts the instant someone taps a link to another page
 * (so the tap always feels answered, even on a slow phone connection) and finishes when the new page arrives.
 * Links that only change the query (filters, sorting, pages) are left alone.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const safety = useRef(0);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      setState("loading");
      // If the page never arrives (offline, error), the bar must not hang forever.
      window.clearTimeout(safety.current);
      safety.current = window.setTimeout(() => setState("idle"), 10_000);
    }
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(safety.current);
    };
  }, []);

  useEffect(() => {
    setState((s) => (s === "loading" ? "done" : s));
    const id = window.setTimeout(() => setState((s) => (s === "done" ? "idle" : s)), 450);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return <div aria-hidden="true" data-state={state} className="route-progress" />;
}
