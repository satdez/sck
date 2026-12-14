import { useId } from "react";
const W = 390;
const H = 420;
/** One wave across the full width: a sum of two sines, so the lines weave like a banknote's engraving. */
function wave(y0, amp, phase) {
    const pts = [];
    for (let x = -10; x <= W + 10; x += 6) {
        const t = x / W;
        const y = y0 + amp * Math.sin(t * Math.PI * 3 + phase) + amp * 0.45 * Math.sin(t * Math.PI * 7 - phase * 1.7);
        pts.push(`${x} ${y.toFixed(1)}`);
    }
    return `M ${pts.join(" L ")}`;
}
// two families of waves in opposite phase: where they cross, the lines interlace into the rope pattern
const LINES = Array.from({ length: 18 }, (_, i) => i).flatMap((i) => [
    wave(40 + i * 20, 14, i * 0.32),
    wave(40 + i * 20, 14, i * 0.32 + Math.PI),
]);
/** Banknote guilloche: very thin, very faint wavy lines that sit on a money stage's background. */
export function Guilloche({ className }) {
    const id = useId().replace(/:/g, "");
    return (<svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin slice" className={className} aria-hidden>
      <defs>
        {/* strongest across the middle of the stage, gone at the edges and the foot */}
        <radialGradient id={`gm${id}`} cx="62%" cy="38%" r="70%">
          <stop offset="0" stopColor="#fff"/>
          <stop offset=".55" stopColor="#fff" stopOpacity=".55"/>
          <stop offset="1" stopColor="#fff" stopOpacity="0"/>
        </radialGradient>
        <mask id={`gk${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <rect width={W} height={H} fill={`url(#gm${id})`}/>
        </mask>
      </defs>
      <g mask={`url(#gk${id})`} fill="none" stroke="#fff" strokeWidth=".5" strokeOpacity=".09">
        {LINES.map((d, i) => (<path key={i} d={d}/>))}
      </g>
    </svg>);
}
