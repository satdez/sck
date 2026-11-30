/**
 * One hue → one colour scale, in OKLCH, so every colour a palette touches (accent, hover, lip, soft fill,
 * line, text, tinted neutrals, brand mark) comes from the same family instead of hand-picked hexes.
 * Steps follow Radix's roles: 3 soft fill, 6 line, 9 solid, 10 hover, 11 text on the page.
 */

type Lab = [number, number, number];

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function rgbToOklab([r, g, b]: Lab): Lab {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

function oklabToLinear([L, a, b]: Lab): Lab {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

/** oklch → #rrggbb, pulling chroma in until the colour fits sRGB (keeps hue and lightness) */
export function oklchHex(l: number, c: number, h: number): string {
  const rad = (h * Math.PI) / 180;
  let cc = c;
  let rgb = oklabToLinear([l, cc * Math.cos(rad), cc * Math.sin(rad)]);
  while (cc > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) {
    cc = Math.max(0, cc - 0.005);
    rgb = oklabToLinear([l, cc * Math.cos(rad), cc * Math.sin(rad)]);
  }
  return `#${rgb.map((v) => Math.round(Math.min(1, Math.max(0, toGamma(Math.min(1, Math.max(0, v))))) * 255).toString(16).padStart(2, "0")).join("")}`;
}

/** lightness of a #hex or oklch(…) colour, 0–1 */
export function lightnessOf(color: string): number {
  const m = color.match(/oklch\(\s*([\d.]+)/i);
  if (m) return Number(m[1]);
  const hex = color.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(hex)) return 0.5;
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Lab;
  return rgbToOklab(rgb)[0];
}

export interface Hue {
  /** OKLCH hue, degrees */
  h: number;
  /** chroma of the solid step */
  c: number;
  /** lightness of the solid step (9); same in light and dark mode, like Radix */
  l: number;
}

/** The accent roles for one mode. */
export function accentScale({ h, c, l }: Hue, dark: boolean) {
  return {
    solid: oklchHex(l, c, h), // 9
    hover: oklchHex(l + (l > 0.75 ? -0.04 : 0.04), c, h), // 10
    lip: oklchHex(Math.max(0.2, l - 0.2), c * 0.85, h), // the pressed edge under a lip button
    soft: dark ? oklchHex(0.27, c * 0.28, h) : oklchHex(0.955, c * 0.16, h), // 3
    line: dark ? oklchHex(0.38, c * 0.45, h) : oklchHex(0.85, c * 0.4, h), // 6
    text: dark ? oklchHex(Math.max(l, 0.8), c * 0.9, h) : oklchHex(Math.min(l, 0.5), c, h), // 11
    // the brand mark sits on the page in both modes, so it uses the text step's legibility with the solid's punch
    brand: dark ? oklchHex(Math.max(l, 0.78), c, h) : oklchHex(Math.min(l, 0.62), c, h),
  };
}

/** Re-tints a neutral: keeps its lightness (the theme's contrast ladder), swaps in the palette's hue at low chroma. */
export const tintNeutral = (color: string, h: number, chroma: number) => oklchHex(lightnessOf(color), chroma, h);
