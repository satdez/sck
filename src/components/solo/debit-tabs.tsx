"use client";

import Link from "next/link";
import { Obj3D, type Obj } from "./debit-ui";

export type DebitTab = { href: string; label: string; obj: Obj; badge?: number; active: boolean; anim?: string };

/**
 * Debit on phones (creator): the same tabs as every theme, drawn in Debit's materials. A black bar under a page
 * that ends in rounded corners, tracked caps labels, and 3D objects in brushed-metal greyscale that light up when active.
 */
export function DebitTabs({ tabs }: { tabs: DebitTab[] }) {
  return (
    <nav aria-label="Sections" className="kb-hide debit-tabs fixed inset-x-0 bottom-0 z-30 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="relative z-[1] mx-auto flex h-16 max-w-md items-stretch px-1">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.active ? "page" : undefined}
            className="debit-tab relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1.5"
          >
            <span className="relative">
              {/* the key swap remounts the icon, so its little move replays each time the tab turns active */}
              <span key={t.active ? "on" : "off"} data-anim={t.active ? t.anim ?? "pop" : undefined} className="tab-ico block">
                <Obj3D name={t.obj} size={28} metal />
              </span>
              {!!t.badge && <span className="absolute -top-1 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#ee4d37] px-1 text-[9.5px] font-bold text-white">{t.badge}</span>}
            </span>
            <span className="text-[9.5px] font-semibold tracking-[0.14em] uppercase">{t.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
