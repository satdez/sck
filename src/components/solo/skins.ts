/**
 * App themes ("skins") for the Solo app. A skin is a whole point of view, not a colour:
 * it sets the editor prefs (tone, type, corners, buttons, density, mode, icons), overrides tokens,
 * picks the app frame (where navigation lives) and the money view at the top of Payouts (`home`).
 *
 * Applied by ChromePrefs (tokens + data-ui-skin on <html>), SoloFrame (frame) and PayoutsScreen (money view).
 * Skin-specific CSS lives in globals.css under `html[data-ui-skin="…"]`. The reasoning behind each one is in the
 * research write-up (https://claude.ai/artifact/CaQdoNEgoeLDSrqBevJoXZ), not in the UI.
 */
import { useSyncExternalStore } from "react";
import { accentScale, oklchHex, tintNeutral, type Hue } from "@/lib/scale";
import { readableInk } from "@/lib/themes";
import { DEFAULT_PREFS, isStyleFrame, normalizePrefs, prefsFromSearch, prefsKey, SKIN_PREFS, type SkinId, type UiPrefs } from "../editor/prefs";

export type Frame = "bar" | "dock" | "float";
export type NavLook = "pill" | "underline" | "plain";
export type HomeHero = "today" | "vault" | "debit" | "focus" | "quad" | "invite" | "spring" | "vivid";

export interface Skin {
  id: SkinId;
  name: string;
  frame: Frame;
  nav: NavLook;
  home: HomeHero;
  prefs: Partial<UiPrefs>;
  /** token overrides, applied after the tone's tokens */
  tokens?: { light?: Record<string, string>; dark?: Record<string, string>; any?: Record<string, string> };
  /** colours for the little drawing on the Preferences card */
  art: { bg: string; panel: string; ink: string; accent: string; line: string };
}

const SANS_HEAD = "var(--f-gilroy), var(--f-inter), system-ui, sans-serif";
/** Vault's display serif: LT Remark, in CRED's Cirka role (high-contrast serif over a geometric sans). */
const REMARK = "var(--f-remark), var(--f-serif), Georgia, serif";
const GILROY = "var(--f-gilroy), var(--f-inter), system-ui, sans-serif";
/** SF Pro on Apple devices (never shipped as a web font: it isn't licensed for that), Inter everywhere else */
const SYSTEM = "-apple-system, BlinkMacSystemFont, var(--f-inter), system-ui, sans-serif";
const BRICOLAGE = "var(--f-bricolage), var(--f-dmsans), system-ui, sans-serif";
const DMSANS = "var(--f-dmsans), var(--f-inter), system-ui, sans-serif";

/** Themes built on Spring's frame and motion (floating tab bar, springs, inset sheets); Spring's CSS covers them all. */
export const SPRINGY = new Set<string>(["spring", "butter"]);

