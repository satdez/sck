"use client";
import { useEffect, useId, useRef } from "react";
import { COIN_D } from "./coin-o";
import { WM_L, WM_O, WM_S } from "./solo-logo";
const W = 390;
const H = 250;
const CX = W / 2;
const BASE = H + 6; // the arches stand on a line just below the asset
// the logo box (viewBox units): 150 x 64, centred; every arch is an even offset of the one inside it
const LOGO_W = 150;
const LOGO_H = 69 * (LOGO_W / 162);
const LOGO_TOP = BASE - 74 - LOGO_H; // leaves room for the tagline under the logo
const GAP = 34; // between arches, sideways and upward alike
const PAD = 26; // logo to the innermost arch
const CS = 1.3889; // the coin's scale inside the wordmark (its 36 box -> the 50-wide o)
// the arch crown is a superellipse centred on the logo; each arch grows both semi-axes by GAP, so the
// family stays evenly spaced and the curve flows straight into the legs (no corner joints)
const CROWN_Y = LOGO_TOP + LOGO_H * 0.62; // where the curve meets the straight legs
const A0 = LOGO_W / 2 + PAD; // innermost half-width
const B0 = CROWN_Y - (LOGO_TOP - PAD); // innermost rise above CROWN_Y
const N = 2.4; // 2 = ellipse; a touch higher reads fuller, like a doorway
/** Arch i: straight legs up from the base line, then a smooth superellipse crown. */
function arch(i) {
    const a = A0 + i * GAP;
    const b = B0 + i * GAP;
    const pts = [];
    const steps = 64;
    for (let k = 0; k <= steps; k++) {
        const t = Math.PI - (k / steps) * Math.PI; // left (pi) over the top to right (0)
        const c = Math.cos(t), sn = Math.sin(t);
        const x = CX + a * Math.sign(c) * Math.abs(c) ** (2 / N);
        const y = CROWN_Y - b * Math.abs(sn) ** (2 / N);
        pts.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
    }
    return `M ${CX - a} ${BASE} L ${pts.join(" L ")} L ${CX + a} ${BASE}`;
}
// innermost to outermost, each dimmer
const ARCH_OPACITY = [0.85, 0.5, 0.28, 0.14];
/** The page's sign-off: the solo wordmark in outline, wrapped in glossy arches, with a soft brand glow rising
 *  from the bottom. Quiet by design: it marks the end of the page, it isn't content. */
