import type { CSSProperties, ReactNode } from "react";

/**
 * Contours: a rounded shape filled with nested, glowing rings, like light stepping down through layers.
 * Built from five stacked inset box-shadows, so the rings follow the corner radius exactly (concentric by
 * construction) and cost nothing to render. The ring width is a registered custom property (@property --ring),
 * which lets it animate: on hover the rings breathe outward. Styles: `.contour` in globals.css.
 */

export type ContourHue = "rose" | "ember" | "ocean" | "moss" | "dusk" | "lagoon";

/** outer ring → centre. `ink` is the colour of an icon sitting on top. */
export const CONTOURS: Record<ContourHue, { c: [string, string, string, string, string, string]; ink: string }> = {
  rose: { c: ["#ffe4f1", "#ffc0de", "#ff8fbd", "#ff5f8f", "#ff4a5e", "#ff7a3d"], ink: "#fff" },
  ember: { c: ["#c4170f", "#ff3b1f", "#ff7a2a", "#ffb054", "#ffd98f", "#fff4dc"], ink: "#7a1a05" },
  ocean: { c: ["#0b23a0", "#1260ff", "#2fa3ff", "#6fd6ff", "#b9f0ff", "#effcff"], ink: "#0b2a8f" },
  moss: { c: ["#e2ffe6", "#9dff9f", "#3ee05c", "#14a83a", "#0a6a22", "#03270c"], ink: "#fff" },
  dusk: { c: ["#4a1fe0", "#9b3dff", "#e04fe8", "#ff7aa8", "#ffb3a1", "#ffe8de"], ink: "#4a1a8f" },
  lagoon: { c: ["#003a46", "#00869a", "#17c9cf", "#7ff0e4", "#c9fff5", "#f2fffc"], ink: "#00515f" },
};

export function contourStyle(hue: ContourHue): CSSProperties {
  const { c, ink } = CONTOURS[hue];
  return {
    ["--c0" as string]: c[0],
    ["--c1" as string]: c[1],
    ["--c2" as string]: c[2],
    ["--c3" as string]: c[3],
    ["--c4" as string]: c[4],
    ["--c5" as string]: c[5],
    ["--ci" as string]: ink,
  };
}

export function Contour({ hue, className = "", style, children }: { hue: ContourHue; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <span className={`contour ${className}`} style={{ ...contourStyle(hue), ...style }}>
      {children}
    </span>
  );
}
