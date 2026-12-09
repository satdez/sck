"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MoreHorizontal, RotateCcw } from "lucide-react";
import { normalizePrefs, OBJECTS_DEFAULTS, UI_FONTS, UI_PREFS_KEY, type UiPrefs } from "@/components/editor/prefs";

/* Per-phone tweaks on /styles: home layout, font, icons and objects for one theme's phone.
   Kept apart from the app's own prefs (one key for all phones), and laid over each phone's seeded prefs. */

export const TWEAKS_KEY = "sck.styles.tweaks";
export type Tweaks = Record<string, Partial<UiPrefs>>;
export function loadTweaks(): Tweaks {
  let t: Tweaks = {};
  try {
    t = JSON.parse(localStorage.getItem(TWEAKS_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
  // a theme's default object set changed (OBJECTS_DEFAULTS): drop each phone's old object pick once, so every phone
  // shows its theme's current set; a phone left with no other tweak loses its tweaked dot
  const key = `${OBJECTS_DEFAULTS.key}@styles`;
  try {
    if (localStorage.getItem(key) !== OBJECTS_DEFAULTS.version) {
      for (const id of Object.keys(t)) {
        const rest = { ...t[id] };
        delete rest.objects;
        if (Object.keys(rest).length) t[id] = rest;
        else delete t[id];
      }
      saveTweaks(t);
      localStorage.setItem(key, OBJECTS_DEFAULTS.version);
    }
  } catch {
    /* storage blocked */
  }
  return t;
}
export function saveTweaks(t: Tweaks) {
  try {
    localStorage.setItem(TWEAKS_KEY, JSON.stringify(t));
  } catch {
    /* storage blocked */
  }
}

/** a picked font wins over the theme's own faces (some themes set their own body and heading font) */
export function fontCss(font?: UiPrefs["font"]) {
  const css = font && UI_FONTS.find((f) => f.id === font)?.css;
  // body text reads --font-sans, the app chrome --ui-font, titles --font-heading / --font-display: set them all
  return css ? `html{--ui-font:${css}!important;--font-sans:${css}!important;--font-heading:${css}!important;--font-display:${css}!important}` : "";
}

const LAYOUTS: [UiPrefs["homeLayout"], string][] = [
  ["auto", "Theme's own"],
  ["list", "List"],
  ["ranked", "Ranked"],
  ["grid", "Grid"],
  ["icons", "Icons"],
];
const PRO: [UiPrefs["proCard"], string][] = [
  ["auto", "Theme's own"],
  ["night", "Night"],
  ["block", "Block"],
  ["ticket", "Ticket"],
  ["strip", "Strip"],
  ["quiet", "Quiet"],
];
const ICONS: [UiPrefs["icons"], string][] = [
  ["lucide", "Lucide"],
  ["phosphor", "Phosphor"],
  ["iconoir", "Iconoir"],
];
const WEIGHTS: UiPrefs["iconWeight"][] = ["thin", "light", "regular", "bold", "fill", "duotone"];
const OBJECTS: [UiPrefs["objects"], string][] = [
  ["flat", "Flat"],
  ["brand3d", "Brand 3D"],
  ["brandspot", "Brand spot"],
  ["candy", "Candy"],
  ["spot", "Spot"],
  ["pop", "Pop"],
  ["glass", "Glass"],
  ["butter", "Butter"],
  ["clay", "Clay"],
];
// these themes always draw objects, so they only pick the set (same as Preferences › Objects)
const ALWAYS_OBJECTS = new Set(["debit", "spring", "butter"]);

export function PhoneMenu({ id, name, light, tweaked, onChange, onReset }: { id: string; name: string; light?: boolean; tweaked: boolean; onChange: (p: Partial<UiPrefs>) => void; onReset: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  // what the phone shows now (its saved prefs, which the phone itself may also have changed)
  let p: UiPrefs | null = null;
  if (open) {
    try {
      p = normalizePrefs(JSON.parse(localStorage.getItem(`${UI_PREFS_KEY}@${id}`) ?? "null") ?? {});
    } catch {
      p = null;
    }
  }
  const always = ALWAYS_OBJECTS.has(id);
  const objectsOn = !!p && (always || p.objIcons === "on");

  return (
    <div ref={box} className="relative">
      <button
        aria-label={`${name} options`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`relative grid size-6 place-items-center rounded-full transition-colors ${
          light
            ? `hover:bg-black/5 hover:text-[#131517] ${open ? "bg-black/5 text-[#131517]" : "text-[#6f7174]"}`
            : `hover:bg-white/10 hover:text-white ${open ? "bg-white/10 text-white" : "text-[#939597]"}`
        }`}
      >
        <MoreHorizontal className="size-4" />
      </button>

      {open && p && (
        <div
          role="dialog"
          aria-label={`${name} options`}
          className="absolute top-8 left-1/2 z-40 flex max-h-[70vh] w-[300px] -translate-x-1/2 flex-col gap-4 overflow-y-auto rounded-2xl bg-[#1c1e20] p-4 text-left shadow-[inset_0_0_0_1px_#2c2e31,0_24px_60px_-12px_rgba(0,0,0,.7)]"
          style={{ scrollbarWidth: "none" }}
        >
          <Group label="Home layout">
            {LAYOUTS.map(([v, l]) => (
              <Chip key={v} on={p.homeLayout === v} onClick={() => onChange({ homeLayout: v })}>
                {l}
              </Chip>
            ))}
          </Group>
          <Group label="Pro card">
            {PRO.map(([v, l]) => (
              <Chip key={v} on={p.proCard === v} onClick={() => onChange({ proCard: v })}>
                {l}
              </Chip>
            ))}
          </Group>
          <Group label="Font">
            {UI_FONTS.map((f) => (
              <Chip key={f.id} on={p.font === f.id} onClick={() => onChange({ font: f.id })} style={{ fontFamily: f.css }}>
                {f.label}
              </Chip>
            ))}
          </Group>
          <Group label="Icons">
            {ICONS.map(([v, l]) => (
              <Chip key={v} on={p.icons === v} onClick={() => onChange({ icons: v })}>
                {l}
              </Chip>
            ))}
          </Group>
          {p.icons === "phosphor" && (
            <Group label="Weight">
              {WEIGHTS.map((w) => (
                <Chip key={w} on={p.iconWeight === w} onClick={() => onChange({ iconWeight: w })}>
                  <span className="capitalize">{w}</span>
                </Chip>
              ))}
            </Group>
          )}
          <Group label="Objects">
            {!always && (
              <Chip on={!objectsOn} onClick={() => onChange({ objIcons: "off" })}>
                Line icons
              </Chip>
            )}
            {OBJECTS.map(([v, l]) => (
              <Chip key={v} on={objectsOn && p.objects === v} onClick={() => onChange({ objects: v, objIcons: "on" })}>
                {l}
              </Chip>
            ))}
          </Group>
          <button
            onClick={onReset}
            disabled={!tweaked}
            className="flex h-8 items-center justify-center gap-1.5 rounded-full bg-[#25272a] text-[12px] font-medium text-white transition-colors hover:bg-[#2c2e31] disabled:opacity-40"
          >
            <RotateCcw className="size-3.5" /> Back to {name}&apos;s own
          </button>
        </div>
      )}
    </div>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[11px] font-semibold tracking-[0.08em] text-[#939597] uppercase">{label}</span>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  );
}

function Chip({ on, onClick, children, style }: { on: boolean; onClick: () => void; children: ReactNode; style?: React.CSSProperties }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      style={style}
      className={`h-7 rounded-full px-2.5 text-[12px] font-medium transition-colors ${on ? "bg-white text-[#131517]" : "bg-[#25272a] text-[#c9cacb] hover:text-white"}`}
    >
      {children}
    </button>
  );
}
