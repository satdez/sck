/**
 * Banner art for the /assets lab. Every piece is one SVG on a 1600×900 canvas (sliced to the stage's format),
 * animated with CSS only, so the lab can scrub speed and pause through the Web Animations API.
 *
 * Layering rule: an element that has a `transform` attribute never carries an animated class. Position lives on an
 * outer <g transform>, motion on inner groups, one transform property per layer (translate / scale / rotate), so
 * entrance and idle loops compose instead of overwriting each other. Styles: assets.css.
 */
import type { CSSProperties, ReactNode } from "react";

const v = (o: Record<string, string | number>) => o as CSSProperties;

/** Deterministic random, so server and client draw the same art. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A four-point sparkle with concave sides. */
const sparkle = (r: number, k = 0.16) => {
  const i = r * k;
  return `M0,${-r} C${i},${-i} ${i},${-i} ${r},0 C${i},${i} ${i},${i} 0,${r} C${-i},${i} ${-i},${i} ${-r},0 C${-i},${-i} ${-i},${-i} 0,${-r}Z`;
};

const starPath = (n: number, R: number, r: number) => {
  const p: string[] = [];
  for (let k = 0; k < n * 2; k++) {
    const a = (k * Math.PI) / n - Math.PI / 2;
    const rr = k % 2 ? r : R;
    p.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${p.join("L")}Z`;
};

const HEART = "M0,80 C-120,0 -110,-90 -40,-90 C-15,-90 0,-70 0,-55 C0,-70 15,-90 40,-90 C110,-90 120,0 0,80Z";

/* ───────────────────────────── 1 · Spotlight ───────────────────────────── */

const SPOT_RAYS = [
  { a: -172, w: 7, c: "#dcdcf0", e: "#ffffff" },
  { a: -152, w: 11, c: "#ff4fbf", e: "#ffb3e3" },
  { a: -128, w: 5, c: "#5868ff", e: "#c3caff" },
  { a: -104, w: 7, c: "#2236ff", e: "#8c9bff" },
  { a: -70, w: 6, c: "#ff3fbf", e: "#ffa6de" },
  { a: -46, w: 9, c: "#ffae3a", e: "#ffe0ad" },
  { a: -24, w: 5, c: "#ff5fd0", e: "#ffd0ef" },
  { a: -6, w: 8, c: "#4d5dff", e: "#b4bdff" },
];

export function Spotlight() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="al-svg">
      <defs>
        {SPOT_RAYS.map((r, i) => (
          <linearGradient key={i} id={`sp-r${i}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.22" stopColor={r.c} stopOpacity="0.95" />
            <stop offset="1" stopColor={r.e} stopOpacity="0.55" />
          </linearGradient>
        ))}
        <linearGradient id="sp-frame" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#ff66cf" />
          <stop offset="0.5" stopColor="#9a5cff" />
          <stop offset="1" stopColor="#5a6bff" />
        </linearGradient>
        <radialGradient id="sp-heart" cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#ff8fd6" />
          <stop offset="1" stopColor="#d62f8f" />
        </radialGradient>
        <radialGradient id="sp-orb" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#ebbfd2" />
          <stop offset="1" stopColor="#8b6283" />
        </radialGradient>
        <filter id="sp-soft" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="sp-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="40" />
        </filter>
      </defs>
      <rect width="1600" height="900" fill="#f3f2fa" />

      <g transform="translate(800 640)" filter="url(#sp-soft)">
        {SPOT_RAYS.map((r, i) => {
          const h = Math.tan((r.w * Math.PI) / 360) * 1500;
          return (
            <g key={i} transform={`rotate(${r.a})`}>
              <g className="sp-sway" style={v({ "--b": `${5 + (i % 3) * 1.3}s`, "--sw": `${i % 2 ? 2.4 : -2.4}deg` })}>
                <polygon className="sp-ray" style={v({ "--d": `${80 + i * 55}ms` })} points={`0,0 1500,${-h} 1500,${h}`} fill={`url(#sp-r${i})`} />
              </g>
            </g>
          );
        })}
      </g>

      <ellipse className="sp-pool" cx="800" cy="700" rx="360" ry="120" fill="#fff" filter="url(#sp-glow)" />

      <g className="sp-frame">
        <rect x="590" y="140" width="420" height="560" rx="4" fill="url(#sp-frame)" stroke="#fff" strokeWidth="5" />
        <ellipse cx="800" cy="690" rx="190" ry="70" fill="#fff" opacity="0.85" filter="url(#sp-glow)" />
        <g transform="translate(800 430)">
          <g className="sp-float">
            <g className="sp-pop">
              <path d={HEART} transform="scale(1.25)" fill="url(#sp-heart)" />
              <ellipse cx="-48" cy="-62" rx="34" ry="16" transform="rotate(-28 -48 -62)" fill="#fff" opacity="0.7" />
            </g>
          </g>
        </g>
      </g>

      {[
        [598, 700, 1],
        [1002, 700, 2],
      ].map(([x, y, i]) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="sp-orb" style={v({ "--d": `${700 + i * 90}ms`, "--b": `${3 + i * 0.6}s` })}>
            <circle r="34" fill="url(#sp-orb)" />
          </g>
        </g>
      ))}

      {[
        { x: 1200, y: 270, r: 120, c: "#16131f", d: 900 },
        { x: 640, y: 320, r: 64, c: "#ffffff", d: 1050 },
        { x: 470, y: 560, r: 30, c: "#ffffff", d: 1200 },
      ].map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y})`}>
          <g className="sp-twinkle" style={v({ "--d": `${s.d}ms`, "--b": `${2.2 + i * 0.7}s` })}>
            <path d={sparkle(s.r, 0.1)} fill={s.c} />
          </g>
        </g>
      ))}
      {[
        [1340, 260, 12],
        [230, 300, 6],
        [1460, 520, 5],
      ].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle className="sp-dot" style={v({ "--d": `${1100 + i * 120}ms` })} r={r} fill="#3445ff" />
        </g>
      ))}
    </svg>
  );
}

/* ───────────────────────────── 2 · Impact ───────────────────────────── */

const IMPACT = (() => {
  const r = rng(7);
  const lines = Array.from({ length: 46 }, () => ({
    a: -180 + r() * 180,
    w: 1.5 + r() * 6,
    len: 14 + r() * 22,
    dur: 0.9 + r() * 1.1,
    delay: -r() * 2,
    o: 0.35 + r() * 0.6,
  }));
  const rocks = Array.from({ length: 7 }, (_, i) => ({
    a: -170 + (i * 160) / 6 + r() * 10,
    rx: 30 + r() * 26,
    ry: 18 + r() * 12,
    dur: 3.2 + r() * 1.6,
    delay: -r() * 4,
  }));
  return { lines, rocks };
})();

const CLOUD = [
  [80, 840, 120], [230, 800, 110], [380, 830, 90], [520, 790, 120], [690, 820, 80],
  [900, 830, 90], [1060, 790, 120], [1220, 820, 100], [1370, 800, 110], [1520, 830, 120],
];

export function Impact() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="al-svg">
      <defs>
        <radialGradient id="im-sky" cx="800" cy="720" r="1100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.1" stopColor="#c9d4ff" />
          <stop offset="0.3" stopColor="#5a72f0" />
          <stop offset="0.6" stopColor="#1f2d95" />
          <stop offset="1" stopColor="#0b1140" />
        </radialGradient>
        <linearGradient id="im-cloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#c7d0f0" />
          <stop offset="1" stopColor="#7b88c2" />
        </linearGradient>
        <filter id="im-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="30" />
        </filter>
      </defs>
      <rect width="1600" height="900" fill="url(#im-sky)" />

      <g transform="translate(800 720)">
        <circle className="im-flash" r="260" fill="#fff" filter="url(#im-blur)" />
        {IMPACT.lines.map((l, i) => (
          <g key={i} transform={`rotate(${l.a.toFixed(1)})`}>
            <line
              className="im-line"
              x1="40"
              x2="1500"
              pathLength={100}
              stroke="#fff"
              strokeOpacity={l.o.toFixed(2)}
              strokeWidth={l.w.toFixed(1)}
              strokeLinecap="round"
              style={v({ "--len": l.len.toFixed(1), "--b": `${l.dur.toFixed(2)}s`, "--d": `${l.delay.toFixed(2)}s`, strokeDasharray: `${l.len.toFixed(1)} 300` })}
            />
          </g>
        ))}
        {IMPACT.rocks.map((k, i) => (
          <g key={i} transform={`rotate(${k.a.toFixed(1)})`}>
            <g className="im-rock" style={v({ "--b": `${k.dur.toFixed(2)}s`, "--d": `${k.delay.toFixed(2)}s` })}>
              <ellipse rx={k.rx.toFixed(0)} ry={k.ry.toFixed(0)} fill="#0c1033" />
            </g>
          </g>
        ))}
      </g>

      {[
        "M-60,120 C300,160 560,380 760,700",
        "M1660,80 C1300,140 1040,380 840,700",
        "M-40,420 C240,430 520,560 720,710",
      ].map((d, i) => (
        <path key={i} className="im-arc" style={v({ "--d": `${200 + i * 160}ms` })} d={d} pathLength={1} fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth={6 - i} strokeLinecap="round" />
      ))}

      {[
        [460, 260, 40],
        [1180, 210, 26],
        [990, 480, 18],
      ].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="sp-twinkle" style={v({ "--d": `${600 + i * 160}ms`, "--b": `${1.8 + i * 0.5}s` })}>
            <path d={sparkle(r, 0.1)} fill="#fff" />
          </g>
        </g>
      ))}

      <g className="im-ground">
        {CLOUD.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="url(#im-cloud)" />
        ))}
        <rect y="860" width="1600" height="60" fill="#0f3b3a" />
      </g>
    </svg>
  );
}

/* ───────────────────────────── 3 · Neon script ───────────────────────────── */

const NEON_PATH = (() => {
  // a prolate cycloid: loops when b > a
  const a = 58, b = 118, t0 = -1.6, t1 = Math.PI * 6 + 1.6;
  const pts: string[] = [];
  const steps = 320;
  const span = a * (t1 - t0);
  for (let s = 0; s <= steps; s++) {
    const t = t0 + ((t1 - t0) * s) / steps;
    const x = 800 - span / 2 + a * (t - t0) - b * Math.sin(t);
    const y = 470 + b * 0.92 * Math.cos(t) - 30 * Math.sin(t * 0.5);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${pts.join("L")}`;
})();

