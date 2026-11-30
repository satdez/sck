"use client";

import { useEffect, useState } from "react";

/** A panel's open/closed state, remembered per browser. Starts open on the server and first paint. */
export function usePanel(key: string, initial = true) {
  const [open, setOpen] = useState(initial);
  useEffect(() => {
    try {
      const v = localStorage.getItem(`solo.panel.${key}`);
      if (v === "open" || v === "closed") setOpen(v === "open");
    } catch {}
  }, [key]);
  const set = (o: boolean) => {
    setOpen(o);
    try {
      localStorage.setItem(`solo.panel.${key}`, o ? "open" : "closed");
    } catch {}
  };
  return [open, set] as const;
}
