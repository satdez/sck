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

const BOLT = "M57 12L28 55H47L40 88 73 42H54Z";
/** a paid question: the Solo bolt, puffed up */
export const SoftBolt = () => (
  <svg viewBox="0 0 100 100" className="h-[62%] w-auto overflow-visible">
    {solid(BOLT, "#96ff43", "#4f9a1c", 10, 7)}
    {shine(47, 28, 7, 3.2, -55)}
  </svg>
);

/** a call: a chunky handset */
export const SoftPhone = () => (
  <svg viewBox="0 0 100 100" className="h-[60%] w-auto overflow-visible">
    {[
      ["#3f78d8", 6],
      ["#5e9bff", 0],
    ].map(([c, dy]) => (
      <g key={c} transform={`translate(0 ${dy})`} fill={c as string} stroke={c as string} strokeLinecap="round" strokeLinejoin="round">
        <path d="M27 28C20 40 25 58 42 74 58 88 70 84 76 77" fill="none" strokeWidth="17" />
        {/* the ear and mouth pads: wider than the grip, so it reads as a handset */}
        <rect x="8" y="13" width="36" height="25" rx="12" transform="rotate(-48 26 25.5)" strokeWidth="2" />
        <rect x="60" y="66" width="36" height="25" rx="12" transform="rotate(-48 78 78.5)" strokeWidth="2" />
      </g>
    ))}
    {shine(26, 22, 6, 3, -40)}
  </svg>
);

/** a thank-you: a chai cup on its saucer, steam curling up */
export const SoftChai = () => (
  <svg viewBox="0 0 100 100" className="h-[66%] w-auto overflow-visible">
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
