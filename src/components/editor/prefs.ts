/**
 * Editor chrome preferences (the prototyper's knobs). Separate from the creator's
 * page theme: these only restyle the editor around the preview.
 * Pattern borrowed from Play DMS › Settings › Preferences: tones, type, corners,
 * button style, density, motion, shell layout, desk presets and a shareable mix link.
 */
import { readableInk } from "@/lib/themes";

export type UiMode = "light" | "dark" | "system";

/** App themes for the Solo app: each one is a whole look (tokens, type, frame layout, home). See solo/skins.ts. */
export const SKIN_IDS = ["studio", "vault", "debit", "fluid", "glass", "invite", "spring", "butter"] as const;
export type SkinId = (typeof SKIN_IDS)[number];

export interface UiPrefs {
  skin: SkinId;
  /** colour palette within the skin (see solo/skins.ts › palettes); "" = the skin's own */
  palette: string;
  /** icon pack for the app chrome (see components/icons.tsx); weight applies to Phosphor */
  icons: "lucide" | "phosphor" | "iconoir";
  iconWeight: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
  mode: UiMode;
  tone: string;
  accent: string | null; // null = the tone's accent
  font: "geist" | "inter" | "gilroy" | "grotesk" | "bricolage" | "dmsans" | "mono" | "system";
  corner: "4" | "6" | "10" | "14";
  button: "flat" | "lip" | "pill";
  density: "comfortable" | "compact";
  motion: "full" | "reduced";
  /** desktop: edit on the page itself (like phones) or in the side panel */
  editing: "page" | "panel";
  nav: "tabs" | "rail";
  side: "left" | "right";
  width: "340" | "400" | "460";
  canvas: "dots" | "grid" | "plain";
  frame: "device" | "minimal";
  device: "mobile" | "desktop";
  /** 3D objects in place of line icons: a generated set (public/icons/<set>). Debit always draws them */
  objects: "flat" | "candy" | "spot" | "pop" | "brand3d" | "brandspot" | "glass" | "butter" | "clay";
  /** how Home lays out the kit, in any theme (solo/kit-tools.tsx); auto = the theme's own (Debit's home, Spring ranked, else list) */
  homeLayout: "auto" | "list" | "ranked" | "grid" | "icons";
  /** Home's Pro card (solo/pro-card.tsx); auto = the theme's own (Debit's teal card, the dark card elsewhere) */
  proCard: "auto" | "night" | "block" | "ticket" | "strip" | "quiet";
  /** every theme but Debit: line icons (off) or the chosen object set (on) */
  objIcons: "on" | "off";
  /** Debit's money button: the raised gold edge, a pill, monochrome, or Solo green (see globals.css "Debit button styles") */
  debitButton: "edge" | "pill" | "mono" | "solo";
  /** the art layer (components/solo/art): shader ribbons, spectrum, fluted glass, prism, burst, contours */
  art: "on" | "off";
}

export const DEFAULT_PREFS: UiPrefs = {
  // Debit is the app's default look (with Lucide icons and Brand spot objects); use-ui-prefs moves earlier saves onto it once
  skin: "debit",
  palette: "",
  icons: "lucide",
  iconWeight: "regular",
  mode: "dark",
  tone: "solo",
  accent: null,
  font: "inter",
  corner: "10",
  button: "lip",
  density: "comfortable",
  motion: "full",
  editing: "page",
  nav: "tabs",
  side: "left",
  width: "400",
  canvas: "dots",
  frame: "device",
  device: "mobile",
  art: "on",
  objects: "clay",
  objIcons: "off",
  homeLayout: "auto",
  proCard: "auto",
  debitButton: "edge",
};

/* ───────── tones ───────── */

export interface Tone {
  id: string;
  label: string;
  hue: number; // neutral tint
  chroma: number; // 0 = pure grey
  accent: { light: string; dark: string };
}

export const TONES: Tone[] = [
  { id: "solo", label: "Solo", hue: 130, chroma: 0.006, accent: { light: "#96ff43", dark: "#96ff43" } },
  { id: "koyla", label: "Koyla", hue: 0, chroma: 0, accent: { light: "#111111", dark: "#ededed" } },
];

export const toneById = (id: string) => TONES.find((t) => t.id === id) ?? TONES[0];

const ok = (l: number, c: number, h: number) => `oklch(${l} ${c.toFixed(4)} ${h})`;

/** Neutrals derived from the tone's hue, so adding a tone is one line above. */
export function toneTokens(tone: Tone, dark: boolean, accentOverride: string | null) {
  const c = tone.chroma;
  const h = tone.hue;
  const accent = accentOverride ?? tone.accent[dark ? "dark" : "light"];
  const t = dark
    ? {
        bg: ok(0.165, c, h),
        panel: ok(0.195, c, h),
        sunken: ok(0.235, c, h),
        line: ok(0.29, c, h),
        ink: ok(0.95, c * 0.5, h),
        muted: ok(0.68, c, h),
      }
    : {
        bg: ok(0.962, c * 0.6, h),
        panel: ok(0.993, c * 0.3, h),
        sunken: ok(0.937, c, h),
        line: ok(0.895, c, h),
        ink: ok(0.2, c, h),
        muted: ok(0.5, c * 1.5, h),
      };
  return {
    "--ui-bg": t.bg,
    "--ui-panel": t.panel,
    "--ui-sunken": t.sunken,
    "--ui-line": t.line,
    "--ui-ink": t.ink,
    "--ui-muted": t.muted,
    "--ui-accent": accent,
    "--ui-accent-ink": readableInk(accent),
    "--ui-lip": `color-mix(in oklab, ${accent} 68%, black)`,
  } as Record<string, string>;
}