export const SKINS: Skin[] = [
  // Solo's house style: calm neutrals, lime only on the one money/create action per region
  {
    id: "studio",
    name: "Studio",
    frame: "bar",
    nav: "pill",
    home: "today",
    prefs: { icons: "lucide", iconWeight: "regular", tone: "solo", accent: null, font: "inter", corner: "10", button: "lip", density: "comfortable", mode: "dark", nav: "tabs", canvas: "dots", objIcons: "on", objects: "candy", homeLayout: "list" },
    art: { bg: "#121412", panel: "#1a1c1a", ink: "#f0f1ef", accent: "#96ff43", line: "#2c2e2c" },
  },
  // after CRED / NeoPOP: near-black + ivory, serif display, 3D pop buttons, the living mosaic on Payouts
  {
    id: "vault",
    name: "Vault",
    frame: "bar",
    nav: "underline",
    home: "vault",
    prefs: { icons: "phosphor", iconWeight: "regular", mode: "dark", tone: "koyla", accent: "#f4efe3", font: "gilroy", corner: "4", button: "flat", density: "comfortable", nav: "tabs", canvas: "plain", objIcons: "on", objects: "spot", homeLayout: "ranked" },
    tokens: {
      // NeoPOP's popBlack ramp (#0d0d0d / #161616 / #3D3D3D / #8A8A8A), ink warmed to ivory
      dark: { "--ui-bg": "#0d0d0d", "--ui-panel": "#161616", "--ui-sunken": "#1d1d1d", "--ui-line": "#262626", "--ui-ink": "#f4efe3", "--ui-muted": "#8a8a8a", "--pop-edge": "#8b8576", "--pop-edge-ghost": "#3d3d3d" },
      light: { "--ui-bg": "#efebe2", "--ui-panel": "#f8f5ee", "--ui-sunken": "#e6e1d5", "--ui-line": "#d3ccbc", "--ui-ink": "#0d0d0d", "--ui-muted": "#6b665b", "--ui-accent": "#0d0d0d", "--ui-accent-ink": "#f4efe3", "--pop-edge": "#5a5a5a", "--pop-edge-ghost": "#bdb5a3" },
      any: { "--font-display": REMARK, "--font-heading": SANS_HEAD, "--ui-r": "2px", "--ui-r-s": "2px", "--ui-r-l": "3px" },
    },
    art: { bg: "#0a0a0a", panel: "#141414", ink: "#f4efe3", accent: "#f4efe3", line: "#2a2a2a" },
  },
  // CRED's craft on Solo's own screens: a white page, hairline cards, Gilroy with a serif for big headlines,
  // 3D objects, dark cards lit from below, a black phone tab bar, and NeoPOP yellow on the one money action
  {
    id: "debit",
    name: "Debit",
    frame: "bar",
    nav: "underline",
    home: "debit",
    prefs: { icons: "phosphor", iconWeight: "regular", mode: "light", tone: "koyla", accent: "#0d0d0d", font: "gilroy", corner: "14", button: "flat", density: "comfortable", nav: "tabs", canvas: "plain", objects: "clay", homeLayout: "auto" },
    tokens: {
      // NeoPOP's popWhite / popBlack ramps; muted is a step darker than CRED's #8A8A8A so small grey text holds 4.5:1
      light: { "--ui-bg": "#ffffff", "--ui-panel": "#ffffff", "--ui-sunken": "#f5f5f6", "--ui-line": "#e8e8e8", "--ui-ink": "#0d0d0d", "--ui-muted": "#737373", "--ui-accent": "#0d0d0d", "--ui-accent-ink": "#ffffff" },
      dark: { "--ui-bg": "#0d0d0d", "--ui-panel": "#161616", "--ui-sunken": "#1f1f1f", "--ui-line": "#2a2a2a", "--ui-ink": "#fbfbfb", "--ui-muted": "#8a8a8a", "--ui-accent": "#fbfbfb", "--ui-accent-ink": "#0d0d0d" },
      any: { "--ui-font": GILROY, "--font-heading": GILROY, "--font-display": REMARK, "--ui-r": "14px", "--ui-r-s": "10px", "--ui-r-l": "18px" },
    },
    art: { bg: "#ffffff", panel: "#ffffff", ink: "#0d0d0d", accent: "#0d0d0d", line: "#e6e6e6" },
  },
  // after Family / Apple Wallet: soft and springy, a floating dock in thumb reach on every screen
  {
    id: "fluid",
    name: "Fluid",
    frame: "dock",
    nav: "pill",
    home: "focus",
    prefs: { icons: "lucide", iconWeight: "regular", mode: "dark", tone: "koyla", accent: "#111113", font: "inter", corner: "14", button: "pill", density: "comfortable", nav: "tabs", canvas: "dots", objIcons: "on", objects: "brand3d", homeLayout: "auto" },
    tokens: {
      light: { "--ui-bg": "#f1f1f4", "--ui-panel": "#ffffff", "--ui-sunken": "#ebebef", "--ui-line": "#e3e3e8", "--ui-ink": "#111113", "--ui-muted": "#76767f" },
      dark: { "--ui-bg": "#0d0d0f", "--ui-panel": "#19191c", "--ui-sunken": "#222226", "--ui-line": "#2a2a2f", "--ui-ink": "#f4f4f5", "--ui-muted": "#8f8f98", "--ui-accent": "#f4f4f5", "--ui-accent-ink": "#111113" },
      any: { "--ui-r": "16px", "--ui-r-s": "12px", "--ui-r-l": "26px", "--font-heading": SANS_HEAD },
    },
    art: { bg: "#0d0d0f", panel: "#19191c", ink: "#f4f4f5", accent: "#f4f4f5", line: "#2a2a2f" },
  },
  // after ClickUp: neutral black-grey, soft light behind frosted glass panels, Plus Jakarta Sans, heavy tight headings
  {
    id: "glass",
    name: "Glass",
    frame: "bar",
    nav: "pill",
    home: "quad",
    prefs: { icons: "phosphor", iconWeight: "bold", mode: "dark", tone: "koyla", accent: "#96ff43", font: "inter", corner: "14", button: "flat", density: "comfortable", nav: "tabs", canvas: "plain", objIcons: "on", objects: "flat", homeLayout: "grid" },
    tokens: {
      // softer contrast: text is an off-white / soft black, the page a lifted grey, never pure black or white
      light: { "--ui-bg": "#efeff0", "--ui-panel": "#fbfbfb", "--ui-sunken": "#e8e8ea", "--ui-line": "#dfdfe1", "--ui-ink": "#2a2a2c", "--ui-muted": "#76767b", "--ui-accent": "#96ff43", "--ui-accent-ink": "#0b0b0b" },
      dark: { "--ui-bg": "#151516", "--ui-panel": "#202022", "--ui-sunken": "#28282b", "--ui-line": "#313134", "--ui-ink": "#e4e4e6", "--ui-muted": "#98989d", "--ui-accent": "#96ff43", "--ui-accent-ink": "#0b0b0b" },
      any: {
        "--ui-font": "var(--f-jakarta), var(--f-inter), system-ui, sans-serif",
        "--font-heading": "var(--f-jakarta), var(--f-inter), system-ui, sans-serif",
        // big, continuous corners (Apple's fluid language)
        "--ui-r": "24px",
        "--ui-r-s": "16px",
        "--ui-r-l": "32px",
      },
    },
    art: { bg: "#151516", panel: "#202022", ink: "#e4e4e6", accent: "#96ff43", line: "#313134" },
  },
  // after Luma: quiet white cards on soft grey, black buttons, plain text nav, a narrow column, payouts as an invite
  {
    id: "invite",
    name: "Invite",
    frame: "bar",
    nav: "plain",
    home: "invite",
    prefs: { icons: "lucide", iconWeight: "regular", mode: "dark", tone: "koyla", accent: "#131517", font: "inter", corner: "10", button: "flat", density: "comfortable", nav: "tabs", canvas: "plain", objIcons: "on", objects: "pop", homeLayout: "icons" },
    tokens: {
      light: { "--ui-bg": "#f4f5f6", "--ui-panel": "#ffffff", "--ui-sunken": "#ebeced", "--ui-line": "#e3e4e6", "--ui-ink": "#131517", "--ui-muted": "#737577", "--ui-accent": "#131517", "--ui-accent-ink": "#ffffff" },
      dark: { "--ui-bg": "#131517", "--ui-panel": "#1c1e20", "--ui-sunken": "#25272a", "--ui-line": "#2c2e31", "--ui-ink": "#ffffff", "--ui-muted": "#939597", "--ui-accent": "#ffffff", "--ui-accent-ink": "#131517" },
      any: { "--font-heading": "var(--f-inter), system-ui, sans-serif", "--ui-r": "12px", "--ui-r-s": "8px", "--ui-r-l": "16px", "--glow": "#ff9a6b" },
    },
    art: { bg: "#131517", panel: "#1c1e20", ink: "#ffffff", accent: "#ffffff", line: "#2c2e31" },
  },
  // after iOS: motion first. Apple's springs (lib/spring.ts) on every move, a floating glass tab bar that minimizes on
  // scroll, large titles that hand off to the header, inset sheets that resize as their content changes, grouped
  // white cards on system grey, one tint colour. The system font where there is one (SF on Apple devices), Inter elsewhere.
  {
    id: "spring",
    name: "Spring",
    frame: "float",
    nav: "pill",
    home: "spring",
    prefs: { icons: "lucide", iconWeight: "regular", mode: "light", tone: "koyla", accent: "#007aff", font: "system", corner: "14", button: "pill", density: "comfortable", nav: "tabs", canvas: "plain", objects: "glass", homeLayout: "auto" },
    tokens: {
      // iOS system colours: grouped background, secondary grouped, fills, opaque separator, label, secondary label
      light: { "--ui-bg": "#f2f2f7", "--ui-panel": "#ffffff", "--ui-sunken": "#ebebf0", "--ui-line": "#e0e0e5", "--ui-ink": "#000000", "--ui-muted": "#86868b" },
      dark: { "--ui-bg": "#000000", "--ui-panel": "#1c1c1e", "--ui-sunken": "#2c2c2e", "--ui-line": "#38383a", "--ui-ink": "#ffffff", "--ui-muted": "#98989f" },
      any: {
        "--ui-font": SYSTEM,
        "--font-heading": SYSTEM,
        "--font-display": SYSTEM,
        // grouped sections are 26pt in iOS 26; controls are capsules
        "--ui-r": "14px",
        "--ui-r-s": "10px",
        "--ui-r-l": "26px",
      },
    },
    art: { bg: "#f2f2f7", panel: "#ffffff", ink: "#000000", accent: "#007aff", line: "#e0e0e5" },
  },
  // warm and playful, flat like a money app (Wise's craft, not its screens): a plain top bar and solid tab bar, flat cream
  // blocks with no shadows, heavy condensed Bricolage headlines over DM Sans, chunky honey pills, and its own clay
  // object set (Butter) in butter yellow and leaf green. Keeps Spring's springs and sheets (SPRINGY).
  {
    id: "butter",
    name: "Butter",
    frame: "bar",
    nav: "pill",
    home: "spring",
    prefs: { icons: "lucide", iconWeight: "regular", mode: "light", tone: "koyla", accent: "#f5b83d", font: "dmsans", corner: "14", button: "pill", density: "comfortable", nav: "tabs", canvas: "plain", objects: "butter", homeLayout: "auto" },
    tokens: {
      light: { "--ui-bg": "#fffcf5", "--ui-panel": "#f8f0df", "--ui-sunken": "#f0e4c9", "--ui-line": "#eadcbf", "--ui-ink": "#2b2416", "--ui-muted": "#7b6e57" },
      dark: { "--ui-bg": "#16130e", "--ui-panel": "#221e16", "--ui-sunken": "#2c271d", "--ui-line": "#3a3427", "--ui-ink": "#fbf3e2", "--ui-muted": "#a89d86" },
      any: { "--ui-font": DMSANS, "--font-heading": BRICOLAGE, "--font-display": BRICOLAGE, "--ui-r": "20px", "--ui-r-s": "14px", "--ui-r-l": "28px" },
    },
    art: { bg: "#fffcf5", panel: "#f8f0df", ink: "#2b2416", accent: "#f5b83d", line: "#ece2cf" },
  },
  // Solo's Vivid layer (packages/vivid/vivid.css): a neutral deep blue-black page, glossy "jelly" on the one action per
  // (v2) quiet neutral surfaces and ink-pill actions; colour only as information; the money hero is the one lit
  // "aura" moment per screen; glass only on the floating dock. Its 3D objects are the Gemini Neon glass set (public/icons/neon). ChromePrefs also sets data-theme="vivid" + data-mode + data-brand on
  // <html> so vivid.css's --v-* tokens and materials switch on; globals.css "Vivid" maps SCK's classes onto them.
  {
    id: "vivid",
    name: "Vivid",
    frame: "dock",
    nav: "pill",
    home: "vivid",
    prefs: { icons: "phosphor", iconWeight: "bold", mode: "dark", tone: "koyla", accent: "#a8ff3e", font: "gilroy", corner: "14", button: "pill", density: "comfortable", nav: "tabs", canvas: "plain", objIcons: "on", objects: "neon", homeLayout: "ranked" },
    tokens: {
      // vivid.css › neutrals per mode (--v-bg / --v-surface / --v-raised / --v-ink / --v-muted); lines are the 8% white
      // (dark) or 8% ink (light) hairline flattened onto the surface, so they stay opaque where SCK draws borders on images
      dark: { "--ui-bg": "#0a0a0b", "--ui-panel": "#151516", "--ui-sunken": "#1f1f21", "--ui-line": "#232325", "--ui-ink": "#f5f5f3", "--ui-muted": "#a1a1a6" },
      light: { "--ui-bg": "#f4f4f2", "--ui-panel": "#ffffff", "--ui-sunken": "#efefed", "--ui-line": "#e6e6e3", "--ui-ink": "#0c0c0d", "--ui-muted": "#66666b" },
      any: {
        "--ui-font": GILROY,
        "--font-heading": GILROY,
        "--font-display": GILROY,
        // vivid.css reads --font-gilroy; SCK's next/font variable is --f-gilroy
        "--font-gilroy": "var(--f-gilroy)",
        "--ui-r": "20px",
        "--ui-r-s": "12px",
        "--ui-r-l": "28px",
      },
    },
    art: { bg: "#07070c", panel: "#12121c", ink: "#f6f5ff", accent: "#9dff3a", line: "#24242f" },
  },
];

