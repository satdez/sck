"use client";

import { haptic } from "@/lib/haptics";
import { Check } from "../icons";
import type { UiPrefs } from "../editor/prefs";
import type { UiPrefsApi } from "../editor/use-ui-prefs";

type Layout = UiPrefs["homeLayout"];

const LAYOUTS: { id: Layout; label: string; note: string }[] = [
  { id: "auto", label: "Theme's own", note: "What the theme was drawn with" },
  { id: "list", label: "List", note: "Two grouped lists" },
  { id: "ranked", label: "Ranked", note: "Your page first, add-ons last" },
  { id: "grid", label: "Grid", note: "Every tool the same size" },
  { id: "icons", label: "Icons", note: "A home screen of apps" },
];

/* a sketch of each layout, in the page's own colours: bars are cards, dots are icons */
const box = "rounded-[4px] bg-ui-sunken";
function Sketch({ id }: { id: Layout }) {
  if (id === "list")
    return (
      <div className="flex flex-col gap-1.5">
        {[2, 4].map((n, g) => (
          <div key={g} className={`${box} flex flex-col gap-1 p-1.5`}>
            {Array.from({ length: n }, (_, i) => (
              <span key={i} className="flex items-center gap-1">
                <span className="size-2 rounded-[2px] bg-ui-muted/50" />
                <span className="h-1 w-8 rounded-full bg-ui-muted/40" />
              </span>
            ))}
          </div>
        ))}
      </div>
    );
  if (id === "ranked")
    return (
      <div className="flex flex-col gap-1.5">
        <div className={`${box} relative h-9 p-1.5`}>
          <span className="block h-1.5 w-8 rounded-full bg-ui-muted/50" />
          <span className="absolute top-1.5 right-1.5 size-5 rounded-full bg-ui-muted/40" />
          <span className="absolute bottom-1.5 left-1.5 h-2 w-7 rounded-full bg-ui-accent" />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <span className={`${box} h-8`} />
          <span className={`${box} h-8`} />
        </div>
        <div className={`${box} grid h-5 grid-cols-3 place-items-center`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2 rounded-full bg-ui-muted/50" />
          ))}
        </div>
      </div>
    );
  if (id === "grid")
    return (
      <div className="grid grid-cols-3 gap-1.5">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className={`${box} relative h-10`}>
            <span className="absolute top-1.5 left-1.5 size-2.5 rounded-[3px] bg-ui-muted/50" />
          </span>
        ))}
      </div>
    );
  if (id === "icons")
    return (
      <div className={`${box} grid grid-cols-3 gap-x-1 gap-y-2 p-2`}>
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="flex flex-col items-center gap-0.5">
            <span className="relative size-5 rounded-[6px] bg-ui-muted/45">
              {i === 4 && <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-[#ff3b30]" />}
            </span>
            <span className="h-0.5 w-4 rounded-full bg-ui-muted/40" />
          </span>
        ))}
      </div>
    );
  return (
    <div className="grid h-full place-items-center rounded-[6px] border border-dashed border-ui-muted/40 text-[12px] font-semibold text-ui-muted">Auto</div>
  );
}

/** Preferences › Home layout: how Home lays out the kit, independent of the theme, so the two mix and match. */
export function LayoutPicker({ api }: { api: UiPrefsApi }) {
  const { prefs, set } = api;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="ui-eyebrow text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">Home layout</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {LAYOUTS.map((x) => {
          const on = prefs.homeLayout === x.id;
          return (
            <button
              key={x.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                haptic("pick");
                set("homeLayout", x.id);
              }}
              className={`ui-press flex flex-col gap-3 rounded-2xl bg-ui-panel p-3.5 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--ui-ink)]" : "shadow-[inset_0_0_0_1px_var(--ui-line)] hover:shadow-[inset_0_0_0_1px_var(--ui-ink)]"}`}
            >
              <span className="block h-[84px]">
                <Sketch id={x.id} />
              </span>
              <span className="flex flex-col">
                <span className="flex items-center justify-between text-[14px] font-semibold">
                  {x.label}
                  {on && <Check className="size-4" strokeWidth={2.4} />}
                </span>
                <span className="text-[12px] text-ui-muted">{x.note}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