export function NeonScript() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="al-svg">
      <defs>
        <linearGradient id="ne-tube" x1="260" y1="0" x2="1340" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#eef2ff" />
          <stop offset="0.2" stopColor="#6d86ff" />
          <stop offset="0.42" stopColor="#3b3fff" />
          <stop offset="0.62" stopColor="#ff4fbf" />
          <stop offset="0.82" stopColor="#8a62ff" />
          <stop offset="1" stopColor="#eef2ff" />
        </linearGradient>
        <radialGradient id="ne-bg" cx="0.5" cy="0.55" r="0.7">
          <stop offset="0" stopColor="#15142a" />
          <stop offset="1" stopColor="#050509" />
        </radialGradient>
        <filter id="ne-glow" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <filter id="ne-soft">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <rect width="1600" height="900" fill="url(#ne-bg)" />
      <ellipse className="ne-floor" cx="800" cy="700" rx="560" ry="60" fill="#5a4cff" opacity="0.25" filter="url(#ne-glow)" />
      <path className="ne-draw ne-halo" d={NEON_PATH} pathLength={1} fill="none" stroke="url(#ne-tube)" strokeWidth="80" strokeLinecap="round" strokeLinejoin="round" filter="url(#ne-glow)" />
      <path className="ne-draw" d={NEON_PATH} pathLength={1} fill="none" stroke="url(#ne-tube)" strokeWidth="44" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(0 6)">
        <path className="ne-draw" d={NEON_PATH} pathLength={1} fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" filter="url(#ne-soft)" />
      </g>
      <g transform="translate(0 -10)">
        <path className="ne-draw" d={NEON_PATH} pathLength={1} fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" filter="url(#ne-soft)" />
      </g>
      <path className="ne-pulse" d={NEON_PATH} pathLength={1} fill="none" stroke="#fff" strokeWidth="18" strokeLinecap="round" filter="url(#ne-soft)" />
    </svg>
  );
}

