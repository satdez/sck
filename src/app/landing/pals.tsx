"use client";

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";

/*
 * The little cast between the intro line and the first chapter: soft, chunky stickers (after the Family wallet's
 * illustrations) that pop in and drift as you scroll, each with its own small life (a twinkle, a coin's wobble). Touch one and the line ripples like a plucked
 * string: it's pressed in, and its neighbours bob after it, later and smaller the further away. Every corner is rounded
 * the same way: the shape is filled and stroked in its own colour with round joins, so a star's points come out soft.
 */

const v = (o: Record<string, string | number>) => o as CSSProperties;

type Pal = {
  kind: "coin" | "star" | "dot" | "spark" | "gold";
  x: number; // centre, % of the band
  y: number;
  size: number; // px at full width
  drift: number; // px it climbs while the band crosses the screen (depth: more = nearer)
  r0: number; // tilt it pops in from, deg
  r1: number; // tilt it drifts to
  color?: string;
};

// one wavy line with the bolt coin on its crest. The wave is the order; each piece is then nudged off it (dx, dy),
// sized and tilted a little differently, and the two sides don't mirror, so it reads hand-placed, not plotted.
// Everything drifts at the same rate, so the line keeps its shape while it scrolls.
const LINE: (Omit<Pal, "x" | "y" | "drift"> & { dx: number; dy: number })[] = [
  { kind: "spark", size: 24, r0: -40, r1: 18, dx: 1.5, dy: -6, color: "#5e9bff" },
  { kind: "gold", size: 54, r0: -30, r1: -14, dx: -1, dy: 4 },
  { kind: "star", size: 86, r0: 40, r1: 9, dx: 1.5, dy: -3 },
  { kind: "gold", size: 36, r0: 35, r1: 22, dx: -2, dy: 7 },
  { kind: "coin", size: 118, r0: 30, r1: -6, dx: 0.5, dy: 0 },
  { kind: "gold", size: 44, r0: -35, r1: -3, dx: 2.5, dy: -5 },
  { kind: "star", size: 70, r0: -45, r1: -16, dx: -1, dy: 6 },
  { kind: "gold", size: 48, r0: 30, r1: 26, dx: 1, dy: -8 },
  { kind: "spark", size: 30, r0: 30, r1: -24, dx: -2.5, dy: 3, color: "#ff8fb8" },
];
const PALS: Pal[] = LINE.map(({ dx, dy, ...p }, i) => {
  const t = i / (LINE.length - 1);
  // the wave itself: crest on the bolt coin; then each piece's own nudge
  const y = 52 - 22 * Math.cos(3 * Math.PI * (t - 0.5));
  return { ...p, x: 5 + t * 90 + dx, y: y + dy, drift: -28 }; // a gentle lift: a bigger climb left a hole under the band
});

// the ripple: how far the touched piece dips, how much is kept per step along the line, the lag per step
const DIP = 14;
const KEEP = 0.72;
const LAG = 70;

