"use client";

import type { CSSProperties, ReactNode } from "react";
import { SheetTab, SHEET_TAB_OVERLAP } from "@/vivid/react/sheet-tab.jsx";
import { Guilloche } from "@/vivid/react/guilloche.jsx";
import { StageCoin } from "@/vivid/react/stage-coin.jsx";
import { FolderTabs } from "@/vivid/react/folder-tabs.jsx";

/**
 * Vivid (DESIGN.md 3.1): the top stage. A dark grain field bleeding to the screen edges, lit by a soft lime glow
 * rising under its asset on the right, so the copy on the left keeps full contrast. The same in light mode on
 * purpose (it's an object, like a card in a wallet). Follow it with <VSheet> so the page rises over it.
 */
export function VStage({ children, asset, guilloche, style }: { children: ReactNode; asset?: "coin" | ReactNode; guilloche?: boolean; style?: CSSProperties }) {
  return (
    <div
      className="v-hero v-aura v-aura-bleed j-lime sck-stage"
      style={{ paddingBottom: SHEET_TAB_OVERLAP + 16, "--aura-k": 0, "--bleed-fade": "0px", ...style } as CSSProperties}
    >
      <div className="stage-bg stage-bg-glow" aria-hidden />
      {guilloche && <Guilloche className="sck-guilloche" />}
      {asset && (
        <div className="sck-stage-asset" aria-hidden>
          {asset === "coin" ? <StageCoin /> : asset}
        </div>
      )}
      <div className="sck-stage-body">{children}</div>
    </div>
  );
}

/** The sheet edge after a stage: the glossy line that rises into a tab over the section title (DESIGN.md 3.1). */
export function VSheet({ title, aside }: { title: ReactNode; aside?: ReactNode }) {
  return (
    <div className="sck-sheet">
      <SheetTab aside={aside}>
        <h2 className="vk-edge-h">{title}</h2>
      </SheetTab>
    </div>
  );
}

export type VTab = { id: string; label: string; icon: string; hue?: "violet" | "pink" | "gold" | "lime" };
/** Folder tabs (DESIGN.md 3.3) over a tinted panel. icon: a full path (the neon set, /icons/neon/…) or a name in /icons/studio/sm. */
export function VTabs({ tabs, value, onChange, children }: { tabs: VTab[]; value: string; onChange: (id: string) => void; children: ReactNode }) {
  const hue = tabs.find((t) => t.id === value)?.hue ?? "violet";
  return (
    <div className="ft-scope sck-ft" data-hue={hue}>
      <FolderTabs value={value} onChange={onChange} tabs={tabs.map((t) => ({ id: t.id, label: t.label, icon: t.icon.startsWith("/") ? t.icon : `${process.env.NEXT_PUBLIC_BASE_PATH}/icons/studio/sm/${t.icon}.webp` }))} />
      <div className="ft-panel sck-ft-panel">{children}</div>
    </div>
  );
}
