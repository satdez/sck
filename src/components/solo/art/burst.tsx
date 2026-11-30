/**
 * Burst: a glossy Y2K starburst with chrome needles and slotted capsules.
 * Pure SVG + CSS. On arrival the star springs open, the needles shoot out from the centre and the capsules pop,
 * staggered; after that the star turns slowly and the capsules bob. Each layer animates a different transform
 * property (scale / rotate / translate / transform), so the entrance and the idle loops compose instead of fighting.
 * Styles: `.burst*` in globals.css.
 */

const star = (spikes: number[], valley: number) => {
  const n = spikes.length;
  const pts: string[] = [];
  for (let k = 0; k < n * 2; k++) {
    const a = (k * Math.PI) / n - Math.PI / 2;
    const r = k % 2 === 0 ? spikes[k / 2] : valley;
    pts.push(`${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
};

const OUTER = star([64, 40, 54, 42, 66, 38, 56, 44, 62, 40, 52, 43, 66, 39, 55, 45], 23);
const INNER = star([30, 19, 27, 20, 31, 18, 28, 21, 30, 19, 26, 20], 12);

type Hue = "cyan" | "orange" | "pink" | "lime" | "violet";
const HUES: Record<Hue, [string, string, string]> = {
  cyan: ["#d8f8ff", "#4fd2ff", "#127fc4"],
  orange: ["#ffe1c7", "#ff7a3d", "#c43d12"],
  pink: ["#ffe0f3", "#ff5fc8", "#b5207f"],
  lime: ["#f1ffd6", "#b4f53f", "#5e9e12"],
  violet: ["#e7dcff", "#8a5cff", "#4b23b8"],
};

const NEEDLES: { a: number; r: number; len: number; w: number; hue: Hue }[] = [
  { a: -62, r: 50, len: 46, w: 3.6, hue: "cyan" },
  { a: -18, r: 58, len: 34, w: 2.6, hue: "lime" },
  { a: 22, r: 60, len: 30, w: 2.2, hue: "violet" },
  { a: 64, r: 50, len: 44, w: 3.4, hue: "pink" },
  { a: 112, r: 52, len: 40, w: 3.4, hue: "orange" },
  { a: 160, r: 58, len: 36, w: 3.2, hue: "pink" },
  { a: 200, r: 56, len: 34, w: 3, hue: "cyan" },
  { a: 238, r: 62, len: 24, w: 2.4, hue: "orange" },
];

const PILLS: { x: number; y: number; a: number; s: number; hue: Hue | "chrome" }[] = [
  { x: -48, y: -56, a: -18, s: 1, hue: "cyan" },
  { x: 60, y: -46, a: 24, s: 0.95, hue: "pink" },
  { x: -66, y: 46, a: 14, s: 1.15, hue: "lime" },
  { x: 54, y: 62, a: -28, s: 0.7, hue: "chrome" },
];

const DOTS: [number, number, number, string][] = [
  [-74, -8, 2.6, "#ff7a3d"],
  [34, -74, 2, "#4fd2ff"],
  [80, 14, 3, "#4fd2ff"],
  [-22, 80, 2.2, "#ff7a3d"],
  [16, 30, 0, "#fff"],
];

export function Burst({ className = "", size }: { className?: string; size?: number }) {
  return (
    <svg viewBox="-100 -100 200 200" width={size} height={size} className={`burst ${className}`} aria-hidden>
      <defs>
        {(Object.keys(HUES) as Hue[]).map((h) => (
          <linearGradient key={h} id={`bn-${h}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={HUES[h][0]} />
            <stop offset="0.45" stopColor={HUES[h][1]} />
            <stop offset="1" stopColor={HUES[h][2]} />
          </linearGradient>
        ))}
        {(Object.keys(HUES) as Hue[]).map((h) => (
          <radialGradient key={h} id={`bp-${h}`} cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor={HUES[h][0]} />
            <stop offset="0.5" stopColor={HUES[h][1]} />
            <stop offset="1" stopColor={HUES[h][2]} />
          </radialGradient>
        ))}
        <radialGradient id="bp-chrome" cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#8d8da8" />
          <stop offset="0.5" stopColor="#2b2b3d" />
          <stop offset="1" stopColor="#0e0e18" />
        </radialGradient>
        <linearGradient id="b-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4fd2ff" />
          <stop offset="0.5" stopColor="#ff5fc8" />
          <stop offset="1" stopColor="#b4f53f" />
        </linearGradient>
        <radialGradient id="b-star" r="0.5">
          <stop offset="0.25" stopColor="#ffd2ec" />
          <stop offset="0.55" stopColor="#c9ff6a" />
          <stop offset="1" stopColor="#3fdc6a" />
        </radialGradient>
        <radialGradient id="b-inner" r="0.5">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#ffc2e6" />
          <stop offset="1" stopColor="#ff8fd0" />
        </radialGradient>
        <radialGradient id="b-core" r="0.5">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#7af5d9" />
        </radialGradient>
        <linearGradient id="b-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {NEEDLES.map((n, i) => (
        <g key={i} transform={`rotate(${n.a})`}>
          <g className="burst-shoot" style={{ ["--d" as string]: `${120 + i * 45}ms` }}>
            <g className="burst-breathe" style={{ ["--b" as string]: `${2.6 + (i % 3) * 0.7}s` }}>
              <path d={`M${n.r},${-n.w} A${n.w},${n.w} 0 0 0 ${n.r},${n.w} L${n.r + n.len},0 Z`} fill={`url(#bn-${n.hue})`} />
              <path d={`M${n.r + 1},${-n.w * 0.45} L${n.r + n.len * 0.7},${-n.w * 0.08}`} stroke="#fff" strokeOpacity="0.75" strokeWidth={Math.max(0.6, n.w * 0.3)} strokeLinecap="round" />
            </g>
          </g>
        </g>
      ))}

      <g className="burst-star">
        <g className="burst-spin">
          <path d={OUTER} fill="url(#b-star)" />
          <path d={OUTER} fill="url(#b-gloss)" opacity="0.35" />
          <path d={INNER} fill="url(#b-inner)" />
          <circle r="8" fill="url(#b-core)" />
        </g>
      </g>

      {PILLS.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.a}) scale(${p.s})`}>
          <g className="burst-pill" style={{ ["--d" as string]: `${260 + i * 70}ms`, ["--b" as string]: `${3.2 + i * 0.6}s` }}>
            <ellipse rx="13" ry="10" fill={`url(#bp-${p.hue})`} stroke={p.hue === "chrome" ? "url(#b-rim)" : "none"} strokeWidth="1.6" />
            <ellipse rx="10" ry="5" cy="-4.5" fill="#fff" opacity="0.28" />
            <path d="M-3.2,-4 L-4.6,4 M3.6,-4 L2.2,4" stroke={p.hue === "chrome" ? "#9b9bc4" : "rgb(0 0 0 / 0.28)"} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </g>
      ))}

      {DOTS.filter((d) => d[2] > 0).map(([x, y, r, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle className="burst-pill" style={{ ["--d" as string]: `${420 + i * 60}ms`, ["--b" as string]: `${2.4 + i * 0.5}s` }} r={r} fill={c} />
        </g>
      ))}
    </svg>
  );
}