/** `bleed`: px the sign-off runs on under a bottom bar, so its glow reaches the screen edge with no cut. */
export function SoloSignoff({ bleed = 0 }) {
    const id = useId().replace(/:/g, "");
    // while the sign-off is on screen, lift the tab bar's dark fade so the glow reaches the very bottom edge
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const root = document.documentElement;
        const io = new IntersectionObserver(([e]) => root.toggleAttribute("data-signoff", e.isIntersecting), { threshold: 0.35 });
        io.observe(el);
        return () => { io.disconnect(); root.removeAttribute("data-signoff"); };
    }, []);
    const s = LOGO_W / 162; // wordmark viewBox is 162 x 69
    const lx = CX - LOGO_W / 2;
    const ly = LOGO_TOP;
    return (<div ref={ref} className="solo-signoff" style={{ marginBottom: -bleed, paddingBottom: bleed }} aria-hidden>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="so-svg">
        <defs>
          {/* gloss: lit from the top left, fading down the legs */}
          <linearGradient id={`g${id}`} x1="0" y1="0" x2=".6" y2="1">
            <stop offset="0" className="so-gloss-hi"/>
            <stop offset=".55" className="so-gloss-mid"/>
            <stop offset="1" stopOpacity="0" className="so-gloss-mid"/>
          </linearGradient>
          {/* brushed metal: bands of light and shade across the letters, a hint of lime at the foot. Drawn in the
            wordmark's own units (162 x 69); the coin gets the same bands mapped into its nested space. */}
          {[
            ["m", 0, 0, 113, 90],
            ["c", 42 - 43 / CS, 13 - 19 / CS, 42 + 70 / CS, 13 + 71 / CS],
        ].map(([k, x1, y1, x2, y2]) => (<linearGradient key={k} id={`${k}${id}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
              <stop offset="0" className="so-metal-hi"/>
              <stop offset=".22" className="so-metal-lo"/>
              <stop offset=".42" className="so-metal-hi"/>
              <stop offset=".62" className="so-metal-lo"/>
              <stop offset=".85" className="so-metal-mid"/>
              <stop offset="1" className="so-metal-mid"/>
            </linearGradient>))}
          {/* the sheen: a narrow band of light that sweeps across the outline, then rests. Same two spaces. */}
          {[
            ["sm", 1],
            ["sc", 1 / CS],
        ].map(([k, f]) => (<linearGradient key={k} id={`${k}${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={36 * f} y2={22 * f}>
              <stop offset="0" stopOpacity="0" className="so-sheen"/>
              <stop offset=".5" className="so-sheen"/>
              <stop offset="1" stopOpacity="0" className="so-sheen"/>
              <animateTransform attributeName="gradientTransform" type="translate" dur="4.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.4;1" keySplines=".45 0 .25 1;0 0 1 1" values={`${-70 * f} ${-20 * f};${190 * f} ${40 * f};${190 * f} ${40 * f}`}/>
            </linearGradient>))}
        </defs>
        {/* stacked layers, outermost (lowest) first: each a faint raised slab with a soft inner shadow under
            its rim, so the inner ones read as sitting on top of the outer ones */}
        <filter id={`b${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
        {/* the layers melt in from the top and away toward the bottom, so neither edge reads as a cut */}
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0"/>
          <stop offset=".24" stopColor="#fff"/>
          <stop offset=".3" stopColor="#fff"/>
          <stop offset=".62" stopColor="#fff" stopOpacity=".45"/>
          <stop offset=".86" stopColor="#fff" stopOpacity="0"/>
        </linearGradient>
        <mask id={`q${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <rect width={W} height={H} fill={`url(#f${id})`}/>
        </mask>
        <g mask={`url(#q${id})`}>
        {[...ARCH_OPACITY].map((o, i) => ({ o, i })).reverse().map(({ o, i }) => (<g key={i}>
            <clipPath id={`k${i}${id}`}><path d={`${arch(i)} Z`}/></clipPath>
            <path d={`${arch(i)} Z`} className="so-layer"/>
            <g clipPath={`url(#k${i}${id})`}>
              <path d={arch(i)} fill="none" className="so-inset" strokeWidth="14" filter={`url(#b${id})`} transform="translate(0 4)"/>
            </g>
            <path d={arch(i)} fill="none" stroke={`url(#g${id})`} strokeWidth="1" style={{ opacity: o }}/>
          </g>))}
        </g>
        {/* the outline twice: the brushed-metal base, then the travelling sheen on top */}
        {["m", "sm"].map((k) => (<g key={k} className={k === "sm" ? "so-sheen-layer" : undefined} transform={`translate(${lx} ${ly}) scale(${s})`} fill="none" stroke={`url(#${k}${id})`} strokeWidth={(k === "sm" ? 1.1 : 0.9) / s} strokeLinejoin="round">
            <path d={WM_S}/>
            <path d={WM_L}/>
            <path d={WM_O} fillRule="evenodd"/>
            {/* the bolt coin, outlined: COIN_D lives in a 36 x 36 box at (42, 13); the o sits at (43, 19), 50 wide */}
            <g transform={`translate(43 19) scale(${CS}) translate(-42 -13)`}>
              <path d={COIN_D} fillRule="evenodd" stroke={`url(#${k === "m" ? "c" : "sc"}${id})`} strokeWidth={(k === "sm" ? 1.1 : 0.9) / s / CS}/>
            </g>
          </g>))}
        <text x={CX} y={LOGO_TOP + LOGO_H + 30} textAnchor="middle" className="so-tagline">
          <tspan className="so-heart">♥</tspan>
          <tspan dx="6">Where creators get paid</tspan>
        </text>
      </svg>
    </div>);
}