/* ───────────────────────────── 4 · Glitch ───────────────────────────── */

const GLITCH = (() => {
  const r = rng(21);
  const cols = ["#0b0b18", "#0b0b18", "#ffffff", "#ffffff", "#e8e9f5", "#ff7ad9", "#ff4a3d", "#c9cdff"];
  const bars: { x: number; y: number; w: number; h: number; c: string; k: number; b: number; d: number }[] = [];
  for (let i = 0; i < 22; i++) {
    const y = 170 + i * 22 + r() * 8;
    const w = 120 + r() * 420;
    const x = 240 + (i / 22) * 420 + r() * 520 - w / 2 + 160;
    bars.push({ x, y, w, h: 14 + r() * 22, c: cols[Math.floor(r() * cols.length)], k: i % 3, b: 1.4 + r() * 2.2, d: -r() * 3 });
  }
  const ticks = Array.from({ length: 9 }, () => ({ x: 200 + r() * 1200, y: 520 + r() * 300, a: -60 + r() * 120, b: 3 + r() * 4, d: -r() * 6 }));
  return { bars, ticks };
})();

export function Glitch() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="al-svg">
      <rect width="1600" height="900" fill="#3347ff" />
      <rect className="gl-scan" x="0" y="0" width="1600" height="6" fill="#fff" opacity="0.12" />
      {GLITCH.bars.map((b, i) => (
        <g key={i} transform={`translate(${b.x.toFixed(0)} ${b.y.toFixed(0)})`}>
          <g className="gl-in" style={v({ "--d": `${i * 40}ms` })}>
            <rect className={`gl-jit gl-k${b.k}`} style={v({ "--b": `${b.b.toFixed(2)}s`, "--d2": `${b.d.toFixed(2)}s` })} width={b.w.toFixed(0)} height={b.h.toFixed(0)} fill={b.c} />
          </g>
        </g>
      ))}
      <g transform="translate(1180 330)">
        <rect className="gl-flash" width="380" height="5" fill="#ff4a3d" />
      </g>
      {GLITCH.ticks.map((t, i) => (
        <g key={i} transform={`translate(${t.x.toFixed(0)} ${t.y.toFixed(0)})`}>
          <g className="gl-tick" style={v({ "--b": `${t.b.toFixed(2)}s`, "--d": `${t.d.toFixed(2)}s` })}>
            <rect x="-3" y="-22" width="6" height="44" rx="2" transform={`rotate(${t.a.toFixed(0)})`} fill="#fff" opacity="0.85" />
          </g>
        </g>
      ))}
      <g transform="translate(150 760)">
        <path d="M0,0 L-10,40 L50,40" fill="none" stroke="#fff" strokeWidth="8" className="gl-blink" style={v({ "--b": "1.3s" })} />
      </g>
      <rect className="gl-blink" style={v({ "--b": "0.9s" })} x="80" y="800" width="80" height="34" fill="#ffd23a" />
    </svg>
  );
}

