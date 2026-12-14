"use client";

import { Download, Lock, Wallet } from "@/components/icons";
import { toast } from "sonner";
import { agreedBrief, dealMoney, fanNet, fmtDay, inr, settled } from "@/lib/solo/money";
import { STAGE_LABEL } from "@/lib/solo/stages";
import { useSolo } from "@/lib/solo/store";
import type { Stage } from "@/lib/solo/types";
import { Obj3D } from "./debit-ui";
import { PageHero } from "./page-hero";
import { SkinHero } from "./money-heroes";
import { useSkin } from "./skins";
import { AppShell } from "./shell";
import { BrandMark, Btn, Card, Empty, SectionTitle } from "./ui";

/* ───────────── payouts ───────────── */

export function PayoutsScreen() {
  const s = useSolo((x) => x);
  const paid = s.threads.filter((t) => t.stage === "paid").sort((a, b) => (b.paidAt ?? 0) - (a.paidAt ?? 0));
  const held = s.threads.filter((t) => ["production", "review", "approved", "live", "dispute"].includes(t.stage));
  const total = (ts: typeof paid) => ts.reduce((n, t) => n + dealMoney(agreedBrief(t)!.budget, s.creator.plan).payout, 0);
  const fanOrders = s.orders.filter(settled);
  const fanTotal = fanOrders.reduce((n, o) => n + fanNet(o, s.creator.plan), 0);
  const fanFees = fanOrders.reduce((n, o) => n + o.amount, 0) - fanTotal;
  const skin = useSkin();

  return (
    <AppShell role="creator">
      <div className="flex flex-col gap-8">
        {skin.id !== "vivid" && <PageHero title="Payouts" />}

        {/* each app theme brings its own money view; Studio keeps the three plain cards */}
        {skin.home !== "today" ? (
          <div className="enter">
            <SkinHero
              kind={skin.home}
              d={{
                paid: total(paid) + fanTotal,
                escrow: total(held),
                active: s.threads.filter((t) => !["paid", "declined", "cancelled", "chat"].includes(t.stage)).length,
                payoutTo: s.creator.payoutTo,
                stages: s.threads.reduce<Partial<Record<Stage, number>>>((m, t) => ((m[t.stage] = (m[t.stage] ?? 0) + 1), m), {}),
              }}
            />
          </div>
        ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          <Card className="relative overflow-hidden p-4">
            <p className="relative text-[12.5px] font-semibold text-ui-muted">Paid to you</p>
            <p className="relative mt-2 font-heading text-[28px] leading-none font-semibold tabular-nums">{inr(total(paid) + fanTotal)}</p>
            <p className="relative mt-2 text-[12px] text-ui-muted">
              Brand deals {inr(total(paid))} · fan sales {inr(fanTotal)}
            </p>
          </Card>
          <Card className="p-4">
            <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ui-muted">
              <Lock className="size-3.5" /> In escrow
            </p>
            <p className="mt-2 font-heading text-[28px] leading-none font-semibold tabular-nums">{inr(total(held))}</p>
          </Card>
          <Card className="flex flex-col p-4">
            <p className="text-[12.5px] font-semibold text-ui-muted">Paid to</p>
            <p className="mt-2 truncate font-mono text-[15px] font-semibold">{s.creator.payoutTo}</p>
            <p className="mt-auto pt-2 text-[12px] text-ui-muted">UPI · usually within a day of release</p>
          </Card>
        </div>
        )}

        {held.length > 0 && (
          <section className="flex flex-col gap-3">
            <SectionTitle>Coming up</SectionTitle>
            <Card className="divide-y divide-ui-line overflow-hidden">
              {held.map((t, i) => {
                const b = s.brands.find((x) => x.id === t.brandId)!;
                const m = dealMoney(agreedBrief(t)!.budget, s.creator.plan);
                return (
                  // .v-enter: Vivid staggers a real list in on first load only (40ms apart); a no-op elsewhere
                  <div key={t.id} className="v-enter flex items-center gap-3 px-4 py-3.5" style={{ ["--i" as string]: i + 2 }}>
                    <BrandMark brand={b} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold">{b.name}</p>
                      <p className="text-[12.5px] text-ui-muted">{STAGE_LABEL[t.stage]}</p>
                    </div>
                    <span className="font-semibold tabular-nums">{inr(m.payout)}</span>
                  </div>
                );
              })}
            </Card>
          </section>
        )}

        <section className="flex flex-col gap-3">
          <SectionTitle>Fan sales</SectionTitle>
          <Card className="flex items-center gap-3 px-4 py-3.5">
            <span className="shrink-0">
              <span className="ui-ico-flat grid size-9 place-items-center rounded-lg bg-ui-sunken">🛍️</span>
              <span className="ui-ico-3d hidden size-9 place-items-center"><Obj3D name="shopping-bags" size={36} /></span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold">{fanOrders.length} orders from your shop</p>
              <p className="pay-sub truncate text-[12.5px] text-ui-muted">
                Settled daily to {s.creator.payoutTo} · {inr(fanFees)} Solo fees
              </p>
            </div>
            <span className="font-semibold tabular-nums">{inr(fanTotal)}</span>
          </Card>
        </section>

        <section className="flex flex-col gap-3">
          <SectionTitle>Brand deal history</SectionTitle>
          {paid.length === 0 ? (
            <Card>
              <Empty icon={<Wallet className="size-5" />} obj={"money-bag"} title="No payouts yet" body="Your first Solo payout shows up here with its invoice." />
            </Card>
          ) : (
            <Card className="divide-y divide-ui-line overflow-hidden">
              {paid.map((t, i) => {
                const b = s.brands.find((x) => x.id === t.brandId)!;
                const brief = agreedBrief(t)!;
                const m = dealMoney(brief.budget, s.creator.plan);
                return (
                  <div key={t.id} className="v-enter flex items-center gap-3 px-4 py-3.5" style={{ ["--i" as string]: i + 4 }}>
                    <BrandMark brand={b} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold">{brief.title}</p>
                      <p className="pay-sub truncate text-[12.5px] text-ui-muted">
                        {b.name} · {t.paidAt ? fmtDay(t.paidAt) : ""} · {inr(m.budget)} − {inr(m.creatorFee)} fee
                      </p>
                    </div>
                    <span className="hidden font-semibold tabular-nums sm:inline">{inr(m.payout)}</span>
                    <Btn size="sm" variant="ghost" aria-label="Download invoice" onClick={() => toast.success("Invoice downloaded", { description: `INV-${t.id.slice(-4).toUpperCase()} · GST details included` })}>
                      <Download className="size-3.5" /> <span className="hidden sm:inline">Invoice</span>
                    </Btn>
                  </div>
                );
              })}
            </Card>
          )}
        </section>
      </div>
    </AppShell>
  );
}