/** What the Look menus offer (DESIGN.md §5): Classic (Debit, today's default) and Vivid (Solo's look). The other
 *  themes stay in SKINS so saved prefs and ?skin= links still resolve, but nothing offers them any more. */
export const LOOKS: { id: SkinId; label: string }[] = [
  { id: "debit", label: "Classic" },
  { id: "vivid", label: "Vivid" },
];

export const skinById = (id: string | undefined) => SKINS.find((s) => s.id === id) ?? SKINS[0];
for (const s of SKINS) SKIN_PREFS[s.id] = s.prefs;

/* ───── palettes: colour variations inside a theme (layout, type and shape stay the theme's) ───── */

type Tokens = Record<string, string>;
export interface Palette {
  id: string;
  name: string;
  /** the palette's one hue: accent roles, brand mark and (with `tint`) the neutrals all come from its scale */
  hue?: Hue;
  /** chroma for re-tinting the theme's neutrals with the hue; 0 / unset keeps them as designed */
  tint?: number;
  /** literal tokens, for palettes that aren't a hue (e.g. a mono accent) */
  tokens?: { light?: Tokens; dark?: Tokens; any?: Tokens };
}

/**
 * A Vivid palette: the jelly hue from vivid.css as SCK's accent/brand tokens. Ink on every hue fill is the hue's own dark
 * ink (vivid.css: white fails AA on pink / violet). `textLight` is the hue deep enough to read as text on a white card.
 * The palette id doubles as vivid.css's data-brand, so the materials (--v-brand) follow the same hue.
 */
