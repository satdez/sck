"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Lenis (darkroom.engineering) smooth scrolling, for the landing page only. It drives the window's own scroll, so the
 * CSS scroll-driven parallax (scroll(root), view()) keeps working and simply rides the smoothed position.
 * Touch keeps the native feel (syncTouch off); people who ask for reduced motion get 1:1 scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      anchors: true,
      allowNestedScroll: true, // the swipe rows (looks, store cards) still scroll on their own
      respectReducedMotion: true,
    });
    return () => lenis.destroy();
  }, []);
  return null;
}
