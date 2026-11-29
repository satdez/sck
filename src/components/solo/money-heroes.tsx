"use client";

import { Lock } from "@/components/icons";
import { useEffect, useRef } from "react";
import { inr } from "@/lib/solo/money";
import { RAIL } from "@/lib/solo/stages";
import type { Stage } from "@/lib/solo/types";
import type { HomeHero } from "./skins";
import { Mosaic } from "./mosaic";

/**
 * The money view at the top of Payouts, one per app theme: a premium card (Vault), one big number (Fluid),
 * a ledger + pipeline (Precision). Studio keeps the plain summary cards.
 */

export interface HeroData {
  paid: number;
  escrow: number;
  active: number;
  payoutTo: string;
  stages: Partial<Record<Stage, number>>;
}

/** Money counts up once on arrival (ease-out, ~0.9s). Instant for reduced motion. */
function CountUp({
  value,
  format = inr,
}: {
  value: number;
  format?: (n: number) => string;
}) {
  // writes the DOM directly each frame (no re-render per frame); React owns the final value
  const el = useRef<HTMLSpanElement>(null);
  const done = useRef(false);
  useEffect(() => {
    const node = el.current;
    if (!node || done.current) return;
    done.current = true;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.uiMotion === "reduced"
    )
      return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 900);
      node.textContent = format(Math.round(value * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    node.textContent = format(0);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      node.textContent = format(value);
    };
  }, [value, format]);
  return (
    <span ref={el} className="tabular-nums">
      {format(value)}
    </span>
  );
}

/* ───────── Vault (CRED / NeoPOP) ───────── */

function VaultHero({ d }: { d: HeroData }) {
  const total = d.paid + d.escrow || 1;
  return (
    <div className="vault-card relative overflow-hidden border border-ui-line bg-ui-panel p-5 sm:p-7">
      {/* the living mosaic: a band on top on phones, the right side on wider screens; fades out before the text */}
      <Mosaic className="absolute inset-x-0 top-0 h-24 w-full [mask-image:linear-gradient(180deg,#000_40%,transparent)] sm:inset-y-0 sm:right-0 sm:left-auto sm:h-full sm:w-[58%] sm:[mask-image:linear-gradient(90deg,transparent,#000_45%)]" />
      <div className="relative max-w-[min(100%,360px)] pt-20 sm:pt-0">
        <p className="display font-heading text-[clamp(2.6rem,9vw,4.4rem)] leading-none tracking-[-0.02em]">
          <CountUp value={d.paid} />
        </p>
        {/* paid (solid) against held in escrow (moving hatch), to scale */}
        <div className="mt-5 flex h-1.5 w-full gap-[3px]" aria-hidden>
          <span className="bar-fill h-full bg-ui-ink" style={{ flex: d.paid / total }} />
          <span className="escrow-hatch bar-fill h-full" style={{ flex: d.escrow / total, ["--i" as string]: 3 }} />
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ui-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="escrow-hatch inline-block size-2.5" aria-hidden /> {inr(d.escrow)} in escrow
          </span>
          <span className="font-mono">{d.payoutTo}</span>
        </p>
      </div>
    </div>
  );
}

/* ───────── Fluid (Family) ───────── */

function FluidHero({ d }: { d: HeroData }) {
  return (
    <div className="flex flex-col items-center gap-3 pt-2 text-center sm:pt-6">
      <p className="font-heading text-[clamp(3rem,13vw,5.2rem)] leading-[0.95] font-semibold tracking-[-0.045em]">
        <CountUp value={d.paid} />
      </p>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ui-panel px-3 py-1.5 text-[13px] font-semibold shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
        <Lock className="size-3.5 text-ui-muted" />
        {inr(d.escrow)} on the way
      </span>
    </div>
  );
}

/* ───────── Precision (Linear / Vercel) ───────── */

function ConsoleHero({ d }: { d: HeroData }) {
  const segs = RAIL.map((r) => ({ ...r, n: d.stages[r.key] ?? 0 })).filter(
    (r) => r.n > 0,
  );
  const total = segs.reduce((n, s) => n + s.n, 0) || 1;
  const shade = (i: number) =>
    `color-mix(in oklab, var(--ui-accent) ${100 - i * 13}%, var(--ui-sunken))`;
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 divide-ui-line overflow-hidden rounded-[var(--ui-r)] border border-ui-line bg-ui-panel sm:grid-cols-4 sm:divide-x">
        {[
          ["Settled", inr(d.paid)],
          ["Escrow", inr(d.escrow)],
          ["Active", String(d.active)],
          ["To", d.payoutTo],
        ].map(([k, v]) => (
          <div
            key={k}
            className="min-w-0 border-ui-line px-4 py-3 max-sm:odd:border-r max-sm:[&:nth-child(-n+2)]:border-b"
          >
            <p className="font-mono text-[11px] text-ui-muted">{k}</p>
            <p className="mt-1 truncate font-mono text-[18px] font-medium tabular-nums">
              {v}
            </p>
          </div>
        ))}
      </div>
      {segs.length > 0 && (
        <div className="rounded-[var(--ui-r)] border border-ui-line bg-ui-panel p-4">
          <div className="flex h-2 gap-0.5 overflow-hidden rounded-full">
            {segs.map((s, i) => (
              <span
                key={s.key}
                className="bar-fill h-full"
                style={{
                  flex: s.n / total,
                  background: shade(i),
                  ["--i" as string]: i,
                }}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {segs.map((s, i) => (
              <span
                key={s.key}
                className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-ui-muted"
              >
                <span
                  className="size-2 rounded-sm"
                  style={{ background: shade(i) }}
                />
                {s.label.toLowerCase()}{" "}
                <span className="text-ui-ink tabular-nums">{s.n}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function SkinHero({
  kind,
  d,
}: {
  kind: Exclude<HomeHero, "today">;
  d: HeroData;
}) {
  if (kind === "vault") return <VaultHero d={d} />;
  if (kind === "focus") return <FluidHero d={d} />;
  return <ConsoleHero d={d} />;
}