function vividPalette(id: string, name: string, c: { base: string; lightBase?: string; ink: string; textLight: string }): Palette {
  const accent = (base: string, text: string, dark: boolean): Tokens => ({
    "--ui-accent": base,
    "--ui-accent-ink": c.ink,
    "--ui-accent-hover": `color-mix(in oklab, ${base} 90%, white)`,
    "--ui-accent-soft": `color-mix(in oklab, ${base} ${dark ? 16 : 14}%, var(--ui-panel))`,
    "--ui-accent-line": `color-mix(in oklab, ${base} 45%, var(--ui-line))`,
    "--ui-accent-text": text,
    "--ui-lip": `color-mix(in oklab, ${base} 60%, black)`,
    "--ui-brand": base,
    "--ui-brand-ink": c.ink,
  });
  return { id, name, tokens: { dark: accent(c.base, c.base, true), light: accent(c.lightBase ?? c.base, c.textLight, false) } };
}

const NEUTRALS = ["--ui-bg", "--ui-panel", "--ui-sunken", "--ui-line", "--ui-ink", "--ui-muted"] as const;

/** Solo green, #96ff43, as an OKLCH hue: the solid step lands exactly on the brand lime. Green palettes are always this, never another green. */
const SOLO_GREEN: Hue = { h: 134.67, c: 0.2357, l: 0.9023 };
/** palettes that were renamed, so a saved choice carries over */
const LEGACY: Record<string, string> = { forest: "solo", mint: "solo", jade: "solo" };

