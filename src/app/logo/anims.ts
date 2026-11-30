/**
 * Motion studies for the /logo page. Each one reuses a logo drawing and only
 * changes the choreography, set by data-anim on the stage.
 *
 * The solo studies draw their own wordmark (soloSvg) so the bolt can move on its
 * own: the o is a full lime disc, and the bolt sits on top in the stage colour,
 * so it still reads as a cut-out.
 */

export type LogoTab = "solo" | "solo-ck" | "ck";

export type Anim = {
  id: string;
  name: string;
  note: string;
  tab: LogoTab;
  /** Manifest slug whose SVG to use (and to download). */
  base: string;
  /** Own drawing instead of the base SVG (the solo studies). */
  svg?: string;
  /** Keeps playing until replayed. */
  loop?: boolean;
};

const S =
  "M21.2275 18.9961C25.2336 18.9961 28.8843 19.88 32.1797 21.6475C35.4752 23.352 38.1248 25.8461 40.1279 29.1289L27.7217 35.6631C26.1709 32.8853 24.0061 31.4961 21.2275 31.4961C18.5137 31.4961 17.1563 32.3799 17.1562 34.1475C17.1562 35.0944 17.9646 35.8833 19.5801 36.5146C21.26 37.0828 23.2628 37.6832 25.5889 38.3145C27.915 38.8826 30.2413 39.64 32.5674 40.5869C34.8936 41.5339 36.865 43.1127 38.4805 45.3223C40.1604 47.4687 41 50.1831 41 53.4658C41 58.5794 39.0616 62.4618 35.1846 65.1133C31.3075 67.7016 26.5261 68.9961 20.8398 68.9961C10.6303 68.9961 3.68323 65.2401 0 57.7275L12.6006 50.7197C13.8929 54.4445 16.6397 56.3066 20.8398 56.3066C24.3291 56.3066 26.0742 55.3281 26.0742 53.3711C26.0742 52.4241 25.2337 51.6352 23.5537 51.0039C21.9383 50.3726 19.9677 49.7723 17.6416 49.2041C15.3154 48.5728 12.9883 47.7839 10.6621 46.8369C8.33615 45.8269 6.33324 44.2803 4.65332 42.1973C3.03788 40.1139 2.22949 37.5567 2.22949 34.5264C2.2295 29.6023 4.03893 25.783 7.65723 23.0684C11.3404 20.3537 15.8643 18.9961 21.2275 18.9961Z";
const DISC =
  "M68.502 18.9961C82.5847 18.9967 93.9999 30.1904 94 43.9971C93.9994 57.8034 82.5844 68.9954 68.502 68.9961C54.4189 68.9961 43.0015 57.8038 43.001 43.9971C43.0011 30.1899 54.4187 18.9961 68.502 18.9961Z";
const BOLT =
  "M77.3945 29.6035C77.8693 28.8081 76.8929 28.0363 76.2129 28.5684L57.7422 43.0312C57.1482 43.4662 57.3765 44.2809 57.9951 44.4434L66.1475 46.585L59.6094 58.3789C59.132 59.175 60.1106 59.9473 60.791 59.4131L79.3037 44.918C79.8095 44.5202 79.6471 43.7137 79.0088 43.5439L70.8662 41.3877L77.3945 29.6035Z";
const L = "M110 69H96.001V0H110V69Z";
const O2 =
  "M137.001 18.9961C143.982 18.9962 149.894 21.4271 154.736 26.2881C159.579 31.086 162 36.9886 162 43.9961C162 51.0036 159.579 56.9061 154.736 61.7041C149.894 66.5651 143.982 68.996 137.001 68.9961C130.02 68.9961 124.107 66.5968 119.265 61.7988C114.422 56.9377 112.001 51.0036 112.001 43.9961C112.001 36.9886 114.422 31.086 119.265 26.2881C124.107 21.427 130.02 18.9961 137.001 18.9961ZM137.001 32.8223C133.919 32.8223 131.34 33.8639 129.265 35.9473C127.189 38.0306 126.151 40.7134 126.151 43.9961C126.151 47.2788 127.189 49.9616 129.265 52.0449C131.34 54.1283 133.919 55.1699 137.001 55.1699C140.083 55.1698 142.661 54.1281 144.736 52.0449C146.812 49.9616 147.85 47.2788 147.85 43.9961C147.85 40.7134 146.812 38.0306 144.736 35.9473C142.661 33.864 140.083 32.8224 137.001 32.8223Z";

