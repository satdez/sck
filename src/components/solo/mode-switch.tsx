"use client";

import { motion } from "motion/react";
import { haptic } from "@/lib/haptics";
import { Moon, Sun } from "@/components/icons";
import { setUiMode, useDark } from "./skins";

/** Light / dark, right on Home: a two-key toggle whose thumb slides to the current mode (same build as Segmented). */
export function ModeSwitch() {
  const dark = useDark();
  const opts = [
    { d: false, label: "Light", Icon: Sun },
    { d: true, label: "Dark", Icon: Moon },
  ];
  return (
    <div role="radiogroup" aria-label="Appearance" className="ui-seg relative flex shrink-0 rounded-xl bg-ui-sunken p-1">
      {opts.map(({ d, label, Icon }) => {
        const on = dark === d;
        return (
          <button
            key={label}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={label}
            title={label}
            onClick={() => {
              if (on) return;
              haptic("pick");
              setUiMode(d ? "dark" : "light");
            }}
            className={`relative grid size-9 place-items-center rounded-lg transition-colors duration-150 ${on ? "text-ui-ink" : "text-ui-muted hover:text-ui-ink"}`}
          >
            {on && (
              <motion.span
                layoutId="mode-thumb"
                className="ui-seg-thumb absolute inset-0 rounded-lg bg-ui-panel shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--ui-line)]"
                transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              />
            )}
            <Icon className="relative size-[18px]" />
          </button>
        );
      })}
    </div>
  );
}