// The first palette of each theme is the theme as designed. Hues are OKLCH degrees; `l` is the solid step's lightness.
export const PALETTES: Record<SkinId, Palette[]> = {
  studio: [
    { id: "lime", name: "Lime" },
    { id: "ember", name: "Ember", hue: { h: 45, c: 0.19, l: 0.72 }, tint: 0.012 },
    { id: "iris", name: "Iris", hue: { h: 285, c: 0.18, l: 0.66 }, tint: 0.014 },
    { id: "tide", name: "Tide", hue: { h: 180, c: 0.13, l: 0.8 }, tint: 0.012 },
    { id: "sun", name: "Sun", hue: { h: 92, c: 0.17, l: 0.87 }, tint: 0.01 },
  ],
  vault: [
    { id: "ivory", name: "Ivory" },
    { id: "gold", name: "Gold", hue: { h: 85, c: 0.11, l: 0.78 }, tint: 0.008 },
    { id: "oxblood", name: "Oxblood", hue: { h: 25, c: 0.15, l: 0.58 }, tint: 0.012 },
    { id: "midnight", name: "Midnight", hue: { h: 265, c: 0.11, l: 0.76 }, tint: 0.014 },
    { id: "solo", name: "Solo", hue: SOLO_GREEN, tint: 0.006 },
  ],
  // Debit: ink stays black; the hue is the NeoPOP button, its edge, the page pill and the coin.
  // The default is NeoPOP's "mannna" yellow (#FFCB45) as a hue.
  debit: [
    { id: "sun", name: "Sun", hue: { h: 86, c: 0.16, l: 0.87 } },
    { id: "solo", name: "Solo", hue: SOLO_GREEN },
    { id: "pink", name: "Pink", hue: { h: 8, c: 0.19, l: 0.7 } },
    { id: "violet", name: "Violet", hue: { h: 285, c: 0.2, l: 0.62 } },
    { id: "orange", name: "Orange", hue: { h: 52, c: 0.18, l: 0.76 } },
  ],
  fluid: [
    { id: "mono", name: "Mono" },
    { id: "blush", name: "Blush", hue: { h: 5, c: 0.17, l: 0.68 }, tint: 0.012 },
    { id: "sky", name: "Sky", hue: { h: 255, c: 0.16, l: 0.64 }, tint: 0.012 },
    { id: "solo", name: "Solo", hue: SOLO_GREEN, tint: 0.006 },
    { id: "lilac", name: "Lilac", hue: { h: 295, c: 0.17, l: 0.66 }, tint: 0.012 },
  ],
  // Glass keeps its neutral greys (the frost depends on them); only the accent family changes
  glass: [
    { id: "lime", name: "Lime" },
    { id: "cyan", name: "Cyan", hue: { h: 210, c: 0.13, l: 0.82 } },
    { id: "coral", name: "Coral", hue: { h: 30, c: 0.17, l: 0.72 } },
    { id: "violet", name: "Violet", hue: { h: 295, c: 0.17, l: 0.7 } },
    { id: "mono", name: "Mono", tokens: { light: { "--ui-accent": "#2a2a2c" }, dark: { "--ui-accent": "#e4e4e6" } } },
  ],
  // Invite: the accent and the glow at the top of the page share one hue
  invite: [
    { id: "peach", name: "Peach" },
    { id: "rose", name: "Rose", hue: { h: 0, c: 0.17, l: 0.66 }, tint: 0.006 },
    { id: "ocean", name: "Ocean", hue: { h: 250, c: 0.15, l: 0.62 }, tint: 0.006 },
    { id: "solo", name: "Solo", hue: SOLO_GREEN, tint: 0.006 },
    { id: "dusk", name: "Dusk", hue: { h: 290, c: 0.16, l: 0.62 }, tint: 0.006 },
  ],
  // Spring: one tint colour, Apple's system hues (systemBlue #007aff, orange, pink, indigo) as OKLCH; greys stay iOS's
  spring: [
    { id: "blue", name: "Blue", hue: { h: 257.4, c: 0.218, l: 0.603 } },
    { id: "orange", name: "Orange", hue: { h: 62.6, c: 0.175, l: 0.765 } },
    { id: "pink", name: "Pink", hue: { h: 17.9, c: 0.238, l: 0.65 } },
    { id: "indigo", name: "Indigo", hue: { h: 278.3, c: 0.191, l: 0.529 } },
    { id: "solo", name: "Solo", hue: SOLO_GREEN },
  ],
  // Butter: honey is the theme as designed; each other palette warms the cream toward its own hue
  butter: [
    { id: "honey", name: "Honey", hue: { h: 75, c: 0.15, l: 0.82 } },
    { id: "peach", name: "Peach", hue: { h: 45, c: 0.15, l: 0.76 }, tint: 0.01 },
    { id: "berry", name: "Berry", hue: { h: 0, c: 0.17, l: 0.66 }, tint: 0.008 },
    { id: "sky", name: "Sky", hue: { h: 235, c: 0.12, l: 0.72 }, tint: 0.008 },
    { id: "solo", name: "Solo", hue: SOLO_GREEN, tint: 0.006 },
  ],
  // Vivid: vivid.css's jelly hues by role (lime money / primary, pink social, violet rewards, cyan local, sun passes)
  vivid: [
    vividPalette("lime", "Lime", { base: "#9dff3a", lightBase: "#7cf01a", ink: "#0b1400", textLight: "#2c6e00" }),
    vividPalette("pink", "Pink", { base: "#ff3d9a", ink: "#2a0016", textLight: "#b0005a" }),
    vividPalette("violet", "Violet", { base: "#8b5cff", ink: "#0e0030", textLight: "#4a17c9" }),
    vividPalette("cyan", "Cyan", { base: "#22e3d0", ink: "#00201d", textLight: "#08706b" }),
    vividPalette("sun", "Sun", { base: "#ffd23a", ink: "#1c1400", textLight: "#8a5a00" }),
  ],
};