type Part = "s" | "o1" | "l" | "o2";
const PARTS: Record<Part, string> = {
  s: `<path class="L ls" style="--i:0" pathLength="1" d="${S}"/>`,
  o1: `<g class="L lo1" style="--i:1"><path class="disc" pathLength="1" d="${DISC}"/><path class="cut" pathLength="1" d="${BOLT}"/></g>`,
  l: `<path class="L ll" style="--i:2" pathLength="1" d="${L}"/>`,
  o2: `<path class="L lo2" style="--i:3" pathLength="1" fill-rule="evenodd" clip-rule="evenodd" d="${O2}"/>`,
};

/** The solo wordmark split into parts. Order is paint order (last is on top); --i stays s, o, l, o. */
function soloSvg(order: Part[] = ["s", "o1", "l", "o2"]) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 162 69" fill="none" role="img" aria-label="Solo"><g fill="#96FF43">${order
    .map((p) => PARTS[p])
    .join("")}</g></svg>`;
}

const solo = (id: string, name: string, note: string, extra: Partial<Anim> = {}): Anim => ({
  id,
  name,
  note,
  tab: "solo",
  base: "20-solo-lime",
  svg: soloSvg(),
  ...extra,
});

export const ANIMS: Anim[] = [
  // ── solo ──
  solo("drop", "Drop", "Each letter falls in, squashes on the baseline and hops once before it settles."),
  solo("strike", "Strike", "The letters rise, the o lands as a solid disc, then the bolt punches through it with a flash of lime."),
  solo("flip", "Toss", "The bolt o is thrown up and flips twice like a coin, lands with a squash, then the other letters rise beside it."),
  solo("roll", "Roll", "Both o's roll in from opposite sides, spinning; the s and the l sprout up from the baseline once they stop."),
  solo("grow", "Pole", "The l shoots up from the baseline, then the other letters slide out from behind it.", {
    svg: soloSvg(["s", "o1", "o2", "l"]),
  }),
  solo("lead", "Lead", "The bolt o appears big in the middle, shrinks into its place, and the letters slide out from behind it.", {
    svg: soloSvg(["s", "l", "o2", "o1"]),
  }),
  solo("wipe", "Wipe", "A soft left-to-right reveal while each letter drifts into place."),
  solo("slot", "Slot", "Letters rise up through the baseline, one by one, like a slot machine stopping."),
  solo("focus", "Focus", "The whole word comes in from a blur and settles down from slightly too big."),
  solo("jelly", "Jelly", "Letters pop up from nothing, overshoot wide and tall, and wobble to rest."),
  solo("spin", "Spin", "The word fades up while the bolt spins several turns inside the o and clicks into place."),
  solo("stamp", "Stamp", "Each letter slams down from above the page; the word gives a small shake on the last hit."),
  solo("draw", "Draw", "The outlines are drawn letter by letter, then filled with lime."),
  solo("scatter", "Assemble", "Letters fly in from every side, turning, and lock together."),
  solo("neon", "Neon loop", "Idle state: a slow lime glow, and every few seconds the bolt and the l flicker like a neon sign.", { loop: true }),
  solo("wave", "Wave loop", "Idle state: the letters hop in a wave from left to right, then rest.", { loop: true }),
  solo("tossloop", "Toss loop", "Idle state: the bolt o flips like a coin every few seconds, the way the app bar does.", { loop: true }),

  // ── solo + Creator Kit ──
  {
    id: "sck-wipe",
    name: "Box wipe",
    note: "solo rises, the white box wipes open left to right, CREATOR KIT rises letter by letter, then the bolt zaps in with a glow.",
    tab: "solo-ck",
    base: "01-current-lockup",
  },
  {
    id: "sck-type",
    name: "Stamp + type",
    note: "solo slams down letter by letter, Creator Kit. types out after it, and the bolt spins in at the end.",
    tab: "solo-ck",
    base: "02-single-line",
  },
  {
    id: "sck-drop",
    name: "Drop",
    note: "solo pops in, then the CREATOR slab drops from above with a bounce and the KIT block lands on it; the coin is tossed between them.",
    tab: "solo-ck",
    base: "11-imported-solo-c-k-01",
  },
  {
    id: "sck-zoom",
    name: "Zoom",
    note: "The blocks rush in from close to the camera out of a blur, and solo rises once they land.",
    tab: "solo-ck",
    base: "11-imported-solo-c-k-01",
  },

  // ── Creator Kit ──
  {
    id: "ck-stack",
    name: "Stack",
    note: "CREATOR drops from above and bounces, then KIT lands on top with a squash.",
    tab: "ck",
    base: "12-imported-group-12",
  },
  {
    id: "ck-letters",
    name: "Letters",
    note: "The empty blocks fade in, then each letter pops up on its face, CREATOR first, then KIT.",
    tab: "ck",
    base: "12-imported-group-12",
  },
  {
    id: "ck-swing",
    name: "Swing",
    note: "Both blocks swing in on a hinge, CREATOR from its lime end, KIT from its corner, and spring to rest.",
    tab: "ck",
    base: "12-imported-group-12",
  },
  {
    id: "ck-cross",
    name: "Cross",
    note: "The reverse of the shortlist move: CREATOR slides in from the upper left, KIT from the lower right.",
    tab: "ck",
    base: "12-imported-group-12",
  },
  {
    id: "ck-zoom",
    name: "Zoom",
    note: "Both blocks rush in from close to the camera out of a blur, one after the other.",
    tab: "ck",
    base: "12-imported-group-12",
  },
  {
    id: "ck-slam",
    name: "Slam",
    note: "Each block slams down from above the page and the lockup shakes on impact.",
    tab: "ck",
    base: "12-imported-group-12",
  },
];

const P = (a: string) => `.logo-stage.play[data-anim="${a}"]`;
const SPRING =
  "linear(0, 0.009, 0.034, 0.071, 0.117, 0.171, 0.229, 0.29, 0.353, 0.415, 0.477, 0.536, 0.593, 0.646, 0.696, 0.742, 0.785, 0.823, 0.858, 0.889, 0.916, 0.939, 0.96, 0.977, 0.992, 1.004, 1.014, 1.022, 1.028, 1.032, 1.035, 1.037, 1.038, 1.038, 1.038, 1.037, 1.035, 1.033, 1.031, 1.029, 1)";
const SPRING_BIG =
  "linear(0, 0.013, 0.048, 0.101, 0.167, 0.242, 0.322, 0.405, 0.488, 0.568, 0.645, 0.717, 0.783, 0.842, 0.895, 0.941, 0.98, 1.012, 1.038, 1.059, 1.074, 1.085, 1.091, 1.094, 1.095, 1.092, 1.088, 1.083, 1.076, 1.069, 1.061, 1.053, 1.045, 1.038, 1.031, 1.024, 1.018, 1.013, 1.008, 1.004, 1)";
const GLOW = (a: number, r = 16) => `drop-shadow(0 0 ${r}px rgb(150 255 67 / ${a}))`;

// Toss keyframes keep the same transform list everywhere, so scaleX passes through 0 (a flip) instead of rotating.
const T = (y: number, sx: number, sy = 1) => `transform: translateY(${y}px) scale(${sx}, ${sy});`;

export const ANIM_CSS = `
.logo-stage { --stage-bg: #0b0b0b; --spring: ${SPRING}; --spring-big: ${SPRING_BIG}; }
.logo-stage .L, .logo-stage .disc, .logo-stage .cut, .logo-stage .lt { transform-box: fill-box; transform-origin: 50% 50%; }
.logo-stage .cut { fill: var(--stage-bg); }

/* shared */
@keyframes s-rise { from { opacity: 0; transform: translateY(16px) scale(0.96); } to { opacity: 1; transform: none; } }
@keyframes s-pop { from { opacity: 0; transform: scale(0.2); } to { opacity: 1; transform: none; } }
@keyframes s-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes s-out { from { opacity: 0; transform: translateX(var(--dx)) scale(0.5); } 30% { opacity: 1; } to { opacity: 1; transform: none; } }
@keyframes s-glow-once { 0% { filter: ${GLOW(0, 0)}; } 25% { filter: ${GLOW(0.75)}; } 100% { filter: ${GLOW(0, 0)}; } }
@keyframes s-shake { 0%, 100% { transform: none; } 20% { transform: translate(-3px, 2px) rotate(-0.6deg); } 40% { transform: translate(3px, -2px) rotate(0.5deg); } 60% { transform: translate(-2px, 1px); } 80% { transform: translate(1px, -1px); } }
@keyframes s-stamp { from { opacity: 0; transform: scale(2.6) rotate(-8deg); } 60% { opacity: 1; } to { opacity: 1; transform: none; } }
@keyframes s-bolt { from { transform: scale(0) rotate(-35deg); } to { transform: none; } }

/* drop */
${P("drop")} .L { transform-origin: 50% 100%; animation: s-drop 0.9s calc(var(--i) * 90ms) both; }
@keyframes s-drop {
  0% { opacity: 0; transform: translateY(-90px); animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45); }
  12% { opacity: 1; }
  50% { transform: translateY(0) scale(1.12, 0.8); animation-timing-function: cubic-bezier(0, 0.55, 0.45, 1); }
  68% { transform: translateY(-14px) scale(0.96, 1.05); animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45); }
  84% { transform: translateY(0) scale(1.04, 0.96); }
  100% { opacity: 1; transform: none; }
}

