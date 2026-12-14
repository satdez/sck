"use client";

import { haptic } from "@/lib/haptics";
import { Check } from "../icons";
import type { UiPrefs } from "../editor/prefs";
import type { UiPrefsApi } from "../editor/use-ui-prefs";
import { LOOKS, skinArt, SKINS, skinTokens, type Skin } from "./skins";

const DEBIT_BUTTONS: { id: UiPrefs["debitButton"]; label: string }[] = [
  { id: "edge", label: "Edge" },
  { id: "pill", label: "Pill" },
  { id: "mono", label: "Mono" },
  { id: "solo", label: "Solo green" },
];

/** A small drawing of each theme's layout: where navigation lives and the kind of surfaces it uses. */
function SkinArt({ s, palette }: { s: Skin; palette?: string }) {
  const a = skinArt(s, palette);
  const radius = s.id === "vault" ? 1 : s.id === "fluid" || s.id === "glass" || s.id === "spring" || s.id === "butter" ? 8 : s.id === "invite" || s.id === "debit" ? 6 : 4;
  const bar = (w: string, o = 0.18) => <span className="block h-1.5 rounded-full" style={{ width: w, background: a.ink, opacity: o }} />;
  const card = (rows: [string, number][]) => (
    <span
      className="flex flex-col gap-1 p-1.5"
      style={{
        background: s.id === "glass" ? "rgb(255 255 255/.06)" : a.panel,
        borderRadius: radius,
        border: s.id === "fluid" || s.id === "spring" || s.id === "butter" ? "none" : `1px solid ${a.line}`,
        boxShadow: s.id === "fluid" ? "0 4px 10px -4px rgb(0 0 0/.18)" : undefined,
      }}
    >
      {rows.map(([w, o], i) => (
        <span key={i}>{bar(w, o)}</span>
      ))}
    </span>
  );
  const body = (
    <span className="flex min-w-0 flex-1 flex-col gap-1.5 p-2">
      {card([
        ["55%", 0.35],
        ["80%", 0.12],
      ])}
      {card([
        ["70%", 0.2],
        ["45%", 0.1],
      ])}
    </span>
  );

  return (
    <span
      className="relative flex h-[104px] overflow-hidden rounded-[10px] shadow-[0_0_0_1px_var(--ui-line)]"
      style={{
        background:
          s.id === "glass"
            ? `radial-gradient(60% 60% at 0% 0%, rgb(255 255 255/.07), transparent 70%), radial-gradient(50% 55% at 100% 10%, rgb(255 255 255/.05), transparent 70%), radial-gradient(55% 55% at 100% 100%, rgb(255 255 255/.04), transparent 70%), radial-gradient(60% 60% at 0% 100%, rgb(255 255 255/.06), transparent 70%), ${a.bg}`
            : s.id === "invite"
              ? `radial-gradient(70% 60% at 50% 0%, color-mix(in oklab, ${skinTokens(s.id, true, palette)["--glow"]} 20%, transparent), transparent 70%), ${a.bg}`
              : a.bg,
      }}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        {s.frame === "bar" ? (
          <span className="flex h-4 items-center gap-1.5 px-2" style={{ background: a.panel, borderBottom: `1px solid ${a.line}` }}>
            <span className="block h-1.5 w-5 rounded-full" style={{ background: a.brand }} />
            {s.nav !== "pill" ? (
              <span className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="block h-[3px] w-3" style={{ background: a.ink, opacity: i ? 0.3 : 0.9 }} />
                ))}
              </span>
            ) : (
              <span className="flex gap-0.5 rounded-[3px] p-[1.5px]" style={{ background: a.line }}>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="block h-2 w-4 rounded-[2px]" style={{ background: i ? "transparent" : a.panel }} />
                ))}
              </span>
            )}
          </span>
        ) : (
          <span className="h-2" />
        )}
        {body}
        {/* Debit: a black tab bar under a page with rounded bottom corners */}
        {s.id === "debit" && (
          <span className="relative mt-auto flex h-4 shrink-0 items-center justify-around bg-black px-2">
            <span className="absolute inset-x-0 -top-2 h-2 rounded-b-[8px]" style={{ background: a.bg }} />
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="size-1.5 rounded-[2px] bg-white" style={{ opacity: i ? 0.3 : 0.9 }} />
            ))}
          </span>
        )}
        {/* Spring: a glass capsule floating over the page, its lens on the first tab, Edit as a separate circle */}
        {s.frame === "float" && (
          <span className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-1">
            <span className="flex items-center gap-0.5 rounded-full p-[2px]" style={{ background: a.panel, boxShadow: "0 3px 8px -2px rgb(0 0 0/.18), 0 0 0 .5px rgb(0 0 0/.06)" }}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="grid h-2.5 w-4 place-items-center rounded-full" style={{ background: i ? "transparent" : `color-mix(in oklab, ${a.ink} 8%, transparent)` }}>
                  <span className="size-1 rounded-full" style={{ background: i ? a.ink : a.accent, opacity: i ? 0.35 : 1 }} />
                </span>
              ))}
            </span>
            <span className="size-[14px] rounded-full" style={{ background: a.panel, boxShadow: "0 3px 8px -2px rgb(0 0 0/.18), 0 0 0 .5px rgb(0 0 0/.06)" }} />
          </span>
        )}
        {s.frame === "dock" && (
          <span className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full p-[3px]" style={{ background: a.panel, boxShadow: "0 3px 8px -2px rgb(0 0 0/.25)" }}>
            <span className="block h-2.5 w-7 rounded-full" style={{ background: a.ink }} />
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2.5 rounded-full" style={{ background: a.ink, opacity: 0.15 }} />
            ))}
          </span>
        )}
      </span>
    </span>
  );
}

