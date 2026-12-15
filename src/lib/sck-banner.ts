/**
 * The Home banner's backdrop, while we pick one (temporary: remove the switch once a backdrop is chosen).
 * Pick it from the shake sheet (components/app-switcher.tsx, "Banner") or with ?banner=<id>; it's kept in localStorage.
 * Sets html[data-sck-banner] (which image) and html[data-sck-ink] (dark copy on light backdrops); styles in
 * app/vivid-sck.css. Images live in public/hero/sck-banner-<file>.webp; raws and prompts in icon-assets/sck-banner and
 * docs/gemini-asset-prompts.md 14.
 */
export const BANNERS = [
  { id: "lavender", label: "Lavender", ink: "dark" },
  { id: "halftone", label: "Halftone", ink: "dark" },
  { id: "peach", label: "Peach", ink: "dark" },
  { id: "mint", label: "Mint", ink: "dark" },
  { id: "butter", label: "Butter", ink: "dark" },
  { id: "tangerine", label: "Tangerine", ink: "dark" },
  { id: "drive", label: "Night drive", ink: "light" },
  { id: "vinyl", label: "Vinyl", ink: "light" },
  { id: "sky", label: "Sky", ink: "light" },
] as const;
export type BannerId = (typeof BANNERS)[number]["id"];
const KEY = "sck.banner";
const DEFAULT: BannerId = "lavender";

export function getBanner(): BannerId {
  try {
    const v = localStorage.getItem(KEY);
    if (BANNERS.some((b) => b.id === v)) return v as BannerId;
  } catch {}
  return DEFAULT;
}

function apply(id: BannerId) {
  const b = BANNERS.find((x) => x.id === id) ?? BANNERS[0];
  document.documentElement.dataset.sckBanner = b.id;
  document.documentElement.dataset.sckInk = b.ink;
}

export function setBanner(id: BannerId) {
  try {
    localStorage.setItem(KEY, id);
  } catch {}
  apply(id);
}

/** On load: a ?banner= link wins (and is kept), else the saved pick, else the default. */
export function applyBanner() {
  const q = new URLSearchParams(window.location.search).get("banner");
  if (q && BANNERS.some((b) => b.id === q)) setBanner(q as BannerId);
  else apply(getBanner());
}