/* ───────────────────────────── 5 · Molten drop ───────────────────────────── */

const DROP = "M440,-40 C440,200 400,330 500,480 C590,610 690,670 800,670 C910,670 1010,610 1100,480 C1200,330 1160,200 1160,-40Z";
const FLAMES = "M470,-40 L470,170 L540,300 L580,200 L640,380 L700,240 L760,420 L820,260 L880,400 L930,230 L990,360 L1040,190 L1100,290 L1130,150 L1130,-40Z";
const RAIN = (() => {
  const r = rng(4);
  return Array.from({ length: 26 }, () => ({ x: r() * 1600, len: 6 + r() * 10, b: 1.2 + r() * 1.6, d: -r() * 3, o: 0.15 + r() * 0.35 }));
})();

export function MoltenDrop() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="al-svg">
      <defs>
        <linearGradient id="md-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b40f2" />
          <stop offset="1" stopColor="#4d68ff" />
        </linearGradient>
        <linearGradient id="md-drop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff4f9a" />
          <stop offset="0.35" stopColor="#ff5a45" />
          <stop offset="0.62" stopColor="#ff9a2e" />
          <stop offset="0.82" stopColor="#ffd86e" />
          <stop offset="1" stopColor="#fff4d6" />
        </linearGradient>
        <linearGradient id="md-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff8ab8" />
          <stop offset="1" stopColor="#ffb35a" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="md-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c8ffe9" />
          <stop offset="1" stopColor="#13a874" />
        </linearGradient>
        <linearGradient id="md-cone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0b0" />
          <stop offset="1" stopColor="#ff8a1f" />
        </linearGradient>
        <clipPath id="md-clip">
          <path d={DROP} />
        </clipPath>
        <filter id="md-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="34" />
        </filter>
      </defs>
      <rect width="1600" height="900" fill="url(#md-bg)" />
      {RAIN.map((d, i) => (
        <g key={i} transform={`translate(${d.x.toFixed(0)} 0)`}>
          <line className="md-rain" y1="0" y2="900" pathLength={100} stroke="#fff" strokeOpacity={d.o.toFixed(2)} strokeWidth="3" style={v({ "--b": `${d.b.toFixed(2)}s`, "--d": `${d.d.toFixed(2)}s`, strokeDasharray: `${d.len.toFixed(0)} 200` })} />
        </g>
      ))}
      <g className="md-in">
        <g className="md-wobble">
          <path d={DROP} fill="#ff7a3d" opacity="0.55" filter="url(#md-glow)" />
          <path d={DROP} fill="url(#md-drop)" />
          <g clipPath="url(#md-clip)">
            <path className="md-flame" d={FLAMES} fill="url(#md-flame)" />
            <ellipse className="md-core" cx="800" cy="580" rx="230" ry="120" fill="#fff" filter="url(#md-glow)" />
            <g transform="translate(800 560)">
              <g className="md-tumble">
                <g transform="translate(-90 10) rotate(-30)">
                  <path d="M0,-34 C30,-20 30,20 0,34 C-30,20 -30,-20 0,-34Z" fill="url(#md-leaf)" />
                </g>
                <g transform="translate(70 -20) rotate(40)">
                  <path d="M0,-40 L26,30 Q0,40 -26,30Z" fill="url(#md-cone)" />
                </g>
                <g transform="translate(10 40)">
                  <circle r="14" fill="#fff" opacity="0.9" />
                </g>
              </g>
            </g>
          </g>
          <ellipse cx="640" cy="330" rx="30" ry="120" transform="rotate(14 640 330)" fill="#fff" opacity="0.22" />
        </g>
      </g>
    </svg>
  );
}