/* strike */
${P("strike")} :is(.ls, .ll, .lo2) { animation: s-rise 0.6s var(--spring) calc(var(--i) * 60ms) both; }
${P("strike")} .disc { animation: s-pop 0.5s var(--spring) 60ms both; }
${P("strike")} .cut { animation: s-bolt 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 420ms both; }
${P("strike")} > svg { animation: s-glow-once 0.9s ease-out 520ms both; }

/* flip: one toss */
${P("flip")} .lo1 { animation: s-toss 1.2s linear 100ms both; }
${P("flip")} :is(.ls, .ll, .lo2) { animation: s-rise 0.6s var(--spring) calc(700ms + var(--i) * 60ms) both; }
@keyframes s-toss {
  0% { opacity: 0; ${T(0, 0.4, 0.4)} }
  10% { opacity: 1; ${T(2, 1.05, 0.9)} }
  20% { ${T(-22, -1)} } 30% { ${T(-36, 1)} } 40% { ${T(-42, -1)} } 50% { ${T(-36, 1)} } 60% { ${T(-22, -1)} }
  70% { ${T(0, 1)} } 76% { ${T(0, 1.1, 0.85)} } 86% { ${T(-6, 1)} } 100% { opacity: 1; ${T(0, 1)} }
}

/* roll */
${P("roll")} .lo1 { animation: s-roll 1s cubic-bezier(0.2, 0.8, 0.25, 1) both; --dx: -140px; --r: -400deg; }
${P("roll")} .lo2 { animation: s-roll 1s cubic-bezier(0.2, 0.8, 0.25, 1) 120ms both; --dx: 120px; --r: 400deg; }
${P("roll")} :is(.ls, .ll) { transform-origin: 50% 100%; animation: s-sprout 0.55s var(--spring) calc(640ms + var(--i) * 60ms) both; }
@keyframes s-roll { from { opacity: 0; transform: translateX(var(--dx)) rotate(var(--r)); } 20% { opacity: 1; } to { opacity: 1; transform: none; } }
@keyframes s-sprout { from { opacity: 0; transform: scale(0.2, 0); } to { opacity: 1; transform: none; } }

