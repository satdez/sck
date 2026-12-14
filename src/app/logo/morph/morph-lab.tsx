"use client";

import { useState } from "react";
import { SckLogoMorph } from "@/components/sck-logo-morph";

/** Lab for the SCK logo morph: watch the loop, or pause and scrub letter -> object by hand. */
export function MorphLab({ start }: { start?: number }) {
  const [playing, setPlaying] = useState(start === undefined);
  const [p, setP] = useState(start ?? 0);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 bg-[#0a0a0b] px-6 py-12 text-[#f5f5f3]">
      <SckLogoMorph progress={playing ? undefined : p} className="w-full max-w-[720px]" />

      <div className="flex w-full max-w-[420px] flex-col gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            className="rounded-full bg-[#f5f5f3] px-5 py-2 text-sm font-semibold text-[#0a0a0b] active:scale-95"
          >
            {playing ? "Pause" : "Play loop"}
          </button>
          <span className="text-sm text-[#a1a1a6]">{playing ? "Looping" : `Scrub: ${Math.round(p * 100)}%`}</span>
        </div>
        <label className="flex flex-col gap-2 text-sm text-[#a1a1a6]">
          <span className="flex justify-between">
            <span>SCK</span>
            <span>ball · ball · cube</span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={p}
            onChange={(e) => {
              setPlaying(false);
              setP(Number(e.target.value));
            }}
            className="w-full accent-[#ff3d9a]"
          />
        </label>
      </div>

      <div className="flex items-center gap-8 rounded-2xl bg-[#1a1a1c] px-6 py-4">
        <span className="text-xs text-[#a1a1a6]">Header size</span>
        <SckLogoMorph className="h-[22px] w-auto" />
      </div>
    </main>
  );
}
