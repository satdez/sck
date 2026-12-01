import type { ReactNode } from "react";

/*
 * Soft, chunky product art for the store cards, in the same language as the coin-and-star band (pals.tsx): every
 * shape is filled and stroked in its own colour with round joins (soft corners), drawn twice, a deeper shade a few
 * units lower for thickness, and given one white glint. Each tile is one hue: a pale tint behind, the object in the
 * mid tone, its edge in the deep tone.
 */

const soft = (color: string, w = 8) => ({ fill: color, stroke: color, strokeWidth: w, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });
const shine = (cx: number, cy: number, rx: number, ry: number, rot = -30) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${rot} ${cx} ${cy})`} fill="#fff" opacity={0.4} />
);
/** the same shape twice: the deep tone `depth` units lower (its side), the face on top */
const solid = (d: string, face: string, edge: string, w = 9, depth = 6) => (
  <>
    <path d={d} {...soft(edge, w)} transform={`translate(0 ${depth})`} />
    <path d={d} {...soft(face, w)} />
  </>
);

// every piece of art sits in the same square box, centred in its tile (a square viewBox in a box this shape
// centres itself), and each drawing is centred on (50, 50) inside it
const BOX = "absolute top-1/2 left-1/2 h-[64%] w-[64%] -translate-x-1/2 -translate-y-1/2 overflow-visible";

const BOLT = "M57 12L28 55H47L40 88 73 42H54Z";
/** a paid question: the Solo bolt, puffed up */
export const SoftBolt = () => (
  <svg viewBox="0 0 100 100" className={BOX}>
    {solid(BOLT, "#96ff43", "#4f9a1c", 10, 7)}
    {shine(47, 28, 7, 3.2, -55)}
  </svg>
);

/** a call: the classic handset silhouette (Material "call" shape, Apache 2.0), puffed up and given depth */
const HANDSET =
  "M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z";
export const SoftPhone = () => (
  <svg viewBox="0 0 100 100" className={BOX}>
    {/* drawn in 24-unit icon space, scaled up; the deep tone sits a little lower for thickness */}
    <g transform="translate(6 4) scale(3.6)">
      <path d={HANDSET} {...soft("#3f78d8", 1.8)} transform="translate(0 1.4)" />
      <path d={HANDSET} {...soft("#5e9bff", 1.8)} />
    </g>
    {shine(27, 24, 6, 3, -50)}
    {shine(76, 76, 5, 2.4, -40)}
  </svg>
);

/** a thank-you: a chai cup on its saucer, steam curling up */
export const SoftChai = () => (
  <svg viewBox="0 0 100 100" className={BOX}>
    {/* steam */}
    <g className="soft-steam" fill="none" stroke="#f3b27c" strokeWidth="5" strokeLinecap="round">
      <path d="M40 30c-6-6 6-10 0-18" />
      <path d="M54 32c-6-6 6-10 0-18" style={{ animationDelay: "-1.2s" }} />
    </g>
    {/* saucer */}
    <ellipse cx="48" cy="84" rx="34" ry="7" fill="#d9621c" />
    <ellipse cx="48" cy="81" rx="34" ry="7" fill="#ff8a3d" />
    {/* handle, then the cup */}
    <circle cx="74" cy="56" r="10" fill="none" stroke="#e06d22" strokeWidth="7" />
    {solid("M24 44H72V58C72 72 62 79 48 79 34 79 24 72 24 58Z", "#ff9a4d", "#e06d22", 6, 0)}
    <ellipse cx="48" cy="44" rx="25" ry="6" fill="#e06d22" />
    <ellipse cx="48" cy="45" rx="21" ry="4.2" fill="#7a3e17" />
    {shine(33, 56, 4, 9, 0)}
  </svg>
);

export const TILE: Record<"bolt" | "phone" | "chai", { bg: string; art: ReactNode }> = {
  bolt: { bg: "#ebfadb", art: <SoftBolt /> },
  phone: { bg: "#e4eefe", art: <SoftPhone /> },
  chai: { bg: "#fdeedf", art: <SoftChai /> },
};