/* grow: the l first, the rest from behind it */
${P("grow")} .ll { transform-origin: 50% 100%; animation: s-pole 0.6s var(--spring) both; }
${P("grow")} .lo1 { --dx: 34px; animation: s-out 0.7s var(--spring) 380ms both; }
${P("grow")} .lo2 { --dx: -34px; animation: s-out 0.7s var(--spring) 380ms both; }
${P("grow")} .ls { --dx: 62px; animation: s-out 0.7s var(--spring) 500ms both; }
@keyframes s-pole { from { transform: scaleY(0); } to { transform: none; } }

/* lead: the bolt o first, the rest from behind it */
${P("lead")} .lo1 { animation: s-lead 1.1s both; }
${P("lead")} .ls { --dx: 48px; animation: s-out 0.7s var(--spring) 620ms both; }
${P("lead")} .ll { --dx: -35px; animation: s-out 0.7s var(--spring) 620ms both; }
${P("lead")} .lo2 { --dx: -68px; animation: s-out 0.7s var(--spring) 680ms both; }
@keyframes s-lead {
  0% { opacity: 0; transform: translateX(12px) scale(0) rotate(-90deg); }
  25% { opacity: 1; transform: translateX(12px) scale(1.7) rotate(0deg); }
  45% { transform: translateX(12px) scale(1.6) rotate(0deg); }
  75% { transform: translateX(0) scale(0.94) rotate(0deg); }
  100% { opacity: 1; transform: none; }
}