/* ───────── fonts / options ───────── */

export const UI_FONTS: { id: UiPrefs["font"]; label: string; css: string }[] = [
  { id: "geist", label: "Geist", css: "var(--f-geist), system-ui, sans-serif" },
  { id: "inter", label: "Inter", css: "var(--f-inter), system-ui, sans-serif" },
  { id: "gilroy", label: "Gilroy", css: "var(--f-gilroy), var(--f-inter), system-ui, sans-serif" },
  { id: "grotesk", label: "Space Grotesk", css: "var(--f-grotesk), system-ui, sans-serif" },
  { id: "bricolage", label: "Bricolage", css: "var(--f-bricolage), system-ui, sans-serif" },
  { id: "dmsans", label: "DM Sans", css: "var(--f-dmsans), system-ui, sans-serif" },
  { id: "mono", label: "Geist Mono", css: "var(--f-mono), ui-monospace, monospace" },
  { id: "system", label: "System", css: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
];

export const UI_ACCENTS = ["#96ff43", "#f2bd2f", "#2fa866", "#8e4fd0", "#d6395e", "#2f5fd0", "#e0621b", "#0e8a85", "#18181b"];

/* ───────── persistence / share link ───────── */

const KEYS = Object.keys(DEFAULT_PREFS) as (keyof UiPrefs)[];

export function normalizePrefs(raw: Partial<Record<string, unknown>> | null | undefined): UiPrefs {
  const out = { ...DEFAULT_PREFS } as Record<string, unknown>;
  if (!raw) return out as unknown as UiPrefs;
  for (const k of KEYS) {
    const v = raw[k];
    if (v === undefined) continue;
    if (k === "accent") out.accent = typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : null;
    else if (typeof v === "string") out[k] = v;
  }
  if (!TONES.some((t) => t.id === out.tone)) out.tone = DEFAULT_PREFS.tone;
  if (!SKIN_IDS.includes(out.skin as SkinId)) out.skin = DEFAULT_PREFS.skin;
  if (!["lucide", "phosphor", "iconoir"].includes(out.icons as string)) out.icons = DEFAULT_PREFS.icons;
  if (!["thin", "light", "regular", "bold", "fill", "duotone"].includes(out.iconWeight as string)) out.iconWeight = DEFAULT_PREFS.iconWeight;
  if (out.art !== "on" && out.art !== "off") out.art = DEFAULT_PREFS.art;
  if (out.objIcons !== "on" && out.objIcons !== "off") out.objIcons = DEFAULT_PREFS.objIcons;
  // Gilt was retired (it looked the same as Glass, which it borrowed most objects from)
  if (out.objects === "gilt") out.objects = "glass";
  if (!["flat", "candy", "spot", "pop", "brand3d", "brandspot", "glass", "butter", "clay"].includes(out.objects as string)) out.objects = DEFAULT_PREFS.objects;
  if (!["auto", "list", "ranked", "grid", "icons"].includes(out.homeLayout as string)) out.homeLayout = DEFAULT_PREFS.homeLayout;
  if (!["auto", "night", "block", "ticket", "strip", "quiet"].includes(out.proCard as string)) out.proCard = DEFAULT_PREFS.proCard;
  if (!["edge", "pill", "mono", "solo"].includes(out.debitButton as string)) out.debitButton = DEFAULT_PREFS.debitButton;
  if (out.editing !== "page" && out.editing !== "panel") out.editing = DEFAULT_PREFS.editing;
  return out as unknown as UiPrefs;
}

/** Only non-default keys go in the link, prefixed so they never clash with app params. */
/**
 * Where the prefs are saved. /styles shows every theme at once, each in a frame named "solo-style:<skin>" with
 * a key of its own, so the frames never overwrite each other or the app's saved look. window.name is used
 * because it survives navigation inside the frame (a query string would be lost on the first tap).
 */
export const UI_PREFS_KEY = "sck.ui.v1";
/**
 * Bump `version` when a theme's default object set changes: every device that saved prefs before then is moved onto its
 * theme's current set once, on its next visit (loadUiPrefs), and /styles drops its phones' old object picks (loadTweaks).
 * 2026-12-08: Clay became Debit's set. Picking afterwards sticks.
 */
export const OBJECTS_DEFAULTS = { key: "sck.ui.objects-defaults", version: "2026-12-08-clay" };
export const STYLE_FRAME = "solo-style:";
export function prefsKey(): string {
  if (typeof window === "undefined" || !window.name.startsWith(STYLE_FRAME)) return UI_PREFS_KEY;
  return `${UI_PREFS_KEY}@${window.name.slice(STYLE_FRAME.length)}`;
}
/** inside a /styles frame: the look comes from the frame's own key only, never the app's saved one or a link */
export const isStyleFrame = () => prefsKey() !== UI_PREFS_KEY;

export function prefsToSearch(p: UiPrefs) {
  const u = new URLSearchParams();
  for (const k of KEYS) {
    const v = p[k];
    if (v !== DEFAULT_PREFS[k]) u.set(`ui.${k}`, v === null ? "none" : String(v));
  }
  return u.toString();
}

export function prefsFromSearch(search: string): Partial<UiPrefs> | null {
  const u = new URLSearchParams(search);
  const raw: Record<string, unknown> = {};
  let any = false;
  for (const k of KEYS) {
    const v = u.get(`ui.${k}`);
    if (v !== null) {
      raw[k] = v === "none" ? null : v;
      any = true;
    }
  }
  return any ? (raw as Partial<UiPrefs>) : null;
}
