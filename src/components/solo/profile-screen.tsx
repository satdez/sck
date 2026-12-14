"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { ArrowUpRight, ChevronRight } from "@/components/icons";
import { agreedBrief, dealMoney, fanNet, inr, settled } from "@/lib/solo/money";
import { STAGE_LABEL } from "@/lib/solo/stages";
import { useSolo } from "@/lib/solo/store";
import type { Stage } from "@/lib/solo/types";
import { AppShell } from "./shell";
import { SkinHero } from "./money-heroes";
import { useSkin } from "./skins";
import { VerifiedSeal } from "./verified-seal";
import { BrandMark, Btn, Card, Chip, CreatorMark, SectionTitle } from "./ui";

/** One line of the profile: label on the left, value on the right; a link row gets a chevron. */
function Row({ label, value, href, external, className = "" }: { label: string; value: ReactNode; href?: string; external?: boolean; className?: string }) {
  const body = (
    <>
      <span className="shrink-0 text-[13.5px] text-ui-muted">{label}</span>
      <span className="ml-auto flex min-w-0 items-center justify-end gap-1.5 text-right text-[14px] font-semibold">
        <span className="min-w-0 truncate">{value}</span>
        {href && (external ? <ArrowUpRight className="size-4 shrink-0 text-ui-muted" /> : <ChevronRight className="size-4 shrink-0 text-ui-muted" />)}
      </span>
    </>
  );
  const cls = `flex min-h-[52px] items-center gap-4 px-4 py-3 ${className}`;
  if (!href) return <div className={cls}>{body}</div>;
  return (
    <Link href={href} target={external ? "_blank" : undefined} className={`v-row ${cls} transition-colors hover:bg-ui-sunken focus-visible:bg-ui-sunken focus-visible:outline-none`}>
      {body}
    </Link>
  );
}

function Group({ title, children, className = "", i = 0 }: { title: string; children: ReactNode; className?: string; /** first-load stagger slot (Vivid) */ i?: number }) {
  return (
    <section className={`profile-group v-enter flex flex-col gap-2.5 ${className}`} style={{ ["--i" as string]: i }}>
      <SectionTitle>{title}</SectionTitle>
      <Card className="divide-y divide-ui-line overflow-hidden">{children}</Card>
    </section>
  );
}