export const palettesFor = (skin: string) => PALETTES[skinById(skin).id];
export const paletteById = (skin: string, id: string | undefined) => {
  const list = palettesFor(skin);
  const want = id && LEGACY[id] ? LEGACY[id] : id;
  return list.find((p) => p.id === want) ?? list[0];
};

/** The bolt coin's face and rim, from the palette's hue (the default palettes keep the coin's original lime stops). */
function coinStops({ h, c }: Hue): Tokens {
  const L = (l: number, k = 1) => oklchHex(l, c * k, h);
  return {
    "--coin-face-0": L(0.93, 0.7),
    "--coin-face-1": L(0.84),
    "--coin-face-2": L(0.72),
    "--coin-rim-0": L(0.66),
    "--coin-rim-1": L(0.9, 0.75),
    "--coin-rim-2": L(0.55),
    "--coin-rim-3": L(0.44),
    "--coin-rim-4": L(0.6),
  };
}

/** The theme's tokens with a palette applied. `base` is what sits underneath (the tone's neutrals), so a tint can re-hue them. */
export function skinTokens(id: string, dark: boolean, palette?: string, base: Tokens = {}): Tokens {
  const skin = skinById(id);
  const t = skin.tokens;
  const p = paletteById(id, palette);
  const out: Tokens = { ...t?.any, ...(dark ? t?.dark : t?.light), ...p.tokens?.any, ...(dark ? p.tokens?.dark : p.tokens?.light) };

  if (skin.id === "vivid") {
    // Vivid's palettes are literal (vivid.css hues with their own dark inks): no re-derivation
  } else if (p.hue && skin.id === "debit") {
    // Debit keeps its black accent; the palette only drives the money colour (brand) and the coin
    const { h, c, l } = p.hue;
    const s = accentScale(p.hue, dark);
    Object.assign(out, {
      "--ui-brand": s.solid,
      "--ui-brand-ink": readableInk(s.solid),
      "--ui-brand-hi": oklchHex(Math.min(0.97, l + 0.06), c * 0.75, h),
      "--ui-brand-edge": oklchHex(Math.max(0.32, l - 0.27), c * 0.8, h),
      "--ui-brand-soft": dark ? oklchHex(0.24, c * 0.3, h) : oklchHex(0.975, c * 0.18, h),
      "--ui-brand-line": dark ? oklchHex(0.42, c * 0.5, h) : oklchHex(0.86, c * 0.6, h),
      ...(p.hue === SOLO_GREEN ? {} : coinStops(p.hue)),
    });
  } else if (p.hue) {
    const s = accentScale(p.hue, dark);
    if (p.tint) {
      const under = { ...base, ...out };
      for (const k of NEUTRALS) if (under[k]) out[k] = tintNeutral(under[k], p.hue.h, k === "--ui-ink" ? p.tint * 0.5 : k === "--ui-muted" ? p.tint * 1.6 : p.tint);
    }
    Object.assign(out, {
      "--ui-accent": s.solid,
      "--ui-accent-ink": readableInk(s.solid),
      "--ui-accent-hover": s.hover,
      "--ui-accent-soft": s.soft,
      "--ui-accent-line": s.line,
      "--ui-accent-text": s.text,
      "--ui-lip": s.lip,
      "--ui-brand": s.brand,
      "--ui-brand-ink": readableInk(s.brand),
      // Solo green keeps the coin's original hand-tuned lime stops
      ...(p.hue === SOLO_GREEN ? {} : coinStops(p.hue)),
    });
    if (skin.id === "invite") out["--glow"] = s.solid;
  } else if (p.tokens && out["--ui-accent"]) {
    out["--ui-accent-ink"] = readableInk(out["--ui-accent"]);
    out["--ui-lip"] = `color-mix(in oklab, ${out["--ui-accent"]} 68%, black)`;
  }
  return out;
}

