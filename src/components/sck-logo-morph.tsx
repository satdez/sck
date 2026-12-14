"use client";

import { useEffect, useId, useRef } from "react";

/**
 * The SCK chrome logo as live geometry, so the letters can turn into objects:
 * S and C close their slots and roll into spheres, K fills its notch, rounds its corners and tumbles into a cube.
 * Then they roll on and open back into SCK.
 *
 * Same geometry and finish as icon-assets/sck-logo/build-svg.py (the static sck-logo.svg); keep the two in step.
 * The outlines are rebuilt every frame from one morph value per letter (0 = letter, 1 = object), and each letter's
 * group rotates about its own centre, so the fill and the chrome roll with it.
 *
 * Props: `progress` pins the morph (0..1) for scrubbing; leave it out to loop. Reduced motion shows the still letters.
 */

const R = 300;
const T0 = 30; // half slot thickness
const SX = 300;
const CX = 924;
const KX = 1262;
const KW = 576;
const KH = 584;
const CY = 300;
const VB = "-4 -4 1846 608";
const CUBE_RADIUS = 110;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const n = (v: number) => Math.round(v * 10) / 10;
const chord = (y: number) => Math.sqrt(Math.max(0, R * R - y * y));
const circle = (cx: number) => `M${cx - R} ${CY}A${R} ${R} 0 1 1 ${cx + R} ${CY}A${R} ${R} 0 1 1 ${cx - R} ${CY}Z`;

/** S: upper slot opens right, lower slot opens left (point-symmetric). Slots thin out and slide to the rim. */
function sPath(e: number) {
  const t = T0 * (1 - e);
  if (t < 0.6) return circle(SX);
  const yu = -102;
  const yl = 102;
  const cap = lerp(-2, chord(102 + t) - t, e); // the upper slot's round end (the lower one mirrors it)
  const p = (x: number, y: number) => `${n(SX + x)} ${n(CY + y)}`;
  return (
    `M${p(chord(yu - t), yu - t)}H${n(SX + cap)}A${n(t)} ${n(t)} 0 0 0 ${p(cap, yu + t)}H${n(SX + chord(yu + t))}` +
    `A${R} ${R} 0 0 1 ${p(-chord(yl + t), yl + t)}H${n(SX - cap)}A${n(t)} ${n(t)} 0 0 0 ${p(-cap, yl - t)}` +
    `H${n(SX - chord(yl - t))}A${R} ${R} 0 0 1 ${p(chord(yu - t), yu - t)}Z`
  );
}

/** C: one slot at mid-height opening right. */
function cPath(e: number) {
  const t = T0 * (1 - e);
  if (t < 0.6) return circle(CX);
  const cap = lerp(-2, chord(t) - t, e);
  const p = (x: number, y: number) => `${n(CX + x)} ${n(CY + y)}`;
  return `M${p(chord(t), -t)}H${n(CX + cap)}A${n(t)} ${n(t)} 0 0 0 ${p(cap, t)}H${n(CX + chord(t))}A${R} ${R} 0 1 1 ${p(chord(t), -t)}Z`;
}

/** A polygon with every corner rounded by up to r (a quadratic through the vertex), clamped to half of each edge. */
function roundedPoly(pts: [number, number][], r: number) {
  const len = pts.length;
  let d = "";
  for (let i = 0; i < len; i++) {
    const [x, y] = pts[i];
    const [px, py] = pts[(i - 1 + len) % len];
    const [nx, ny] = pts[(i + 1) % len];
    const lp = Math.hypot(px - x, py - y) || 1;
    const ln = Math.hypot(nx - x, ny - y) || 1;
    const rr = Math.min(r, lp / 2, ln / 2);
    const a: [number, number] = [x + ((px - x) / lp) * rr, y + ((py - y) / lp) * rr];
    const b: [number, number] = [x + ((nx - x) / ln) * rr, y + ((ny - y) / ln) * rr];
    d += `${i === 0 ? "M" : "L"}${n(a[0])} ${n(a[1])}Q${n(x)} ${n(y)} ${n(b[0])} ${n(b[1])}`;
  }
  return d + "Z";
}

/** K: a flag whose notch fills in while the corners round, ending as a rounded square (the cube). */
function kPath(e: number) {
  const h = lerp(KH, KW, e);
  const y = CY - h / 2;
  const apex = KX + lerp(KW * 0.57, KW, e);
  return roundedPoly(
    [
      [KX, y],
      [KX + KW, y],
      [apex, CY],
      [KX + KW, y + h],
      [KX, y + h],
    ],
    CUBE_RADIUS * e,
  );
}