/** Small account page: who you are, the few things tied to the account, and sign out. */
export function ProfileScreen({ role }: { role: "creator" | "brand" }) {
  const creator = useSolo((s) => s.creator);
  const brand = useSolo((s) => s.brands.find((b) => b.id === s.brandSelf));
  const router = useRouter();
  const skin = useSkin();
  // Vault phones have no Payouts tab (Profile took its place), so the money summary lives here
  const payoutsHere = role === "creator" && skin.id === "vault";
  const threads = useSolo((s) => s.threads);
  const orders = useSolo((s) => s.orders);
  const brands = useSolo((s) => s.brands);
  const HELD: Stage[] = ["production", "review", "approved", "live", "dispute"];
  const owed = (t: (typeof threads)[number]) => dealMoney(agreedBrief(t)!.budget, creator.plan).payout;
  const held = threads.filter((t) => HELD.includes(t.stage));
  const paidTotal = threads.filter((t) => t.stage === "paid").reduce((n, t) => n + owed(t), 0) + orders.filter(settled).reduce((n, o) => n + fanNet(o, creator.plan), 0);
  const escrowTotal = held.reduce((n, t) => n + owed(t), 0);

  const signOut = () => {
    toast("Signed out", { description: "See you soon." });
    router.push("/");
  };

  const isBrand = role === "brand" && brand;

  return (
    <AppShell role={role}>
      <div className="mx-auto flex w-full max-w-xl flex-col gap-7">
        {/* who you are */}
        <div className="v-enter flex flex-col items-center gap-3 pt-2 text-center sm:flex-row sm:items-center sm:gap-4 sm:text-left">
          {isBrand ? <BrandMark brand={brand} size={72} /> : <CreatorMark name={creator.name} src={creator.avatar} size={72} />}
          <div className="min-w-0">
            <h1 className="ui-title ui-name flex items-center justify-center gap-1.5 font-heading text-[clamp(1.5rem,5vw,1.875rem)] leading-tight font-semibold tracking-tight sm:justify-start">
              <span className="truncate">{isBrand ? brand.name : creator.name}</span>
            </h1>
            <p className="mt-0.5 truncate text-sm text-ui-muted">{isBrand ? `${brand.category} · ${brand.handle}` : `${creator.handle} · ${creator.niche}`}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5 sm:justify-start">
              {isBrand ? (
                brand.verification === "verified" ? (
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold">
                    <VerifiedSeal size={20} /> Verified brand
                  </span>
                ) : (
                  <Chip>{brand.verification === "pending" ? "Verification in review" : "Not verified"}</Chip>
                )
              ) : (
                <>
                  <Chip tone={creator.plan === "pro" ? "good" : "neutral"}>{creator.plan === "pro" ? "Pro" : "Free plan"}</Chip>
                  {creator.idVerified && <Chip tone="good">ID verified</Chip>}
                </>
              )}
            </div>
          </div>
        </div>

        {isBrand ? (
          <Group title="Account">
            <Row label="Contact" value={brand.contact} />
            <Row label="Website" value={brand.site.replace(/^https?:\/\//, "")} href={brand.site.startsWith("http") ? brand.site : `https://${brand.site}`} external />
            {brand.gst && <Row label="GST" value={<span className="font-mono">{brand.gst}</span>} />}
            <Row label="Verification" value={brand.verification === "verified" ? "Verified" : brand.verification === "pending" ? "In review" : "Get verified"} href="/brand/verify" />
          </Group>
        ) : (
          <Group title="Account" i={1}>
            <Row label="Your page" value={`${creator.slug}.sck.bio`} href={`/${creator.slug}`} external />
            <Row label="Payouts to" value={<span className="font-mono">{creator.payoutTo}</span>} href="/kit/payouts" className={payoutsHere ? "max-md:hidden" : ""} />
            <Row label="Identity" value={creator.idVerified ? "Verified" : "Not verified"} />
          </Group>
        )}

        {payoutsHere && (
          // the Payouts page's own money card (pixel vault, total, escrow bar, UPI), then what's coming next
          <section className="flex flex-col gap-2.5 md:hidden">
            <SectionTitle>Payouts</SectionTitle>
            {skin.home !== "today" && (
              <SkinHero
                kind={skin.home}
                d={{
                  paid: paidTotal,
                  escrow: escrowTotal,
                  active: threads.filter((t) => !["paid", "declined", "cancelled", "chat"].includes(t.stage)).length,
                  payoutTo: creator.payoutTo,
                  stages: threads.reduce<Partial<Record<Stage, number>>>((m, t) => ((m[t.stage] = (m[t.stage] ?? 0) + 1), m), {}),
                }}
              />
            )}
            <Card className="divide-y divide-ui-line overflow-hidden">
              {held.length > 0 && <p className="px-4 pt-3 pb-2 text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">Coming up</p>}
                {held.slice(0, 2).map((t) => {
                  const b = brands.find((x) => x.id === t.brandId)!;
                  return (
                    <div key={t.id} className="flex items-center gap-3 px-4 py-3">
                      <BrandMark brand={b} size={34} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold">{b.name}</p>
                        <p className="text-[12.5px] text-ui-muted">{STAGE_LABEL[t.stage]}</p>
                      </div>
                      <span className="font-semibold tabular-nums">{inr(owed(t))}</span>
                    </div>
                  );
                })}
              <Row label="History and invoices" value="All payouts" href="/kit/payouts" />
            </Card>
          </section>
        )}

        <Group title="App" i={2}>
          <Row label="Theme and display" value="Preferences" href="/preferences" />
        </Group>

        <Btn variant="danger" size="lg" className="w-full" onClick={signOut}>
          <LogOut className="size-4" /> Sign out
        </Btn>
      </div>
    </AppShell>
  );
}