/* wipe */
${P("wipe")} > svg { animation: s-wipe 0.9s cubic-bezier(0.65, 0, 0.35, 1) both; }
${P("wipe")} .L { animation: s-nudge 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) calc(var(--i) * 80ms) both; }
@keyframes s-wipe { from { clip-path: inset(-20% 100% -20% -5%); } to { clip-path: inset(-20% -5% -20% -5%); } }
@keyframes s-nudge { from { transform: translateX(-18px); } to { transform: none; } }

/* slot */
${P("slot")} > svg { overflow: hidden; }
${P("slot")} .L { animation: s-slot 0.7s var(--spring) calc(var(--i) * 80ms) both; }
@keyframes s-slot { from { transform: translateY(78px); } to { transform: none; } }

/* focus */
${P("focus")} > svg { animation: s-focus 1s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes s-focus { from { opacity: 0; filter: blur(14px); transform: scale(1.18); } to { opacity: 1; filter: blur(0); transform: none; } }

/* jelly */
${P("jelly")} .L { transform-origin: 50% 100%; animation: s-jelly 0.8s calc(var(--i) * 80ms) both; }
@keyframes s-jelly {
  0% { opacity: 0; transform: scale(0); } 35% { opacity: 1; transform: scale(1.22, 0.72); } 55% { transform: scale(0.86, 1.16); }
  72% { transform: scale(1.06, 0.94); } 88% { transform: scale(0.98, 1.02); } 100% { opacity: 1; transform: none; }
}

/* spin */
${P("spin")} :is(.ls, .ll, .lo2, .disc) { animation: s-rise 0.5s var(--spring) calc(var(--i) * 50ms) both; }
${P("spin")} .cut { animation: s-spin 1.2s cubic-bezier(0.15, 0.85, 0.25, 1.12) 250ms both; }
@keyframes s-spin { from { transform: rotate(-900deg) scale(0.2); } to { transform: none; } }

/* stamp */
${P("stamp")} .L { animation: s-stamp 0.32s cubic-bezier(0.5, 0, 0.75, 0) calc(var(--i) * 130ms) both; }
${P("stamp")} > svg { animation: s-shake 0.35s linear 700ms both; }

/* draw */
${P("draw")} path { stroke: #96FF43; stroke-width: 1.2; stroke-dasharray: 1 1; animation: s-draw 1.6s ease-in-out calc(var(--i) * 140ms) both; }
@keyframes s-draw {
  0% { stroke-dashoffset: 1; fill-opacity: 0; stroke-opacity: 1; }
  65% { stroke-dashoffset: 0; fill-opacity: 0; stroke-opacity: 1; }
  100% { stroke-dashoffset: 0; fill-opacity: 1; stroke-opacity: 0; }
}

/* scatter */
${P("scatter")} .L { animation: s-scatter 1s cubic-bezier(0.2, 0.9, 0.3, 1.1) calc(var(--i) * 40ms) both; }
${P("scatter")} .ls { --dx: -70px; --dy: -55px; --r: -70deg; }
${P("scatter")} .lo1 { --dx: -20px; --dy: 70px; --r: 120deg; }
${P("scatter")} .ll { --dx: 30px; --dy: -80px; --r: 45deg; }
${P("scatter")} .lo2 { --dx: 80px; --dy: 40px; --r: -90deg; }
@keyframes s-scatter { from { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(var(--r)) scale(0.5); } 40% { opacity: 1; } to { opacity: 1; transform: none; } }

/* neon (loop) */
${P("neon")} > svg { animation: s-glow 3.2s ease-in-out infinite; }
${P("neon")} .cut { animation: s-flicker 3.2s steps(1) infinite; }
${P("neon")} .ll { animation: s-flicker-l 3.2s steps(1) 0.9s infinite; }
@keyframes s-glow { 0%, 100% { filter: ${GLOW(0.25, 2)}; } 50% { filter: ${GLOW(0.7)}; } }
@keyframes s-flicker { 0%, 58%, 62%, 66%, 100% { opacity: 1; } 60%, 64% { opacity: 0; } }
@keyframes s-flicker-l { 0%, 40%, 43%, 100% { opacity: 1; } 41%, 44% { opacity: 0.3; } }

/* wave (loop) */
${P("wave")} .L { transform-origin: 50% 100%; animation: s-wave 2.2s cubic-bezier(0.45, 0, 0.55, 1) calc(var(--i) * 120ms) infinite; }
@keyframes s-wave { 0%, 60%, 100% { transform: none; } 20% { transform: translateY(-9px); } 40% { transform: translateY(1.5px) scale(1.03, 0.97); } }

/* toss (loop) */
${P("tossloop")} .lo1 { animation: s-toss-loop 3.6s linear infinite; }
@keyframes s-toss-loop {
  0% { ${T(0, 1)} } 3% { ${T(2, 1.04, 0.9)} }
  7% { ${T(-20, -1)} } 11% { ${T(-30, 1)} } 15% { ${T(-20, -1)} } 19% { ${T(0, 1)} }
  22% { ${T(0, 1.08, 0.88)} } 26% { ${T(-5, 1)} } 30%, 100% { ${T(0, 1)} }
}

/* ── solo + Creator Kit ── */
${P("sck-wipe")} .solo { animation: s-rise 0.6s var(--spring) calc(var(--i) * 60ms) both; }
${P("sck-wipe")} .box { animation: ck-wipe 0.6s cubic-bezier(0.65, 0, 0.35, 1) 300ms both; }
${P("sck-wipe")} .ch { animation: s-rise 0.45s var(--spring) calc(620ms + var(--i) * 30ms) both; }
${P("sck-wipe")} .bolt { animation: ck-zap 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) 1000ms both; }
${P("sck-wipe")} > svg { animation: s-glow-once 0.9s ease-out 1250ms both; }
@keyframes ck-wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes ck-zap { from { opacity: 0; transform: translate(40px, -40px) scale(0.6); } 60% { opacity: 1; transform: translate(-3px, 3px) scale(1.08); } to { opacity: 1; transform: none; } }

${P("sck-type")} .solo { animation: s-stamp 0.32s cubic-bezier(0.5, 0, 0.75, 0) calc(var(--i) * 110ms) both; }
${P("sck-type")} > svg { animation: s-shake 0.3s linear 560ms both; }
${P("sck-type")} .ch { animation: s-fade 1ms steps(1) calc(780ms + var(--i) * 60ms) both; }
${P("sck-type")} .bolt { animation: s-spin 0.9s cubic-bezier(0.15, 0.85, 0.25, 1.12) 1450ms both; }

${P("sck-drop")} .b1 { animation: ck-drop 0.9s 300ms both; }
${P("sck-drop")} .b2 { animation: ck-drop 0.9s 650ms both; }
@keyframes ck-drop {
  0% { opacity: 0; translate: 0 -170px; animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45); }
  15% { opacity: 1; }
  55% { translate: 0 0; scale: 1.02 0.96; animation-timing-function: cubic-bezier(0, 0.55, 0.45, 1); }
  72% { translate: 0 -14px; scale: 1; animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45); }
  88%, 100% { opacity: 1; translate: 0 0; scale: 1; }
}

