"use client";

import { haptic } from "@/lib/haptics";
import { Check } from "../icons";
import type { UiPrefsApi } from "../editor/use-ui-prefs";
import { toneById, toneTokens } from "../editor/prefs";
import { palettesFor, skinArt, SKINS, skinTokens, type Skin } from "./skins";

/** A small drawing of each theme's layout: where navigation lives and the kind of surfaces it uses. */
function SkinArt({ s, palette }: { s: Skin; palette?: string }) {
  const a = skinArt(s, palette);
  const radius = s.id === "vault" ? 1 : s.id === "fluid" || s.id === "glass" ? 8 : s.id === "invite" ? 6 : 4;
  const bar = (w: string, o = 0.18) => <span className="block h-1.5 rounded-full" style={{ width: w, background: a.ink, opacity: o }} />;
  const card = (rows: [string, number][]) => (
    <span
      className="flex flex-col gap-1 p-1.5"
      style={{
        background: s.id === "glass" ? "rgb(255 255 255/.06)" : a.panel,
        borderRadius: radius,
        border: s.id === "fluid" ? "none" : `1px solid ${a.line}`,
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
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {SKINS.map((s) => {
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
                {s.name}
                {on && <Check className="size-4 shrink-0" strokeWidth={2.4} />}
              </span>
            </button>
          );
        })}
      </div>
      <PalettePicker api={api} skin={current} />
    </section>
  );
}

/** Colour variations of the chosen theme. Each chip shows the page, a card on it and the accent, in the current mode. */
function PalettePicker({ api, skin }: { api: UiPrefsApi; skin: Skin }) {
  const { prefs, patch, dark } = api;
  const list = palettesFor(skin.id);
  const current = list.find((p) => p.id === prefs.palette) ?? list[0];

  return (
    <div className="flex flex-col gap-2 pt-1">
      <h3 className="text-[13px] font-medium text-ui-muted">
        {skin.name} palette
      </h3>
      <div role="radiogroup" aria-label={`${skin.name} palette`} className="flex flex-wrap gap-2">
        {list.map((p, i) => {
          const on = p.id === current.id;
          const base = toneTokens(toneById(skin.prefs.tone ?? "solo"), dark, skin.prefs.accent ?? null);
          const t = { ...base, ...skinTokens(skin.id, dark, p.id, base) };
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                haptic("pick");
                patch({ palette: i === 0 ? "" : p.id });
              }}
              className={`ui-press flex items-center gap-2.5 rounded-[14px] bg-ui-panel py-1.5 pr-3.5 pl-1.5 text-[13px] font-semibold ${on ? "shadow-[inset_0_0_0_2px_var(--ui-ink)]" : "shadow-[inset_0_0_0_1px_var(--ui-line)] hover:shadow-[inset_0_0_0_1px_var(--ui-ink)]"}`}
            >
              {/* page → card → accent, nested so the swatch reads like the theme itself */}
              <span
                aria-hidden
                className="relative flex size-8 items-end justify-end overflow-hidden rounded-[9px] p-1"
                style={{ background: t["--ui-bg"], boxShadow: `inset 0 0 0 1px ${t["--ui-line"]}` }}
              >
                <span className="absolute top-1 left-1 h-3 w-4 rounded-[3px]" style={{ background: t["--ui-panel"], boxShadow: `0 0 0 1px ${t["--ui-line"]}` }} />
                <span className="relative size-3 rounded-full" style={{ background: t["--ui-accent"], boxShadow: `0 0 0 1.5px ${t["--ui-bg"]}` }} />
              </span>
              {p.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
