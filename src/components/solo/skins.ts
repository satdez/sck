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
import { DEFAULT_PREFS, normalizePrefs, prefsFromSearch, type SkinId, type UiPrefs } from "../editor/prefs";

export type Frame = "bar" | "sidebar" | "dock";
export type NavLook = "pill" | "underline" | "plain";
export type HomeHero = "today" | "vault" | "focus" | "console" | "quad" | "invite";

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

export const SKINS: Skin[] = [
  // Solo's house style: calm neutrals, lime only on the one money/create action per region
  {
    id: "studio",
    name: "Studio",
    frame: "bar",
    nav: "pill",
    home: "today",
    prefs: { icons: "lucide", iconWeight: "regular", tone: "solo", accent: null, font: "inter", corner: "10", button: "lip", density: "comfortable", mode: "system", nav: "tabs", canvas: "dots" },
    art: { bg: "#f4f4f2", panel: "#ffffff", ink: "#1a1a1a", accent: "#96ff43", line: "#e6e5e2" },
  },
  // after CRED / NeoPOP: near-black + ivory, serif display, 3D pop buttons, the living mosaic on Payouts
  {
    id: "vault",
    name: "Vault",
    frame: "bar",
    nav: "underline",
    home: "vault",
    prefs: { icons: "phosphor", iconWeight: "light", mode: "dark", tone: "koyla", accent: "#f4efe3", font: "gilroy", corner: "4", button: "flat", density: "comfortable", nav: "tabs", canvas: "plain" },
    tokens: {
      // NeoPOP's popBlack ramp (#0d0d0d / #161616 / #3D3D3D / #8A8A8A), ink warmed to ivory
      dark: { "--ui-bg": "#0d0d0d", "--ui-panel": "#161616", "--ui-sunken": "#1d1d1d", "--ui-line": "#262626", "--ui-ink": "#f4efe3", "--ui-muted": "#8a8a8a", "--pop-edge": "#8b8576", "--pop-edge-ghost": "#3d3d3d" },
      light: { "--ui-bg": "#efebe2", "--ui-panel": "#f8f5ee", "--ui-sunken": "#e6e1d5", "--ui-line": "#d3ccbc", "--ui-ink": "#0d0d0d", "--ui-muted": "#6b665b", "--ui-accent": "#0d0d0d", "--ui-accent-ink": "#f4efe3", "--pop-edge": "#5a5a5a", "--pop-edge-ghost": "#bdb5a3" },
      any: { "--font-display": REMARK, "--font-heading": SANS_HEAD, "--ui-r": "2px", "--ui-r-s": "2px", "--ui-r-l": "3px" },
    },
    art: { bg: "#0a0a0a", panel: "#141414", ink: "#f4efe3", accent: "#f4efe3", line: "#2a2a2a" },
  },
  // after Family / Apple Wallet: soft and springy, a floating dock in thumb reach on every screen
  {
    id: "fluid",
    name: "Fluid",
    frame: "dock",
    nav: "pill",
    home: "focus",
    prefs: { icons: "phosphor", iconWeight: "regular", mode: "light", tone: "koyla", accent: "#111113", font: "inter", corner: "14", button: "pill", density: "comfortable", nav: "tabs", canvas: "dots" },
    tokens: {
      light: { "--ui-bg": "#f1f1f4", "--ui-panel": "#ffffff", "--ui-sunken": "#ebebef", "--ui-line": "#e3e3e8", "--ui-ink": "#111113", "--ui-muted": "#76767f" },
      dark: { "--ui-bg": "#0d0d0f", "--ui-panel": "#19191c", "--ui-sunken": "#222226", "--ui-line": "#2a2a2f", "--ui-ink": "#f4f4f5", "--ui-muted": "#8f8f98", "--ui-accent": "#f4f4f5", "--ui-accent-ink": "#111113" },
      any: { "--ui-r": "16px", "--ui-r-s": "12px", "--ui-r-l": "26px", "--font-heading": "var(--f-inter), system-ui, sans-serif" },
    },
    art: { bg: "#f1f1f4", panel: "#ffffff", ink: "#111113", accent: "#111113", line: "#e3e3e8" },
  },
  // after Linear / Vercel: dense, hairlines, mono numbers, left sidebar, ledger + pipeline on Payouts
  {
    id: "precision",
    name: "Precision",
    frame: "sidebar",
    nav: "pill",
    home: "console",
    prefs: { icons: "iconoir", iconWeight: "regular", mode: "dark", tone: "koyla", accent: "#96ff43", font: "geist", corner: "6", button: "flat", density: "compact", nav: "rail", canvas: "grid" },
    tokens: {
      dark: { "--ui-bg": "#08090a", "--ui-panel": "#0f1011", "--ui-sunken": "#17181a", "--ui-line": "#222326", "--ui-ink": "#f7f8f8", "--ui-muted": "#8a8f98" },
      light: { "--ui-bg": "#fafafa", "--ui-panel": "#ffffff", "--ui-sunken": "#f2f2f3", "--ui-line": "#e6e6e8", "--ui-ink": "#0a0a0a", "--ui-muted": "#6b6f76", "--ui-accent": "#0a0a0a", "--ui-accent-ink": "#ffffff" },
      any: { "--font-heading": "var(--f-geist), system-ui, sans-serif" },
    },
    art: { bg: "#08090a", panel: "#0f1011", ink: "#f7f8f8", accent: "#96ff43", line: "#222326" },
  },
  // after ClickUp: neutral black-grey, soft light behind frosted glass panels, Plus Jakarta Sans, heavy tight headings
  {
    id: "glass",
    name: "Glass",
    frame: "bar",
    nav: "pill",
    home: "quad",
    prefs: { icons: "phosphor", iconWeight: "bold", mode: "system", tone: "koyla", accent: "#96ff43", font: "inter", corner: "14", button: "flat", density: "comfortable", nav: "tabs", canvas: "plain" },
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
    art: { bg: "#efeff0", panel: "#fbfbfb", ink: "#2a2a2c", accent: "#96ff43", line: "#dfdfe1" },
  },
  // after Luma: quiet white cards on soft grey, black buttons, plain text nav, a narrow column, payouts as an invite
  {
    id: "invite",
    name: "Invite",
    frame: "bar",
    nav: "plain",
    home: "invite",
    prefs: { icons: "lucide", iconWeight: "regular", mode: "system", tone: "koyla", accent: "#131517", font: "inter", corner: "10", button: "flat", density: "comfortable", nav: "tabs", canvas: "plain" },
    tokens: {
      light: { "--ui-bg": "#f4f5f6", "--ui-panel": "#ffffff", "--ui-sunken": "#ebeced", "--ui-line": "#e3e4e6", "--ui-ink": "#131517", "--ui-muted": "#737577", "--ui-accent": "#131517", "--ui-accent-ink": "#ffffff" },
      dark: { "--ui-bg": "#131517", "--ui-panel": "#1c1e20", "--ui-sunken": "#25272a", "--ui-line": "#2c2e31", "--ui-ink": "#ffffff", "--ui-muted": "#939597", "--ui-accent": "#ffffff", "--ui-accent-ink": "#131517" },
      any: { "--font-heading": "var(--f-inter), system-ui, sans-serif", "--ui-r": "12px", "--ui-r-s": "8px", "--ui-r-l": "16px", "--glow": "#ff9a6b" },
    },
    art: { bg: "#f4f5f6", panel: "#ffffff", ink: "#131517", accent: "#131517", line: "#e3e4e6" },
  },
];

export const skinById = (id: string | undefined) => SKINS.find((s) => s.id === id) ?? SKINS[0];

export function skinTokens(id: string, dark: boolean): Record<string, string> {
  const t = skinById(id).tokens;
  if (!t) return {};
  return { ...t.any, ...(dark ? t.dark : t.light) };
}

/* ───── reading the current skin from React (frame + money view re-render when it changes) ───── */

const KEY = "sck.ui.v1";

function readPrefs(): UiPrefs {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return normalizePrefs({ ...stored, ...prefsFromSearch(window.location.search) });
  } catch {
    return DEFAULT_PREFS;
  }
}
const readSkin = (): SkinId => readPrefs().skin;
const readArt = () => readPrefs().art === "on";

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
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

/** Whether the art layer is on (Preferences › Art). Off during SSR, so art only ever appears after hydration. */
export function useArtOn(): boolean {
  return useSyncExternalStore(subscribe, readArt, () => false);
}