const LETTERS = [
  { k: "s", path: sPath, cx: SX, turn: 360, light: { gold: [0.66, 0.5], violet: [0.08, 0.8], pink: [0.55, 0.1] } },
  { k: "c", path: cPath, cx: CX, turn: 360, light: { gold: [0.62, 0.62], violet: [0.1, 0.95], pink: [0.45, 0.08] } },
  { k: "k", path: kPath, cx: KX + KW / 2, turn: 180, light: { gold: [0.8, 0.08], violet: [0.8, 0.8], pink: [0.05, 0.05] } },
] as const;

// Loop timing (ms): hold SCK, roll into objects, hold, roll back into letters. Letters start 90ms apart.
const HOLD_LETTERS = 1400;
const MORPH = 950;
const HOLD_OBJECTS = 900;
const STAGGER = 90;
const CYCLE = HOLD_LETTERS + MORPH + HOLD_OBJECTS + MORPH + 2 * STAGGER;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Morph (0..1) and roll (0..2, in units of the letter's turn) for letter i at time ms in the loop. */
function at(ms: number, i: number) {
  const t = (ms % CYCLE) - i * STAGGER;
  const out = ease(clamp01((t - HOLD_LETTERS) / MORPH));
  const back = ease(clamp01((t - HOLD_LETTERS - MORPH - HOLD_OBJECTS) / MORPH));
  return { morph: out - back, roll: out + back };
}

export function SckLogoMorph({ progress, className, title = "SCK" }: { progress?: number; className?: string; title?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (s: string) => `${uid}-${s}`;
  const shapes = useRef<(SVGPathElement | null)[]>([]);
  const groups = useRef<(SVGGElement | null)[]>([]);
  const specs = useRef<(SVGElement | null)[]>([]);
  const specFills = useRef<(SVGRadialGradientElement | null)[]>([]);

  useEffect(() => {
    const draw = (states: { morph: number; roll: number }[]) => {
      LETTERS.forEach((L, i) => {
        const { morph, roll } = states[i];
        const angle = roll * L.turn;
        shapes.current[i]?.setAttribute("d", L.path(morph));
        // a square turned 45° is 1.41x as wide, so the K shrinks while it's on a corner and keeps clear of the C
        const rad = (angle * Math.PI) / 180;
        const fit = L.k === "k" ? lerp(1, 1 / (Math.abs(Math.cos(rad)) + Math.abs(Math.sin(rad))), 0.85) : 1;
        groups.current[i]?.setAttribute(
          "transform",
          `rotate(${n(angle)} ${L.cx} ${CY})` + (fit < 0.999 ? ` translate(${L.cx} ${CY}) scale(${fit.toFixed(3)}) translate(${-L.cx} ${-CY})` : ""),
        );
        // the object's highlight stays put while the body rolls under it
        specFills.current[i]?.setAttribute("gradientTransform", `rotate(${n(-angle)} .5 .5)`);
        specs.current[i]?.setAttribute("opacity", String(n(morph * morph * 100) / 100));
      });
    };

    if (progress !== undefined) {
      const e = ease(clamp01(progress));
      draw(LETTERS.map(() => ({ morph: e, roll: e })));
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(LETTERS.map(() => ({ morph: 0, roll: 0 })));
      return;
    }
    // run off the page clock, not a per-mount start time: a re-mounted header (the app shell rebuilds it on some
    // updates) carries on mid-loop instead of restarting on "hold SCK" forever, and every copy on screen stays in step
    let raf = 0;
    const tick = (now: number) => {
      draw(LETTERS.map((_, i) => at(now, i)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  const ring = (name: string, a: number, b: number, color: string, op: number) => (
    <filter id={id(name)} x="-2%" y="-2%" width="104%" height="104%">
      <feMorphology in="SourceAlpha" operator="erode" radius={a} result="o" />
      <feMorphology in="SourceAlpha" operator="erode" radius={b} result="i" />
      <feComposite in="o" in2="i" operator="out" result="r" />
      <feGaussianBlur in="r" stdDeviation=".6" result="rb" />
      <feFlood floodColor={color} floodOpacity={op} />
      <feComposite in2="rb" operator="in" />
    </filter>
  );

  return (
    <svg viewBox={VB} className={className} role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg" overflow="visible">
      <defs>
        <linearGradient id={id("rim")} x1="0" y1="0" x2=".45" y2="1">
          <stop offset="0" stopColor="#ffe3a0" />
          <stop offset=".14" stopColor="#ff3d9a" />
          <stop offset=".3" stopColor="#5a1468" />
          <stop offset=".46" stopColor="#ff6a2a" />
          <stop offset=".6" stopColor="#ffd84a" />
          <stop offset=".72" stopColor="#3a0d2a" />
          <stop offset=".84" stopColor="#2fe0ff" />
          <stop offset=".93" stopColor="#3550ff" />
          <stop offset="1" stopColor="#8a2cff" />
        </linearGradient>
        <linearGradient id={id("base")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff1f86" />
          <stop offset=".32" stopColor="#d0082a" />
          <stop offset=".55" stopColor="#a3001c" />
          <stop offset=".8" stopColor="#ff5a0a" />
          <stop offset="1" stopColor="#ff9a12" />
        </linearGradient>
        <radialGradient id={id("gloss")} cx=".3" cy=".18" r=".75">
          <stop offset="0" stopColor="#fff" stopOpacity=".2" />
          <stop offset=".55" stopColor="#fff" stopOpacity=".03" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        {ring("groove", 9, 13, "#1a020c", 0.7)}
        {ring("bevel", 13, 16, "#fff2d6", 0.55)}
        <filter id={id("soft")} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        {LETTERS.map((L, i) => (
          <g key={L.k}>
            <radialGradient id={id(`gold-${L.k}`)} cx={L.light.gold[0]} cy={L.light.gold[1]} r=".55">
              <stop offset="0" stopColor="#fff04a" />
              <stop offset=".2" stopColor="#ffcc10" />
              <stop offset=".55" stopColor="#ff7a0a" stopOpacity=".5" />
              <stop offset="1" stopColor="#ff5a00" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={id(`violet-${L.k}`)} cx={L.light.violet[0]} cy={L.light.violet[1]} r=".5">
              <stop offset="0" stopColor="#6a2cff" />
              <stop offset=".45" stopColor="#a21fd6" stopOpacity=".7" />
              <stop offset="1" stopColor="#a21fd6" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={id(`pink-${L.k}`)} cx={L.light.pink[0]} cy={L.light.pink[1]} r=".55">
              <stop offset="0" stopColor="#ff28ae" />
              <stop offset=".5" stopColor="#e8108a" stopOpacity=".4" />
              <stop offset="1" stopColor="#ff1f9a" stopOpacity="0" />
            </radialGradient>
            {/* the object's light: a hot spot top-left and a shadowed far side, so the ball / cube reads as 3D */}
            <radialGradient
              id={id(`spec-${L.k}`)}
              ref={(el) => {
                specFills.current[i] = el;
              }}
              cx=".34"
              cy=".3"
              r=".78"
              fx=".3"
              fy=".24"
            >
              <stop offset="0" stopColor="#fff" stopOpacity=".7" />
              <stop offset=".16" stopColor="#fff" stopOpacity=".18" />
              <stop offset=".5" stopColor="#fff" stopOpacity="0" />
              <stop offset=".82" stopColor="#2a0018" stopOpacity=".25" />
              <stop offset="1" stopColor="#14000c" stopOpacity=".55" />
            </radialGradient>
            <path
              id={id(`${L.k}-shape`)}
              ref={(el) => {
                shapes.current[i] = el;
              }}
              d={L.path(0)}
            />
            <clipPath id={id(`${L.k}-clip`)}>
              <use href={`#${id(`${L.k}-shape`)}`} />
            </clipPath>
          </g>
        ))}
      </defs>

      {LETTERS.map((L, i) => {
        const href = `#${id(`${L.k}-shape`)}`;
        return (
          <g
            key={L.k}
            className="sck-letter"
            data-letter={L.k}
            ref={(el) => {
              groups.current[i] = el;
            }}
          >
            <g clipPath={`url(#${id(`${L.k}-clip`)})`}>
              <use href={href} fill={`url(#${id("base")})`} />
              <use href={href} fill={`url(#${id(`pink-${L.k}`)})`} />
              <use href={href} fill={`url(#${id(`violet-${L.k}`)})`} />
              <use href={href} fill={`url(#${id(`gold-${L.k}`)})`} />
              <use href={href} fill={`url(#${id("gloss")})`} />
              <use
                href={href}
                fill={`url(#${id(`spec-${L.k}`)})`}
                opacity="0"
                ref={(el) => {
                  specs.current[i] = el;
                }}
              />
              <use href={href} fill="none" stroke="#3a0010" strokeOpacity=".55" strokeWidth="80" filter={`url(#${id("soft")})`} />
              <use href={href} fill="none" stroke={`url(#${id("rim")})`} strokeWidth="18" />
              <use href={href} filter={`url(#${id("groove")})`} />
              <use href={href} filter={`url(#${id("bevel")})`} />
              <use href={href} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
            </g>
            <use href={href} fill="none" stroke={`url(#${id("rim")})`} strokeWidth="2.5" />
          </g>
        );
      })}
    </svg>
  );
}