/* ───────────────────────────── 6 · Watchers (eyes) ───────────────────────────── */

const EYE = "M-240,30 C-150,-110 40,-150 220,-60 C170,70 -10,140 -240,30Z";

function Eye({ x, flip, id }: { x: number; flip?: boolean; id: string }) {
  return (
    <g transform={`translate(${x} 500) scale(${flip ? -1 : 1} 1)`}>
      <g className="ey-wake">
        <g className="ey-blink">
          <clipPath id={id}>
            <path d={EYE} />
          </clipPath>
          <path d={EYE} fill="url(#ey-white)" />
          <g clipPath={`url(#${id})`}>
            <g className="ey-look">
              <g className="ey-follow" style={v({ "--flip": flip ? -1 : 1 })}>
                <circle r="92" fill="url(#ey-iris)" />
                <circle r="34" fill="#3a0f3f" />
                <circle cx="-26" cy="-30" r="16" fill="#fff" opacity="0.9" />
                <circle cx="30" cy="26" r="7" fill="#fff" opacity="0.6" />
              </g>
            </g>
            <rect x="-260" y="-160" width="520" height="150" fill="url(#ey-lid)" />
          </g>
        </g>
      </g>
    </g>
  );
}

export function Watchers() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="al-svg">
      <defs>
        <radialGradient id="ey-bg" cx="800" cy="120" r="1100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c7d0ff" />
          <stop offset="0.35" stopColor="#5d6fe8" />
          <stop offset="0.75" stopColor="#1a2378" />
          <stop offset="1" stopColor="#0a0e33" />
        </radialGradient>
        <linearGradient id="ey-white" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6defc" />
        </linearGradient>
        <linearGradient id="ey-lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a2378" stopOpacity="0.85" />
          <stop offset="1" stopColor="#1a2378" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ey-iris" cx="0.4" cy="0.38" r="0.7">
          <stop offset="0" stopColor="#ffe4f2" />
          <stop offset="0.35" stopColor="#ff5fa2" />
          <stop offset="0.75" stopColor="#b3307d" />
          <stop offset="1" stopColor="#5b1f8c" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#ey-bg)" />
      <circle cx="800" cy="1180" r="980" fill="#2a3596" opacity="0.5" />
      <g transform="translate(800 520) rotate(-8)">
        <ellipse className="ey-orbit" rx="720" ry="210" pathLength={1} fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="3" />
      </g>
      <Eye x={540} id="ey-l" />
      <Eye x={1060} flip id="ey-r" />
    </svg>
  );
}

