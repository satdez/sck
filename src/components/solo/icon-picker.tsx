"use client";

import { haptic } from "@/lib/haptics";
import { Check, IconSample, type IconSet, type IconWeight } from "../icons";
import type { UiPrefs } from "../editor/prefs";
import type { UiPrefsApi } from "../editor/use-ui-prefs";
import { objSrc, type Obj } from "./debit-ui";

const SETS: { id: IconSet; label: string }[] = [
  { id: "lucide", label: "Lucide" },
  { id: "phosphor", label: "Phosphor" },
  { id: "iconoir", label: "Iconoir" },
];

const OBJECT_SETS: { id: UiPrefs["objects"]; label: string }[] = [
  { id: "flat", label: "Flat" },
  { id: "brand3d", label: "Brand 3D" },
  { id: "brandspot", label: "Brand spot" },
  { id: "candy", label: "Candy" },
  { id: "spot", label: "Spot" },
  { id: "pop", label: "Pop" },
];
/** each card previews the same five objects */
const OBJECT_SAMPLE: Obj[] = ["house", "inbox-tray", "shopping-bags", "high-voltage", "hot-beverage"];

const WEIGHTS: IconWeight[] = ["thin", "light", "regular", "bold", "fill", "duotone"];

/** Icon pack for the app chrome: each card draws the same six icons in that pack. */
export function IconPicker({ api }: { api: UiPrefsApi }) {
  const { prefs, set, patch } = api;
  const debit = prefs.skin === "debit";
  const objectsOn = debit || prefs.objIcons === "on";
  return (
    <section className="flex flex-col gap-3">
      <h2 className="ui-eyebrow text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">Icons</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {SETS.map((x) => {
          const on = prefs.icons === x.id;
          return (
            <button
              key={x.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                haptic("pick");
                set("icons", x.id);
              }}
              className={`ui-press flex flex-col gap-3 rounded-2xl bg-ui-panel p-4 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--ui-ink)]" : "shadow-[inset_0_0_0_1px_var(--ui-line)] hover:shadow-[inset_0_0_0_1px_var(--ui-ink)]"}`}
            >
              <IconSample set={x.id} weight={x.id === "phosphor" ? prefs.iconWeight : "regular"} />
              <span className="flex items-center justify-between text-[14px] font-semibold">
                {x.label}
                {on && <Check className="size-4" strokeWidth={2.4} />}
              </span>
            </button>
          );
        })}
      </div>
      {prefs.icons === "phosphor" && (
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Phosphor weight">
          {WEIGHTS.map((w) => {
            const on = prefs.iconWeight === w;
            return (
              <button
                key={w}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set("iconWeight", w)}
                className={`ui-press h-9 rounded-full px-3.5 text-[13px] font-medium capitalize ${on ? "bg-ui-ink text-ui-bg" : "bg-ui-panel text-ui-muted shadow-[inset_0_0_0_1px_var(--ui-line)] hover:text-ui-ink"}`}
              >
                {w}
              </button>
            );
          })}
        </div>
      )}

      {/* 3D objects in place of line icons on the kit tools, chips and tiles. Debit always draws them, so it only
          picks the set; every other theme can also keep its line icons */}
      <h2 className="ui-eyebrow mt-5 text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">Objects</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {!debit && (
          <button
            type="button"
            aria-pressed={!objectsOn}
            onClick={() => {
              haptic("pick");
              set("objIcons", "off");
            }}
            className={`ui-press flex flex-col gap-3 rounded-2xl bg-ui-panel p-4 text-left ${!objectsOn ? "shadow-[inset_0_0_0_2px_var(--ui-ink)]" : "shadow-[inset_0_0_0_1px_var(--ui-line)] hover:shadow-[inset_0_0_0_1px_var(--ui-ink)]"}`}
          >
            <IconSample set={prefs.icons} weight={prefs.icons === "phosphor" ? prefs.iconWeight : "regular"} />
            <span className="flex items-center justify-between text-[14px] font-semibold">
              Line icons
              {!objectsOn && <Check className="size-4" strokeWidth={2.4} />}
            </span>
          </button>
        )}
        {OBJECT_SETS.map((x) => {
          const on = objectsOn && prefs.objects === x.id;
          return (
            <button
              key={x.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                haptic("pick");
                patch({ objects: x.id, objIcons: "on" });
              }}
              className={`ui-press flex flex-col gap-3 rounded-2xl bg-ui-panel p-4 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--ui-ink)]" : "shadow-[inset_0_0_0_1px_var(--ui-line)] hover:shadow-[inset_0_0_0_1px_var(--ui-ink)]"}`}
            >
              <span className="flex items-center gap-2.5">
                {OBJECT_SAMPLE.map((o) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={o} src={objSrc(o, x.id)} alt="" className="size-7 object-contain" />
                ))}
              </span>
              <span className="flex items-center justify-between text-[14px] font-semibold">
                {x.label}
                {on && <Check className="size-4" strokeWidth={2.4} />}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