export function Pals() {
  const band = useRef<HTMLDivElement>(null);
  const last = useRef<number[]>([]);

  const ripple = (from: number) => {
    const root = band.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // the same piece again within 600ms (a hover that jitters on its edge) doesn't restart the wave
    const now = performance.now();
    if (now - (last.current[from] ?? 0) < 600) return;
    last.current[from] = now;
    root.querySelectorAll<HTMLElement>(".pal-touch").forEach((el, j) => {
      const d = Math.abs(j - from);
      const a = DIP * KEEP ** d;
      if (a < 1.5) return;
      // pressed in, springs past its rest, settles: a damped bob, no turn
      const press = d === 0 ? " scale(0.9, 0.86)" : "";
      el.animate(
        [
          { transform: "translateY(0)" },
          { transform: `translateY(${a}px)${press}`, offset: 0.22 },
          { transform: `translateY(${-a * 0.5}px)`, offset: 0.5 },
          { transform: `translateY(${a * 0.2}px)`, offset: 0.74 },
          { transform: "translateY(0)" },
        ],
        { duration: 900, delay: d * LAG, easing: "ease-in-out", composite: "add" },
      );
    });
  };
  // a fine pointer brushing over a piece plucks it too; a finger plucks on touch
  const pick = (e: PointerEvent) => {
    const i = (e.target as Element).closest<HTMLElement>("[data-i]")?.dataset.i;
    if (i != null) ripple(+i);
  };

  return (
    <div
      ref={band}
      aria-hidden
      onPointerDown={pick}
      onPointerOver={(e) => e.pointerType === "mouse" && pick(e)}
      className="lp-pals relative mx-auto mt-10 h-[clamp(120px,16vw,190px)] max-w-[1000px] sm:mt-14"
    >
      {PALS.map((p, i) => (
        <div
          key={i}
          data-i={i}
          className={`pal pal-${p.kind} absolute`}
          style={v({
            left: `${p.x}%`,
            top: `${p.y}%`,
            // shrinks on small screens, but never to a speck
            width: `clamp(${Math.round(p.size * 0.56)}px, ${(p.size / 10.5).toFixed(2)}vw, ${p.size}px)`,
            "--drift": `${p.drift}px`,
            "--r0": `${p.r0}deg`,
            "--r1": `${p.r1}deg`,
            "--k": i, // pops in left to right, a ripple along the wave
            "--t": `${5.4 + ((i * 1.3) % 2.6)}s`,
            "--ph": `${-((i * 0.9) % 4)}s`,
          })}
        >
          <div className="pal-scroll">
            <div className="pal-touch">
              <div className="pal-idle">
                <svg viewBox="0 0 100 100" className="block h-auto w-full overflow-visible">
                  {ART[p.kind](p.color)}
                </svg>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** rounded-off: the same colour as fill and stroke, round joins */
const soft = (color: string, w = 8) => ({ fill: color, stroke: color, strokeWidth: w, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });
const shine = (cx: number, cy: number, rx: number, ry: number, rot = -30) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${rot} ${cx} ${cy})`} fill="#fff" opacity={0.32} />
);

const ART: Record<Pal["kind"], (color?: string) => ReactNode> = {
  // the Solo bolt coin, tipped back
  coin: () => (
    <g transform="rotate(-16 50 50)">
    <g className="pal-flip">
      <ellipse cx="50" cy="58" rx="40" ry="22" fill="#4f9a1c" />
      <rect x="10" y="50" width="80" height="8" fill="#4f9a1c" />
      <ellipse cx="50" cy="50" rx="40" ry="22" fill="#96ff43" />
      <ellipse cx="50" cy="50" rx="31" ry="16" fill="none" stroke="#7ad934" strokeWidth="2.6" />
      <path d="M54 36L40 52H49.5L45 64 60.5 47.5H51Z" {...soft("#2f6b0c", 2.6)} />
      {shine(33, 42, 9, 3.6, -8)}
    </g>
    </g>
  ),
  // a four-point sparkle
  star: () => (
    <g className="pal-twinkle">
      <path d="M50 10C53 35 65 47 90 50 65 53 53 65 50 90 47 65 35 53 10 50 35 47 47 35 50 10Z" {...soft("#ffb020", 7)} />
      {shine(44, 38, 4, 2.4, -45)}
    </g>
  ),
  // a small gold coin, tipped: rim, face, inner ring, a glint
  gold: () => (
    <g transform="rotate(-14 50 50)">
    <g className="pal-flip">
      <ellipse cx="50" cy="58" rx="42" ry="26" fill="#c98a12" />
      <rect x="8" y="50" width="84" height="8" fill="#c98a12" />
      <ellipse cx="50" cy="50" rx="42" ry="26" fill="#ffc83d" />
      <ellipse cx="50" cy="50" rx="30" ry="17.5" fill="none" stroke="#f0a91c" strokeWidth="5" />
      {shine(34, 40, 10, 4.5, -10)}
    </g>
    </g>
  ),
  dot: (c = "#ffc83d") => <circle cx="50" cy="50" r="46" fill={c} />,
  spark: (c = "#5e9bff") => <path d="M50 12C52 38 62 48 88 50 62 52 52 62 50 88 48 62 38 52 12 50 38 48 48 38 50 12Z" {...soft(c, 10)} />,
};