/* ───────────────────────────── 7 · Glass primitives ───────────────────────────── */

function Prim({ x, y, z, d, b, children }: { x: number; y: number; z: number; d: number; b: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="pr-par" style={v({ "--z": z })}>
        <g className="pr-in" style={v({ "--d": `${d}ms` })}>
          <g className="pr-bob" style={v({ "--b": `${b}s` })}>
            {children}
          </g>
        </g>
      </g>
    </g>
  );
}

export function Primitives() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="al-svg">
      <defs>
        <linearGradient id="pr-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a40ff" />
          <stop offset="1" stopColor="#4c66ff" />
        </linearGradient>
        <radialGradient id="pr-sphere" cx="0.62" cy="0.36" r="0.8">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset="0.35" stopColor="#ffb04a" />
          <stop offset="0.7" stopColor="#ff8a6a" />
          <stop offset="1" stopColor="#9b5fe0" />
        </radialGradient>
        <linearGradient id="pr-ring" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#dfe4ff" />
          <stop offset="1" stopColor="#7d8cff" />
        </linearGradient>
        <linearGradient id="pr-cyl" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8796ff" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#b9c2ff" />
        </linearGradient>
        <linearGradient id="pr-tube" x1="1200" y1="0" x2="600" y2="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8a5cff" />
          <stop offset="0.5" stopColor="#ff5fc0" />
          <stop offset="1" stopColor="#ff9ad6" />
        </linearGradient>
        <linearGradient id="pr-tri-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5fb8" />
          <stop offset="1" stopColor="#ffd6c2" />
        </linearGradient>
        <linearGradient id="pr-tri-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe4ee" />
          <stop offset="1" stopColor="#ff9fc9" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#pr-bg)" />

      <g className="pr-par" style={v({ "--z": 10 })}>
        <path className="pr-tube" d="M1180,-60 C1080,180 760,200 820,420 C880,640 700,760 560,960" pathLength={1} fill="none" stroke="url(#pr-tube)" strokeWidth="64" strokeLinecap="round" />
        <path className="pr-tube" d="M1180,-60 C1080,180 760,200 820,420 C880,640 700,760 560,960" transform="translate(-12 -6)" pathLength={1} fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="12" strokeLinecap="round" />
      </g>

      <Prim x={940} y={300} z={-14} d={150} b={5.2}>
        <g transform="rotate(-12)">
          <path d="M-110,-40 L40,-90 L140,-30 L-10,20Z" fill="#2a3590" />
          <path d="M-110,-40 L-10,20 L-10,170 L-110,110Z" fill="#0d1445" />
          <path d="M-10,20 L140,-30 L140,120 L-10,170Z" fill="#18206a" />
        </g>
      </Prim>

      <Prim x={1240} y={560} z={26} d={320} b={4.4}>
        <circle r="190" fill="url(#pr-sphere)" />
        <ellipse cx="60" cy="-90" rx="70" ry="38" transform="rotate(-24 60 -90)" fill="#fff" opacity="0.45" />
      </Prim>

      <Prim x={360} y={620} z={22} d={240} b={4.8}>
        <g transform="rotate(-18)">
          <path d="M0,-170 L150,80 L-40,120Z" fill="url(#pr-tri-a)" />
          <path d="M0,-170 L-40,120 L-170,40Z" fill="url(#pr-tri-b)" />
        </g>
      </Prim>

      <Prim x={680} y={650} z={34} d={420} b={5.6}>
        <g transform="rotate(-18)">
          <ellipse rx="210" ry="110" fill="none" stroke="#5b6cff" strokeWidth="78" transform="translate(0 14)" />
          <ellipse rx="210" ry="110" fill="none" stroke="url(#pr-ring)" strokeWidth="70" />
          <ellipse rx="210" ry="110" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="10" transform="translate(-6 -18)" />
        </g>
      </Prim>

      <Prim x={470} y={250} z={-8} d={520} b={4}>
        <g transform="rotate(24)">
          <rect x="-60" y="-80" width="120" height="160" fill="url(#pr-cyl)" />
          <ellipse cy="80" rx="60" ry="22" fill="#a8b3ff" />
          <ellipse cy="-80" rx="60" ry="22" fill="#eef1ff" />
        </g>
      </Prim>

      {[
        [1420, 200, 26, 600],
        [200, 380, 16, 680],
        [1080, 800, 20, 760],
      ].map(([x, y, r, d], i) => (
        <Prim key={i} x={x} y={y} z={40} d={d} b={3.4 + i}>
          <circle r={r} fill="#fff" opacity="0.9" />
        </Prim>
      ))}
    </svg>
  );
}

