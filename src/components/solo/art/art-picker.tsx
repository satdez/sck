"use client";

import type { ReactNode } from "react";
import { haptic } from "@/lib/haptics";
import type { UiPrefsApi } from "../../editor/use-ui-prefs";
import { Burst } from "./burst";
import { Contour } from "./contour";
import { ShaderArt } from "./shader-art";

/** Preferences › Art: one switch for the whole layer, and a live sample of each piece. */
export function ArtPicker({ api }: { api: UiPrefsApi }) {
  const { prefs, set } = api;
  const on = prefs.art === "on";

  const tiles: { name: string; art: ReactNode; host?: string }[] = [
    { name: "Ribbons", art: <ShaderArt kind="ribbons" className="absolute inset-0 size-full" /> },
    { name: "Spectrum", art: <ShaderArt kind="spectrum" className="absolute inset-0 size-full" /> },
    { name: "Fluted glass", art: <ShaderArt kind="reeded" className="absolute inset-0 size-full" /> },
    { name: "Prism", art: <ShaderArt kind="prism" className="absolute inset-0 size-full" /> },
    {
      name: "Burst",
      host: "burst-host",
      art: (
        <span className="absolute inset-0 grid place-items-center bg-ui-sunken">
          <Burst className="h-[86%] w-[86%]" />
        </span>
      ),
    },
    {
      name: "Contours",
      art: (
        <span className="absolute inset-0 bg-[#050505]">
          <Contour hue="rose" className="contour-lg absolute top-[12%] left-[8%] h-[48%] w-[24%] rounded-[14px]" />
          <Contour hue="moss" className="contour-lg absolute top-[12%] right-[8%] h-[40%] w-[30%] rounded-[12px]" />
          <Contour hue="ember" className="contour-lg absolute top-[30%] left-[38%] h-[44%] w-[22%] rounded-[12px]" />
          <Contour hue="ocean" className="contour-lg absolute bottom-[10%] left-[8%] h-[22%] w-[26%] rounded-[10px]" />
          <Contour hue="dusk" className="contour-lg absolute right-[8%] bottom-[10%] h-[20%] w-[46%] rounded-[10px]" />
        </span>
      ),
    },
  ];

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="ui-eyebrow text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">Art</h2>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Art"
          onClick={() => {
            haptic("pick");
            set("art", on ? "off" : "on");
          }}
          className={`ui-press relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200 ${on ? "bg-ui-ink" : "bg-ui-line"}`}
        >
          <span
            className="absolute top-0.5 left-0.5 size-5 rounded-full bg-ui-panel shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-transform duration-200"
            style={{ transform: on ? "translateX(16px)" : "none", transitionTimingFunction: "var(--ease-out)" }}
          />
        </button>
      </div>
      <div className={`grid grid-cols-2 gap-3 transition-[opacity,filter] duration-300 sm:grid-cols-3 ${on ? "" : "opacity-50 grayscale"}`}>
        {tiles.map((t) => (
          <div key={t.name} className={`group ${t.host ?? ""} flex flex-col gap-2.5 rounded-2xl bg-ui-panel p-2.5 shadow-[inset_0_0_0_1px_var(--ui-line)]`}>
            {/* concentric: inner radius = the card's radius − its 10px padding */}
            <span className="relative aspect-[4/3] overflow-hidden rounded-[max(2px,calc(var(--ui-r-l)-10px))] bg-ui-sunken shadow-[0_0_0_1px_var(--ui-line)]">{t.art}</span>
            <span className="px-0.5 pb-0.5 text-[14px] font-semibold">{t.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
