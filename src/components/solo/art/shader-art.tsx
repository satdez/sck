"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FALLBACK, FRAGS, VERT, type ShaderKind } from "./shaders";

/**
 * One WebGL canvas running one of the art shaders.
 *
 * Built to be cheap enough to sit inside a UI:
 *  - draws only while on screen (IntersectionObserver) and the tab is visible; time pauses with it, so it
 *    resumes where it left off instead of jumping
 *  - ~30fps (the motion is slow; 60 would only burn battery), device pixel ratio capped at 1.5
 *  - reduced motion (OS or Preferences): one still frame, redrawn only on resize or theme change
 *  - reads the theme surface from a CSS variable and follows theme switches (MutationObserver on <html>)
 *  - releases its GL context on unmount, so navigating around never runs out of contexts
 *  - fades in on its first frame; falls back to a CSS sketch when WebGL isn't there
 */
export function ShaderArt({
  kind,
  className = "",
  style,
  surface = "--ui-panel",
  flip,
  seed = 0,
  pointer = true,
}: {
  kind: ShaderKind;
  className?: string;
  style?: CSSProperties;
  /** the CSS colour variable the art fades into */
  surface?: string;
  /** mirror horizontally (ribbons enter from the right) */
  flip?: boolean;
  /** start time offset, so two of the same kind don't move in lockstep */
  seed?: number;
  /** lean toward the pointer (fine pointers only) */
  pointer?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    // a fresh canvas per run: a released context can't be revived, and StrictMode runs effects twice in dev
    const canvas = document.createElement("canvas");
    // the fade-in lives on the canvas, so an opacity on the host (how quiet a placement is) still applies
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity 900ms cubic-bezier(0.23,1,0.32,1)";
    host.appendChild(canvas);
    // failure is reported after the effect, not during it
    const fail = () => {
      canvas.remove();
      queueMicrotask(() => setFailed(true));
    };
    const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: "low-power", preserveDrawingBuffer: false });
    if (!gl) {
      fail();
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.warn(`[art] ${kind}:`, gl.getShaderInfoLog(sh));
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAGS[kind]));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      fail();
      return;
    }
    gl.useProgram(prog);
    // one triangle that covers the viewport
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uR = u("R"), uT = u("T"), uBG = u("BG"), uDark = u("DARK"), uM = u("M"), uDpr = u("DPR"), uFlip = u("FLIP");

    const root = document.documentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => reduceMq.matches || root.dataset.uiMotion === "reduced";

    // resolve any CSS colour (oklch, color-mix…) to RGB through a 1px 2D canvas
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const readSurface = () => {
      const v = getComputedStyle(canvas).getPropertyValue(surface).trim() || "#ffffff";
      if (!probe) return [1, 1, 1];
      probe.fillStyle = "#fff";
      probe.fillStyle = v;
      probe.fillRect(0, 0, 1, 1);
      const d = probe.getImageData(0, 0, 1, 1).data;
      return [d[0] / 255, d[1] / 255, d[2] / 255];
    };
    let bg = readSurface();
    let dark = root.dataset.uiDark === "true" ? 1 : 0;

    let w = 0, h = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width * dpr));
      h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();

    // pointer, eased toward its target each frame
    const fine = pointer && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      m.tx = Math.min(1.2, Math.max(-0.2, (e.clientX - r.left) / r.width));
      m.ty = Math.min(1.2, Math.max(-0.2, 1 - (e.clientY - r.top) / r.height));
    };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });

    let t = 6 + seed; // a pleasing first frame rather than t=0
    let raf = 0, last = 0, visible = false, first = true;
    const draw = () => {
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uR, w, h);
      gl.uniform1f(uT, t);
      gl.uniform3f(uBG, bg[0], bg[1], bg[2]);
      gl.uniform1f(uDark, dark);
      gl.uniform2f(uM, m.x, m.y);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uFlip, flip ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (first) {
        first = false;
        canvas.style.opacity = "1";
      }
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = now - last;
      if (dt < 32) return;
      last = now;
      t += Math.min(dt, 64) / 1000;
      m.x += (m.tx - m.x) * 0.06;
      m.y += (m.ty - m.y) * 0.06;
      draw();
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (!visible || document.hidden) return;
      if (still()) draw();
      else {
        last = performance.now() - 40;
        raf = requestAnimationFrame(loop);
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      resize();
      if (visible) draw();
    });
    ro.observe(canvas);
    // theme, mode and motion all land as attributes/vars on <html> (ChromePrefs)
    const mo = new MutationObserver(() => {
      bg = readSurface();
      dark = root.dataset.uiDark === "true" ? 1 : 0;
      sync();
    });
    mo.observe(root, { attributes: true, attributeFilter: ["style", "data-ui-dark", "data-ui-motion", "data-ui-skin"] });
    document.addEventListener("visibilitychange", sync);
    reduceMq.addEventListener("change", sync);
    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      setFailed(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduceMq.removeEventListener("change", sync);
      canvas.removeEventListener("webglcontextlost", onLost);
      if (fine) window.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [kind, surface, flip, seed, pointer]);

  if (failed) return <div aria-hidden className={className} style={{ ...style, background: FALLBACK[kind], transform: flip ? "scaleX(-1)" : undefined }} />;
  return <div ref={ref} aria-hidden className={`art-canvas ${className}`} style={style} />;
}
