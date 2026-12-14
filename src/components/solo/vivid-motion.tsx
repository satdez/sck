"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

/*
 * Vivid's motion, in JS. The same numbers as vivid.css section 9 (MOTION): decelerating, no bounce, exits quicker.
 * CSS covers press, enter, swap and bloom; this file covers what CSS can't: values that roll, and moves whose direction
 * depends on where you came from.
 */

/** --v-ease-out */
export const V_EASE = [0.23, 1, 0.32, 1] as const;
export const V_EASE_CSS = "cubic-bezier(.23, 1, .32, 1)";
/** selection indicators (tab pill, segmented thumb): critically damped, so it lands without overshoot */
export const V_SPRING = { type: "spring", bounce: 0, duration: 0.35 } as const;

export function prefersReduced() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.uiMotion === "reduced";
}

/** easeOutQuint: close to --v-ease-out, cheap to evaluate per frame */
const easeOut = (p: number) => 1 - Math.pow(1 - p, 5);

/**
 * A figure that rolls to each new value instead of snapping (tabular figures, so the width holds still).
 * `from`: where the very first roll starts (e.g. 0 for a first look); later changes roll from whatever is showing,
 * so a change mid-roll retargets instead of restarting. Reduced motion: the value is set, no roll.
 * The DOM text is written per frame (no re-render per frame). The server HTML carries the real value, so no-JS and the
 * first paint are right.
 */
export function NumberRoll({
  value,
  format,
  from,
  duration = 650,
  delay = 0,
  className = "",
}: {
  value: number;
  format: (n: number) => string;
  from?: number;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const el = useRef<HTMLSpanElement>(null);
  // what the DOM shows right now; refs survive Next's <Activity> hide/show, so a revisit doesn't roll again
  const shown = useRef<number | null>(null);
  const fmt = useRef(format);
  useLayoutEffect(() => {
    fmt.current = format;
  });

  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    const start = shown.current ?? from ?? value;
    const end = value;
    if (start === end || prefersReduced()) {
      shown.current = end;
      node.textContent = fmt.current(end);
      return;
    }
    node.textContent = fmt.current(start);
    let raf = 0;
    let t0 = 0;
    const tick = (t: number) => {
      if (!t0) t0 = t;
      const p = Math.min(1, Math.max(0, (t - t0 - delay) / duration));
      const v = Math.round(start + (end - start) * easeOut(p));
      shown.current = v;
      node.textContent = fmt.current(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // `from` only matters for the first roll
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration, delay]);

  // the first value only: after mount the effect owns the text, so React never writes over a roll in progress
  const [initial] = useState(() => format(value));
  return (
    <span ref={el} className={`tabular-nums ${className}`}>
      {initial}
    </span>
  );
}

/**
 * Slides `ref` in from the side a change came from (±px + fade, 240ms, transform/opacity only). Runs on WAAPI with no
 * fill, so nothing is left on the element afterwards (no stray transform turning it into a containing block).
 * `dir` 0 = no side: a short rise instead. Skipped on the first render, and travel is dropped with reduced motion.
 */
export function useSlideOnChange(
  ref: RefObject<HTMLElement | null>,
  key: string,
  dir: number | ((prev: string, next: string) => number),
  { enabled = true, distance = 14, duration = 240, onMove }: { enabled?: boolean; distance?: number; duration?: number; onMove?: (node: HTMLElement) => void } = {},
) {
  const last = useRef<string | null>(null);
  const dirRef = useRef(dir);
  const moveRef = useRef(onMove);
  useLayoutEffect(() => {
    dirRef.current = dir;
    moveRef.current = onMove;
  });
  useLayoutEffect(() => {
    const prev = last.current;
    last.current = key;
    const node = ref.current;
    if (!enabled || prev === null || prev === key || !node || typeof node.animate !== "function") return;
    moveRef.current?.(node);
    const d = typeof dirRef.current === "function" ? dirRef.current(prev, key) : dirRef.current;
    const reduce = prefersReduced();
    const from = reduce ? "none" : d ? `translate3d(${Math.sign(d) * distance}px,0,0)` : "translate3d(0,6px,0)";
    const a = node.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], { duration: reduce ? 160 : duration, easing: V_EASE_CSS });
    return () => a.cancel();
  }, [key, enabled, ref, distance, duration]);
}

/**
 * Lets the .v-bloom class on the returned ref play once per component instance, then takes it off, so it does
 * not replay when Next's <Activity> shows the page again (a CSS animation restarts whenever display:none lifts).
 */
export function useBloomOnce(ms: number) {
  const done = useRef(false);
  const node = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (done.current) {
      node.current?.classList.remove("v-bloom");
      return;
    }
    const t = setTimeout(() => {
      done.current = true;
      node.current?.classList.remove("v-bloom");
    }, ms);
    return () => clearTimeout(t);
  }, [ms]);
  return node;
}
