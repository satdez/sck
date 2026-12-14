"use client";

import { Landmark, Lock, Wallet, Zap } from "@/components/icons";
import { useEffect, useRef, useState } from "react";
import { inr } from "@/lib/solo/money";
import { RAIL } from "@/lib/solo/stages";
import type { Stage } from "@/lib/solo/types";
import type { HomeHero } from "./skins";
import { Mosaic } from "./mosaic";
import { NumberRoll, useBloomOnce } from "./vivid-motion";
import { VSheet, VStage } from "./vivid-stage";
import { Obj3D } from "./debit-ui";
import { UpiMark } from "@/vivid/react/upi-mark.jsx";

/**
 * The money view at the top of Payouts, one per app theme: a premium card (Vault), one big number (Fluid),
 * a 2×2 grid (Glass), an invite card (Invite). Studio keeps the plain summary cards.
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

/* ───────── Debit (CRED) ───────── */

const grouped = (n: number) => n.toLocaleString("en-IN");

/**
 * Debit's money view on the landing's sky: the amount with a small hung ₹, then what's held in escrow and the
 * payout account on navy pills over the cloud bank.
 */
function DebitHero({ d }: { d: HeroData }) {
  return (
    <section aria-label="Paid to you" className="dh-card relative isolate overflow-hidden rounded-[22px] text-white">
      <span className="dh-light" aria-hidden />
      <span className="dh-grain" aria-hidden />
      <div className="relative px-6 pt-6 pb-5 sm:px-8 sm:pt-8 sm:pb-7">
        <p className="text-[13px] font-medium text-white">Paid to you</p>
        <p className="mt-3 flex items-start gap-[0.08em] leading-[0.85]">
          <span className="dh-rupee display">₹</span>
          <span className="display text-[clamp(3rem,11vw,5.25rem)] tracking-[-0.035em]">
            <CountUp value={d.paid} format={grouped} />
          </span>
        </p>

        {/* over the cloud bank: solid navy pills, so they read on white cloud */}
        <div className="mt-24 flex flex-wrap items-center gap-1.5 sm:mt-28 sm:gap-2">
          <span className="dh-pill">
            <Lock className="size-3.5 shrink-0" />
            <span className="tabular-nums">{inr(d.escrow)}</span> in escrow
          </span>
          <span className="dh-pill min-w-0 sm:ml-auto">
            <Landmark className="size-3.5 shrink-0" />
            <span className="truncate">{d.payoutTo}</span>
          </span>
        </div>
      </div>
    </section>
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

/* ───────── Glass (ClickUp) ───────── */

/** Pipeline steps in one ink, stepping down in strength — no accent colours. */
const SHADE = ["var(--ui-ink)", "color-mix(in oklab, var(--ui-ink) 55%, transparent)", "color-mix(in oklab, var(--ui-ink) 28%, transparent)", "color-mix(in oklab, var(--ui-ink) 14%, transparent)"];

/** Four frosted tiles, then the deal pipeline as one ink in steps. */
function QuadHero({ d }: { d: HeroData }) {
  const tiles = [
    { k: "Paid to you", v: <CountUp value={d.paid} />, Icon: Wallet },
    { k: "In escrow", v: <CountUp value={d.escrow} />, Icon: Lock },
    { k: "Active deals", v: String(d.active), Icon: Zap },
    { k: "Paid out to", v: d.payoutTo, Icon: Landmark },
  ];
  const segs = RAIL.map((r) => ({ ...r, n: d.stages[r.key] ?? 0 })).filter((r) => r.n > 0);
  const total = segs.reduce((n, s) => n + s.n, 0) || 1;
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.k} className="ui-card relative min-w-0 overflow-hidden rounded-2xl border border-ui-line bg-ui-panel p-4">
            <span className="grid size-9 place-items-center rounded-xl text-ui-ink" style={{ background: "color-mix(in oklab, var(--ui-ink) 8%, transparent)" }}>
              <t.Icon className="size-[18px]" />
            </span>
            <p className="mt-4 text-[13px] font-semibold text-ui-muted">{t.k}</p>
            <p className="mt-0.5 truncate font-heading text-[clamp(1.25rem,4vw,1.6rem)] leading-tight font-extrabold tracking-[-0.03em] tabular-nums">{t.v}</p>
          </div>
        ))}
      </div>
      {segs.length > 0 && (
        <div className="ui-card rounded-2xl border border-ui-line bg-ui-panel p-4">
          <div className="flex h-2.5 gap-1">
            {segs.map((s, i) => (
              <span key={s.key} className="bar-fill h-full rounded-full" style={{ flex: s.n / total, background: SHADE[i % 4], ["--i" as string]: i }} />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {segs.map((s, i) => (
              <span key={s.key} className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ui-muted">
                <span className="size-2 rounded-full" style={{ background: SHADE[i % 4] }} />
                {s.label} <span className="text-ui-ink tabular-nums">{s.n}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────── Invite (Luma) ───────── */

/** Payouts as an event invite: a date tile, the amount as the title, the payout account as the "where". */
function InviteHero({ d }: { d: HeroData }) {
  const now = new Date();
  const month = now.toLocaleString("en-IN", { month: "short" }).toUpperCase();
  return (
    <div className="ui-card invite-card relative overflow-hidden rounded-2xl border border-ui-line bg-ui-panel">
      <div className="relative flex gap-4 p-5 sm:gap-5 sm:p-6">
        <span className="flex w-12 shrink-0 flex-col self-start overflow-hidden bg-ui-panel rounded-lg text-center shadow-[inset_0_0_0_1px_var(--ui-line)] sm:w-14">
          <span className="bg-ui-sunken py-0.5 text-[10px] font-semibold tracking-[0.06em] text-ui-muted">{month}</span>
          <span className="py-1 text-[20px] leading-none font-semibold tabular-nums sm:py-1.5 sm:text-[22px]">{now.getDate()}</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-ui-muted">Paid to you</p>
          <p className="mt-0.5 font-heading text-[clamp(1.9rem,7vw,2.6rem)] leading-[1.05] font-semibold tracking-[-0.025em]">
            <CountUp value={d.paid} />
          </p>
          <ul className="mt-4 flex flex-col gap-2.5 text-[14px]">
            <li className="flex items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg shadow-[inset_0_0_0_1px_var(--ui-line)]">
                <Lock className="size-4 text-ui-muted" />
              </span>
              <span className="min-w-0">
                <span className="block font-medium tabular-nums">{inr(d.escrow)} on the way</span>
                <span className="block text-[12.5px] text-ui-muted">
                  {d.active} active {d.active === 1 ? "deal" : "deals"} · released when the brand approves
                </span>
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg shadow-[inset_0_0_0_1px_var(--ui-line)]">
                <Landmark className="size-4 text-ui-muted" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{d.payoutTo}</span>
                <span className="block text-[12.5px] text-ui-muted">Payout account</span>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ───────── Spring (iOS) ───────── */

/**
 * Each digit is a 0–9 strip that rolls to its place on Apple's snappy spring, right to left, a beat apart.
 * Separators and the ₹ stay put. Screen readers get the plain amount.
 */
function Roll({ text }: { text: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true)));
    return () => cancelAnimationFrame(r);
  }, []);
  const chars = [...text];
  return (
    <span className="roll" aria-label={text} role="text">
      {chars.map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} aria-hidden className="roll-col">
            <span className="roll-strip" style={{ translate: `0 ${on ? -Number(ch) * 10 : 0}%`, transitionDelay: `${(chars.length - 1 - i) * 45}ms` }}>
              {"0123456789".split("").map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden className={ch === "₹" ? "roll-sym" : undefined}>
            {ch}
          </span>
        ),
      )}
    </span>
  );
}

/** One grouped card: the amount, then what's still on the way and where it lands. Nothing else. */
function SpringHero({ d }: { d: HeroData }) {
  return (
    <section aria-label="Paid to you" className="spring-hero ui-card rounded-2xl bg-ui-panel p-5 sm:p-6">
      <p className="text-[15px] text-ui-muted">Paid to you</p>
      <p className="spring-hero__sum mt-1 text-[clamp(2.75rem,11vw,4rem)] leading-none font-bold tracking-[-0.035em] tabular-nums">
        <Roll text={inr(d.paid)} />
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ui-sunken px-3 text-[13px] font-medium">
          <Lock className="size-3.5 text-ui-muted" />
          <span className="tabular-nums">{inr(d.escrow)}</span> on the way
        </span>
        <span className="inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full bg-ui-sunken px-3 text-[13px] font-medium">
          <Landmark className="size-3.5 shrink-0 text-ui-muted" />
          <span className="truncate">{d.payoutTo}</span>
        </span>
      </div>
    </section>
  );
}

/* ───────── Vivid (vivid.css) ───────── */

const count = (n: number) => String(n);

/**
 * The money as the screen's one lit moment (.v-hero aura in the brand hue, lime by default), then a bento of quiet
 * neutral cards, and the pipeline as a brand fill in a sunken track.
 *
 * SCK's one authored moment lives here: the first time Payouts opens, the aura brightens into place (.v-bloom, 800ms)
 * while "Paid to you" rolls up from zero beside it (700ms, ease-out). It plays once per page instance: Next keeps the
 * page alive between tabs, so coming back to Payouts shows the figure still. Later changes to any figure roll from the
 * old value to the new one. Reduced motion: the aura and figures are simply there.
 */
function VividHero({ d }: { d: HeroData }) {
  const segs = RAIL.map((r) => ({ ...r, n: d.stages[r.key] ?? 0 })).filter((r) => r.n > 0);
  const total = segs.reduce((n, s) => n + s.n, 0) || 1;
  return (
    <div className="flex flex-col">
      {/* Solo Vivid (DESIGN.md 3.1 + 4.3): the money is the stage. Banknote lines behind, the figure in the display
          serif with a metal finish, the payout rail as a slim glass strip; then the sheet rises into the pipeline. */}
      <VStage guilloche>
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-white">Payouts</h1>
        <div className="sck-stage-label mt-5">Paid to you</div>
        <p className="v-display sck-stage-big metal-text">
          <NumberRoll value={d.paid} format={inr} from={0} delay={100} duration={700} />
        </p>
        <div className="sck-stage-row">
          <UpiMark size={20} className="shrink-0" />
          <span className="min-w-0 flex-1">
            <small>Payments go to</small>
            <b className="truncate">{d.payoutTo}</b>
          </span>
          <span className="text-[12px] text-white/60">within a day</span>
        </div>
      </VStage>
      <VSheet title="Your deals" />
      <div className="v-stack flex flex-col gap-3 pt-1">
      <div className="grid grid-cols-2 gap-3">
        {[
          { k: "In escrow", v: <NumberRoll value={d.escrow} format={inr} />, Icon: Lock, obj: "locked" as const },
          { k: "Active deals", v: <NumberRoll value={d.active} format={count} />, Icon: Zap, obj: "briefcase" as const },
        ].map((t) => (
          <div key={t.k} className="v-card flex min-w-0 flex-col p-4">
            {/* the 3D object when objects are on and the set has it; else the line tile */}
            <span className="flex">
              {/* the tile sits inside the flat wrapper, so un-hiding the wrapper (the set lacks the object) can't undo the tile's own layout */}
              <span className="ui-ico-flat">
                <span className="v-tile size-10">
                  <t.Icon className="relative size-[18px]" />
                </span>
              </span>
              <span className="ui-ico-3d hidden size-10 place-items-center"><Obj3D name={t.obj} size={40} /></span>
            </span>
            <p className="mt-4 text-[13px] font-semibold text-ui-muted">{t.k}</p>
            <p className="mt-1 truncate font-heading text-[clamp(1.35rem,5vw,1.7rem)] leading-tight font-extrabold tracking-[-0.03em]">{t.v}</p>
          </div>
        ))}
      </div>
      {segs.length > 0 && (
        <div className="v-card p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="shrink-0 text-[13px] font-semibold text-ui-muted">Deals in motion</p>
            <span className="inline-flex min-w-0 items-center gap-1.5 text-[12.5px] font-semibold text-ui-muted">
              <Landmark className="size-3.5 shrink-0" /> <span className="truncate">{d.payoutTo}</span>
            </span>
          </div>
          <div className="v-track mt-3 flex h-3 gap-[3px] p-[2px]">
            {segs.map((s) => (
              <span key={s.key} className={`bar-fill h-full ${s.key === "paid" ? "v-fill j-brand" : "rounded-full"}`} style={{ flex: s.n / total, background: s.key === "paid" ? undefined : "color-mix(in oklab, var(--ui-ink) 22%, transparent)" }} />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {segs.map((s) => (
              <span key={s.key} className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ui-muted">
                <span className="size-2 rounded-full" style={{ background: s.key === "paid" ? "var(--v-brand)" : "color-mix(in oklab, var(--ui-ink) 35%, transparent)" }} />
                {s.label} <span className="text-ui-ink tabular-nums">{s.n}</span>
              </span>
            ))}
          </div>
        </div>
      )}
      </div>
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
  if (kind === "debit") return <DebitHero d={d} />;
  if (kind === "focus") return <FluidHero d={d} />;
  if (kind === "quad") return <QuadHero d={d} />;
  if (kind === "spring") return <SpringHero d={d} />;
  if (kind === "vivid") return <VividHero d={d} />;
  return <InviteHero d={d} />;
}