/** the card drawing's colours for a skin in a given palette (the drawing is always the dark version) */
export function skinArt(s: Skin, palette?: string): Skin["art"] & { brand: string } {
  const p = paletteById(s.id, palette);
  if (!p.hue && !p.tokens) return { ...s.art, brand: "#96ff43" };
  const base = { "--ui-bg": s.art.bg, "--ui-panel": s.art.panel, "--ui-ink": s.art.ink, "--ui-line": s.art.line };
  // Debit, Spring and Butter are light themes at heart, so their drawings are the light version
  const d: Tokens = { ...base, ...skinTokens(s.id, s.id !== "debit" && !SPRINGY.has(s.id), p.id, base) };
  return { bg: d["--ui-bg"], panel: d["--ui-panel"], ink: d["--ui-ink"], line: d["--ui-line"], accent: d["--ui-accent"] ?? s.art.accent, brand: d["--ui-brand"] ?? "#96ff43" };
}

/* ───── reading the current skin from React (frame + money view re-render when it changes) ───── */


function readPrefs(): UiPrefs {
  let stored: Partial<UiPrefs> | null = null;
  try {
    stored = JSON.parse(localStorage.getItem(prefsKey()) ?? "null");
  } catch {
    /* storage blocked (e.g. a third-party embed): the link alone decides */
  }
  try {
    return normalizePrefs({ ...stored, ...(isStyleFrame() ? null : prefsFromSearch(window.location.search)) });
  } catch {
    return DEFAULT_PREFS;
  }
}
const readSkin = (): SkinId => readPrefs().skin;
const readArt = () => readPrefs().art === "on";
// the set picked in Preferences › Objects; picking Spring or Butter starts it on that theme's own set (Glass, Butter)
const readObjects = (): UiPrefs["objects"] => {
  const p = readPrefs();
  return p.objects;
};
const readReduced = () => readPrefs().motion === "reduced";

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => e.key === prefsKey() && cb();
  window.addEventListener("sck-ui-prefs", cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("sck-ui-prefs", cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSkin(): Skin {
  const id = useSyncExternalStore(subscribe, readSkin, () => DEFAULT_PREFS.skin);
  return skinById(id);
}

/** Whether the app is showing dark right now (light / dark / system resolved). Light during SSR. */
const readDark = () => {
  const m = readPrefs().mode;
  return m === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : m === "dark";
};
export function useDark(): boolean {
  return useSyncExternalStore(subscribe, readDark, () => false);
}

/** Saves a new light/dark mode (keeping every other preference) and tells the app frame to repaint. */
export function setUiMode(mode: UiPrefs["mode"]) {
  try {
    const stored = normalizePrefs(JSON.parse(localStorage.getItem(prefsKey()) ?? "null") ?? {});
    localStorage.setItem(prefsKey(), JSON.stringify({ ...stored, mode }));
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event("sck-ui-prefs"));
}

/** Preferences › Motion set to Reduced (the OS setting is checked separately, by MotionConfig reducedMotion="user"). */
export function useReducedPref(): boolean {
  return useSyncExternalStore(subscribe, readReduced, () => false);
}

/** The Debit theme's object set (Preferences › Objects). */
export function useObjects(): UiPrefs["objects"] {
  return useSyncExternalStore(subscribe, readObjects, () => DEFAULT_PREFS.objects);
}

/** Preferences › Home layout as picked: "auto" leaves it to the theme (KitHome, KitTools). */
const readLayout = () => readPrefs().homeLayout;
export function useHomeLayout(): UiPrefs["homeLayout"] {
  return useSyncExternalStore(subscribe, readLayout, () => DEFAULT_PREFS.homeLayout);
}

/** Preferences › Pro card as picked: "auto" leaves it to the theme (KitHome, DebitHome). */
const readProCard = () => readPrefs().proCard;
export function useProCard(): UiPrefs["proCard"] {
  return useSyncExternalStore(subscribe, readProCard, () => DEFAULT_PREFS.proCard);
}

/** Whether the art layer is on (Preferences › Art). Off during SSR, so art only ever appears after hydration. */
export function useArtOn(): boolean {
  return useSyncExternalStore(subscribe, readArt, () => false);
}
