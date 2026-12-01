"use client";

import { useEffect, useState } from "react";

export interface Keyboard {
  /** px of the layout viewport the on-screen keyboard covers (0 when closed, or when the page resizes for it) */
  inset: number;
  /** bottom edge of what the user can see, in layout-viewport px: put fixed bars at `top: bottom - height` */
  bottom: number;
  /** visible height (the visual viewport) */
  height: number;
}

/**
 * Tracks the on-screen keyboard through visualViewport. iOS Safari and Android Chrome (resizes-visual) leave
 * the layout viewport alone and shrink the visual one, so fixed bars at bottom:0 end up under the keys.
 */
export function useKeyboard(): Keyboard {
  const [kb, setKb] = useState<Keyboard>(() => measure());
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setKb((prev) => {
        const next = measure();
        return prev.inset === next.inset && prev.bottom === next.bottom && prev.height === next.height ? prev : next;
      }));
    };
    vv.addEventListener("resize", on);
    vv.addEventListener("scroll", on);
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      vv.removeEventListener("resize", on);
      vv.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return kb;
}

function measure(): Keyboard {
  if (typeof window === "undefined" || !window.visualViewport) return { inset: 0, bottom: 0, height: 0 };
  const vv = window.visualViewport;
  const bottom = Math.round(vv.offsetTop + vv.height);
  const inset = Math.max(0, Math.round(window.innerHeight - bottom));
  // pinch zoom also shrinks the visual viewport; only a big gap at the bottom is a keyboard
  return { inset: inset > 120 ? inset : 0, bottom, height: Math.round(vv.height) };
}