/* ───────────────────────────── 8 · Glass burst (extruded shapes) ───────────────────────────── */

type Tone = [string, string, string];
const TONES: Record<string, Tone> = {
  pink: ["#ffd3ee", "#ff4fb3", "#6e1048"],
  blue: ["#d4e8ff", "#3c7bff", "#0e2466"],
  lime: ["#f0ffcc", "#8be33a", "#25560c"],
  orange: ["#ffe1b8", "#ff8a1f", "#6b2c00"],
  violet: ["#e6d9ff", "#8a5cff", "#2c1270"],
  red: ["#ffd3cc", "#ff4a3d", "#68100a"],
  cyan: ["#d6fbff", "#29c9f0", "#0a4a66"],
  yellow: ["#fff6b8", "#ffc81f", "#6b4b00"],
};

const SHAPES: Record<string, string> = {
  star: starPath(5, 110, 50),
  heart: HEART,
  bubble: "M-35,-75 H35 A75,75 0 0 1 35,75 H-20 L-70,115 L-52,70 A75,75 0 0 1 -35,-75Z",
  plus: "M-32,-100 H32 V-32 H100 V32 H32 V100 H-32 V32 H-100 V-32 H-32Z",
  gem: "M0,-150 L50,40 L0,120 L-50,40Z",
  pill: "M-60,-46 H60 A46,46 0 0 1 60,46 H-60 A46,46 0 0 1 -60,-46Z",
  coin: "M0,-82 A82,82 0 1 1 0,82 A82,82 0 1 1 0,-82Z",
  burst: starPath(12, 95, 64),
};