export function SkinPicker({ api }: { api: UiPrefsApi }) {
  const { prefs, patch } = api;
  const current = SKINS.find((s) => s.id === prefs.skin) ?? SKINS[0];

  return (
    <section className="flex flex-col gap-3">
      <h2 className="ui-eyebrow text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">Theme</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {LOOKS.map((l) => SKINS.find((x) => x.id === l.id)!).map((s) => {
          const on = s.id === current.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                haptic("pick");
                // the theme brings its own mode, tone, type, corners and icons; fine-tune below
                patch({ ...s.prefs, skin: s.id, palette: "" });
              }}
              className={`ui-press relative flex flex-col gap-2.5 rounded-2xl bg-ui-panel p-2.5 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--ui-ink)]" : "shadow-[inset_0_0_0_1px_var(--ui-line)] hover:shadow-[inset_0_0_0_1px_var(--ui-ink)]"}`}
            >
              <SkinArt s={s} palette={on ? prefs.palette : undefined} />
              <span className="flex items-center justify-between gap-2 px-0.5 pb-0.5 text-[14px] font-semibold">
                {LOOKS.find((l) => l.id === s.id)?.label ?? s.name}
                {on && <Check className="size-4 shrink-0" strokeWidth={2.4} />}
              </span>
            </button>
          );
        })}
      </div>

      {/* Debit's money button: each card draws the real button in that style */}
      {current.id === "debit" && (
        <>
          <h2 className="ui-eyebrow mt-5 text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">Buttons</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {DEBIT_BUTTONS.map((b) => {
              const on = prefs.debitButton === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    haptic("pick");
                    patch({ debitButton: b.id });
                  }}
                  className={`ui-press flex flex-col gap-4 rounded-2xl bg-ui-panel p-4 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--ui-ink)]" : "shadow-[inset_0_0_0_1px_var(--ui-line)] hover:shadow-[inset_0_0_0_1px_var(--ui-ink)]"}`}
                >
                  <span className="grid h-16 place-items-center">
                    <span className={`db-btn db-${b.id} pointer-events-none inline-flex h-10 items-center px-5 text-[14px] font-semibold whitespace-nowrap`}>Withdraw</span>
                  </span>
                  <span className="flex items-center justify-between text-[14px] font-semibold">
                    {b.label}
                    {on && <Check className="size-4" strokeWidth={2.4} />}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
