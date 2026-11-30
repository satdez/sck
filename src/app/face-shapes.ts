// Shapes for the landing page's floating creator faces, as SVG masks (100×100 box) so they scale to any size.

/** A closed wavy outline: radius = base + amp·cos(n·θ), smoothed through 240 points. */
function wave(n: number, amp: number, base = 50 - amp * 50) {
  const pts: string[] = [];
  for (let i = 0; i < 240; i++) {
    const t = (i / 240) * Math.PI * 2;
    const r = base + amp * 50 * Math.cos(n * t);
    pts.push(`${(50 + r * Math.cos(t)).toFixed(2)} ${(50 + r * Math.sin(t)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}

const PATHS = {
  circle: "M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0Z",
  clover: wave(4, 0.13),
  flower: wave(8, 0.07),
  cookie: wave(12, 0.035),
  arch: "M0 50A50 50 0 0 1 100 50V84Q100 100 84 100H16Q0 100 0 84Z",
  pill: "M30 0H70A30 30 0 0 1 100 30V70A30 30 0 0 1 70 100H30A30 30 0 0 1 0 70V30A30 30 0 0 1 30 0Z",
} as const;

export type FaceShape = keyof typeof PATHS;

/** CSS `mask-image` value for a shape. */
export function faceMask(shape: FaceShape) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${PATHS[shape]}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