const PIECES: { s: string; t: string; x: number; y: number; r: number; k: number }[] = [
  { s: "bubble", t: "blue", x: -40, y: -150, r: -8, k: 1.25 },
  { s: "heart", t: "red", x: 300, y: -40, r: 18, k: 1.1 },
  { s: "star", t: "yellow", x: 220, y: 190, r: 12, k: 1.05 },
  { s: "plus", t: "violet", x: -320, y: 40, r: -14, k: 0.85 },
  { s: "gem", t: "cyan", x: -230, y: 250, r: -38, k: 1 },
  { s: "pill", t: "lime", x: -470, y: -190, r: -28, k: 0.9 },
  { s: "coin", t: "orange", x: 520, y: -230, r: 0, k: 0.75 },
  { s: "burst", t: "pink", x: 560, y: 220, r: 10, k: 0.8 },
  { s: "star", t: "pink", x: -560, y: 230, r: -20, k: 0.55 },
  { s: "plus", t: "lime", x: 120, y: -330, r: 24, k: 0.5 },
];

const GX_RAYS = ["#ff4fb3", "#8a5cff", "#3c7bff", "#29c9f0", "#8be33a", "#ffc81f", "#ff8a1f", "#ff4a3d"];

export function GlassBurst() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="al-svg">
      <defs>
        {Object.entries(TONES).map(([k, [a, b]]) => (
          <linearGradient key={k} id={`gx-${k}`} x1="0.2" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="0.55" stopColor={b} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        {GX_RAYS.map((c, i) => (
          <linearGradient key={i} id={`gx-ray${i}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={c} stopOpacity="0" />
            <stop offset="0.35" stopColor={c} stopOpacity="0.85" />
            <stop offset="1" stopColor={c} stopOpacity="0.15" />
          </linearGradient>
        ))}
        {Object.entries(SHAPES).map(([k, d]) => (
          <clipPath key={k} id={`gx-c-${k}`}>
            <path d={d} />
          </clipPath>
        ))}
        <radialGradient id="gx-bg" cx="0.5" cy="0.52" r="0.7">
          <stop offset="0" stopColor="#1d1a2e" />
          <stop offset="1" stopColor="#060608" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#gx-bg)" />

      <g transform="translate(800 470)">
        <g className="gx-spin">
          {GX_RAYS.map((c, i) => (
            <g key={i} transform={`rotate(${i * 45 + 10})`}>
              <polygon className="sp-ray" style={v({ "--d": `${i * 40}ms` })} points="0,0 1100,-120 1100,120" fill={`url(#gx-ray${i})`} />
            </g>
          ))}
        </g>
      </g>

      {PIECES.map((p, i) => {
        const [, , shade] = TONES[p.t];
        const d = SHAPES[p.s];
        return (
          <g key={i} transform={`translate(${800 + p.x} ${470 + p.y})`}>
            <g className="gx-fly" style={v({ "--dx": `${-p.x}px`, "--dy": `${-p.y}px`, "--d": `${120 + i * 55}ms` })}>
              <g className="gx-float" style={v({ "--b": `${3 + (i % 4) * 0.7}s`, "--sw": `${i % 2 ? 4 : -4}deg` })}>
                <g transform={`rotate(${p.r}) scale(${p.k})`}>
                  {Array.from({ length: 9 }, (_, j) => (
                    <path key={j} d={d} transform={`translate(${(9 - j) * 3} ${(9 - j) * 4})`} fill={shade} opacity={0.55 + j * 0.05} />
                  ))}
                  <path d={d} fill={`url(#gx-${p.t})`} stroke="#fff" strokeOpacity="0.35" strokeWidth="3" />
                  <g clipPath={`url(#gx-c-${p.s})`}>
                    <ellipse cx="-40" cy="-60" rx="90" ry="40" transform="rotate(-30 -40 -60)" fill="#fff" opacity="0.38" />
                  </g>
                  {p.s === "bubble" && [-40, 0, 40].map((cx) => <circle key={cx} cx={cx} cy="0" r="14" fill="#0e2466" />)}
                </g>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
