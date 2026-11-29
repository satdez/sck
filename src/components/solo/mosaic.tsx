"use client";

import { useEffect, useRef } from "react";

/**
 * A living pixel mosaic (after Amondo's brand system), in CRED NeoPOP pop colours + Solo lime + the theme ink.
 * Builds in as a wave from the right, then cells keep flickering; on a mouse, cells light up in a trail
 * under the pointer. Canvas, DPR-aware, paused when the tab is hidden, a single still frame for reduced motion.
 * Fill its parent (absolute) and give the parent `relative`; pointer events are read from the parent.
 */
const POPS = ["#FF426F", "#FF8744", "#FFCB45", "#6A35FF", "#96FF43"];

export function Mosaic({ className = "", cell = 14, density = 0.34 }: { className?: string; cell?: number; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.uiMotion === "reduced";

    let cols = 0;
    let rows = 0;
    let alpha = new Float32Array(0); // what's drawn now, eases toward the target
    let base = new Uint8Array(0); // the resting pattern (flickers over time)
    let color = new Uint8Array(0); // 0 = ink, 1.. = POPS[i-1]
    let until = new Float64Array(0); // pointer trail: lit until this time
    let delay = new Float32Array(0); // arrival wave
    let ink = "#f4efe3";
    const t0 = performance.now();

    const pickColor = () => (Math.random() < 0.5 ? 0 : 1 + Math.floor(Math.random() * POPS.length));
    const readInk = () => {
      ink = getComputedStyle(document.documentElement).getPropertyValue("--ui-ink").trim() || ink;
    };

    const layout = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(r.width / cell);
      rows = Math.ceil(r.height / cell);
      const n = cols * rows;
      alpha = new Float32Array(n);
      base = new Uint8Array(n);
      color = new Uint8Array(n);
      until = new Float64Array(n);
      delay = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = i % cols;
        base[i] = Math.random() < density ? 1 : 0;
        color[i] = pickColor();
        // wave from the right edge, with a little jitter so it reads as pixels, not a wipe
        delay[i] = (cols - x) * 28 + Math.random() * 180;
        if (still) alpha[i] = base[i];
      }
    };

    const draw = (now: number) => {
      const r = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      for (let i = 0; i < alpha.length; i++) {
        const lit = now < until[i];
        const on = still ? base[i] : now - t0 > delay[i] && (base[i] === 1 || lit);
        if (!still) alpha[i] += ((on ? 1 : 0) - alpha[i]) * (lit ? 0.5 : 0.14);
        const a = alpha[i];
        if (a < 0.02) continue;
        ctx.globalAlpha = a;
        ctx.fillStyle = color[i] === 0 ? ink : POPS[color[i] - 1];
        ctx.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, cell, cell);
      }
      ctx.globalAlpha = 1;
    };

    readInk();
    layout();

    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      // flicker: every ~110ms re-roll ~1.5% of the cells
      if (now - last > 110) {
        last = now;
        const k = Math.max(1, Math.round(alpha.length * 0.015));
        for (let j = 0; j < k; j++) {
          const i = (Math.random() * alpha.length) | 0;
          base[i] = Math.random() < density ? 1 : 0;
          if (base[i]) color[i] = pickColor();
        }
      }
      draw(now);
    };
    if (still) draw(performance.now());
    else raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still) return;
      const r = canvas.getBoundingClientRect();
      const cx = Math.floor((e.clientX - r.left) / cell);
      const cy = Math.floor((e.clientY - r.top) / cell);
      const now = performance.now();
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || y < 0 || x >= cols || y >= rows || Math.random() < 0.35) continue;
          const i = y * cols + x;
          until[i] = now + 500 + Math.random() * 400;
          color[i] = 1 + Math.floor(Math.random() * POPS.length);
        }
    };

    const ro = new ResizeObserver(() => {
      layout();
      if (still) draw(performance.now());
    });
    ro.observe(canvas);
    host.addEventListener("pointermove", onMove);
    window.addEventListener("sck-ui-prefs", readInk);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      window.removeEventListener("sck-ui-prefs", readInk);
    };
  }, [cell, density]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none ${className}`} />;
}