${P("sck-zoom")} .blk { animation: ck-zoom 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
${P("sck-zoom")} .b2 { animation-delay: 220ms; }
${P("sck-zoom")} .solo { animation: s-rise 0.6s var(--spring) calc(700ms + var(--i) * 70ms) both; }
@keyframes ck-zoom { from { opacity: 0; scale: 2.2; filter: blur(10px); } to { opacity: 1; scale: 1; filter: blur(0); } }

/* ── Creator Kit ── */
${P("ck-stack")} .b1 { animation: ck-drop 0.9s 200ms both; }
${P("ck-stack")} .b2 { animation: ck-drop 0.9s 560ms both; }

${P("ck-letters")} .blk { animation: s-fade 0.5s ease both; }
${P("ck-letters")} .b1 .lt { animation: ck-lt 0.5s var(--spring) calc(350ms + var(--j) * 55ms) both; }
${P("ck-letters")} .b2 .lt { animation: ck-lt 0.5s var(--spring) calc(800ms + var(--j) * 55ms) both; }
@keyframes ck-lt { from { opacity: 0; transform: translateY(14px) scale(0.6); } to { opacity: 1; transform: none; } }

${P("ck-swing")} .b1 { transform-origin: 96% 30%; animation: ck-swing 1s var(--spring-big) 200ms both; --rot: -16deg; }
${P("ck-swing")} .b2 { transform-origin: 62% 90%; animation: ck-swing 0.9s var(--spring-big) 600ms both; --rot: 14deg; }
@keyframes ck-swing { from { opacity: 0; rotate: var(--rot); scale: 0.85; } 30% { opacity: 1; } to { opacity: 1; rotate: 0deg; scale: 1; } }

${P("ck-cross")} .b1 { animation: ck-from 1s var(--spring-big) 250ms both; --from: -150px -100px; }
${P("ck-cross")} .b2 { animation: ck-from 0.9s var(--spring-big) 700ms both; --from: 130px 100px; }
@keyframes ck-from { from { opacity: 0; translate: var(--from); } 35% { opacity: 1; } to { opacity: 1; translate: 0 0; } }

${P("ck-zoom")} .blk { animation: ck-zoom 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
${P("ck-zoom")} .b2 { animation-delay: 260ms; }

${P("ck-slam")} .b1 { animation: ck-slam 0.34s cubic-bezier(0.5, 0, 0.75, 0) 150ms both; }
${P("ck-slam")} .b2 { animation: ck-slam 0.34s cubic-bezier(0.5, 0, 0.75, 0) 520ms both; }
${P("ck-slam")} > svg { animation: s-shake 0.35s linear 860ms both; }
@keyframes ck-slam { from { opacity: 0; scale: 1.7; } 60% { opacity: 1; } to { opacity: 1; scale: 1; } }
`;
