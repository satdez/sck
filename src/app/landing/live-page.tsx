"use client";

import { useState, type ReactNode } from "react";
import { IPhoneFrame } from "@/components/editor/iphone-frame";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { SAMPLE } from "@/lib/sample";
import { getPreset, presetTheme, resolveTheme } from "@/lib/themes";

// a handful of looks that differ in layout as well as colour
const LOOKS = ["studio", "afterglow", "riso", "golden", "sticker"] as const;

/** The page chapter: copy and a look picker on one side, the real page in a phone on the other, re-themed live. */
export function LivePage({ children }: { children: ReactNode }) {
  const [look, setLook] = useState<string>("studio");
  const theme = presetTheme(getPreset(look));
  const { palette, dark } = resolveTheme(theme);
  // the panel behind the phone is the look's own deeper page tone: softened toward the sheet for light looks,
  // full depth for dark ones, so the phone always sits on a colour from its own page
  const stage = dark ? palette.bg2 : `color-mix(in oklab, ${palette.bg2} 78%, var(--s-bg))`;

  return (
    // phones: copy, phone, then the looks right under it (so a tap changes what's on screen); wide: copy and looks
    // stacked beside the phone
    <div className="grid gap-x-8 lg:grid-cols-[1fr_520px] lg:grid-rows-[1fr_auto_1fr]">
      <div className="max-lg:order-1 lg:col-start-1 lg:row-start-2">{children}</div>
      <div className="no-scrollbar -mx-5 mt-4 overflow-x-auto max-lg:order-3 px-5 sm:mx-0 sm:px-0 lg:col-start-1 lg:row-start-3 lg:mt-9">
        <div role="radiogroup" aria-label="Try a look" className="flex w-max items-center gap-1.5 sm:w-auto sm:flex-wrap lg:gap-1">
          {LOOKS.map((id) => {
            const p = getPreset(id);
            const pal = resolveTheme(presetTheme(p)).palette;
            const on = id === look;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setLook(id)}
                className="ui-press lp-look inline-flex h-10 items-center gap-1.5 rounded-full pr-3 pl-1.5 text-[14px] font-semibold"
              >
                {/* the look's page colour, its accent as a dot */}
                <span className="grid size-7 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]" style={{ background: pal.bg }}>
                  <span className="size-2.5 rounded-full" style={{ background: pal.accent }} />
                </span>
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* the phone runs off the panel's foot */}
      <div
        style={{ backgroundColor: stage }}
        className="lp-stage relative mt-10 h-[500px] overflow-hidden rounded-[28px] max-lg:order-2 sm:h-[600px] sm:rounded-[32px] lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0">
        <div className="lp-live-phone absolute top-12 left-1/2 h-[700px] w-[340px] -translate-x-1/2 sm:h-[760px] sm:w-[372px]">
          <IPhoneFrame barBg={palette.bg} barInk={palette.ink} still>
            <PortfolioView key={look} portfolio={{ ...SAMPLE, theme }} className="min-h-full" />
          </IPhoneFrame>
        </div>
      </div>
    </div>
  );
}
