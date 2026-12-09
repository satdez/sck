"use client";

import { haptic } from "@/lib/haptics";
import { Check } from "../icons";
import type { UiPrefs } from "../editor/prefs";
import type { UiPrefsApi } from "../editor/use-ui-prefs";

type Style = UiPrefs["proCard"];

const STYLES: { id: Style; label: string; note: string }[] = [
  { id: "auto", label: "Theme's own", note: "What the theme was drawn with" },
  { id: "night", label: "Night", note: "A dark card with the perks" },
  { id: "block", label: "Block", note: "Your accent, loud" },
  { id: "ticket", label: "Ticket", note: "A coupon with a stub" },
  { id: "strip", label: "Strip", note: "One slim row" },
  { id: "quiet", label: "Quiet", note: "Plain, perks as chips" },
];

/* a sketch of each style, in the page's own colours (as Home layout's) */
const line = (w: string, c = "bg-ui-muted/40") => <span className={`block h-1 rounded-full ${c} ${w}`} />;
function Sketch({ id }: { id: Style }) {
  if (id === "night")
    return (
      <div className="flex h-full flex-col gap-1.5 rounded-[6px] bg-[#0b0b0b] p-2">
        {line("w-14", "bg-white/70")}
        {line("w-10", "bg-white/70")}
        <span className="mt-0.5 flex flex-col gap-1">
          {line("w-12", "bg-white/30")}
          {line("w-10", "bg-white/30")}
        </span>
        <span className="mt-auto h-2.5 w-9 rounded-[3px] bg-ui-brand" />
      </div>
    );
  if (id === "block")
    return (
      <div className="flex h-full flex-col gap-1.5 rounded-[6px] bg-ui-accent p-2">
        <span className="block h-2 w-14 rounded-full bg-[var(--ui-accent-ink)] opacity-80" />
        <span className="block h-2 w-10 rounded-full bg-[var(--ui-accent-ink)] opacity-80" />
        <span className="mt-auto h-3 w-10 rounded-[3px] bg-[var(--ui-accent-ink)]" />
      </div>
    );
  if (id === "ticket")
    return (
      <div className="pro-ticket flex h-full overflow-hidden rounded-[6px] bg-ui-sunken [--cut:21px] [--notch:4px]">
        <span className="w-5 shrink-0 bg-ui-accent" />
        <span className="w-0 border-l border-dashed border-ui-muted/50" />
        <span className="flex flex-1 flex-col gap-1 p-1.5">
          {line("w-12")}
          {line("w-8")}
          <span className="mt-auto h-2.5 w-7 rounded-full bg-ui-ink/80" />
        </span>
      </div>
    );
  if (id === "strip")
    return (
      <div className="flex h-full flex-col justify-center">
        <span className="flex items-center gap-1.5 rounded-[6px] bg-ui-sunken p-1.5">
          <span className="size-4 shrink-0 rounded-full bg-ui-accent" />
          <span className="flex flex-1 flex-col gap-1">
            {line("w-14")}
            {line("w-9")}
          </span>
          <span className="size-3.5 shrink-0 rounded-full bg-ui-muted/30" />
        </span>
      </div>
    );
  if (id === "quiet")
    return (
      <div className="flex h-full flex-col gap-1.5 rounded-[6px] bg-ui-sunken p-2">
        {line("w-14")}
        <span className="flex flex-wrap gap-1">
          <span className="h-2 w-7 rounded-full bg-ui-muted/25" />
          <span className="h-2 w-9 rounded-full bg-ui-muted/25" />
          <span className="h-2 w-6 rounded-full bg-ui-muted/25" />
        </span>
        <span className="mt-auto">{line("w-6", "bg-ui-ink/70")}</span>
      </div>
    );
  return <div className="grid h-full place-items-center rounded-[6px] border border-dashed border-ui-muted/40 text-[12px] font-semibold text-ui-muted">Auto</div>;
}

/** Preferences › Pro card: how Home's Pro card is built, independent of the theme. */
export function ProCardPicker({ api }: { api: UiPrefsApi }) {
  const { prefs, set } = api;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="ui-eyebrow text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">Pro card</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STYLES.map((x) => {
          const on = prefs.proCard === x.id;
          return (
            <button
              key={x.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                haptic("pick");
                set("proCard", x.id);
              }}
              className={`ui-press flex flex-col gap-3 rounded-2xl bg-ui-panel p-3.5 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--ui-ink)]" : "shadow-[inset_0_0_0_1px_var(--ui-line)] hover:shadow-[inset_0_0_0_1px_var(--ui-ink)]"}`}
            >
              <span className="block h-[72px]">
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
