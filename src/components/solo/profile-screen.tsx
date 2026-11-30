"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { ArrowUpRight, ChevronRight } from "@/components/icons";
import { agreedBrief, dealMoney, fanNet, inr, settled } from "@/lib/solo/money";
import { useSolo } from "@/lib/solo/store";
import { AppShell } from "./shell";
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
    <Link href={href} target={external ? "_blank" : undefined} className={`${cls} transition-colors hover:bg-ui-sunken focus-visible:bg-ui-sunken focus-visible:outline-none`}>
      {body}
    </Link>
  );
}

function Group({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col gap-2.5 ${className}`}>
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
  const payout = (stages: string[]) =>
    threads.filter((t) => stages.includes(t.stage)).reduce((n, t) => n + dealMoney(agreedBrief(t)!.budget, creator.plan).payout, 0);
  const paidTotal = payout(["paid"]) + orders.filter(settled).reduce((n, o) => n + fanNet(o, creator.plan), 0);
  const escrowTotal = payout(["production", "review", "approved", "live", "dispute"]);

  const signOut = () => {
    toast("Signed out", { description: "See you soon." });
    router.push("/");
  };

  const isBrand = role === "brand" && brand;

  return (
    <AppShell role={role}>
      <div className="mx-auto flex w-full max-w-xl flex-col gap-7">
        {/* who you are */}
        <div className="flex flex-col items-center gap-3 pt-2 text-center sm:flex-row sm:items-center sm:gap-4 sm:text-left">
          {isBrand ? <BrandMark brand={brand} size={72} /> : <CreatorMark name={creator.name} src={creator.avatar} size={72} />}
          <div className="min-w-0">
            <h1 className="ui-title flex items-center justify-center gap-1.5 font-heading text-[clamp(1.5rem,5vw,1.875rem)] leading-tight font-semibold tracking-tight sm:justify-start">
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
          <Group title="Account">
            <Row label="Your page" value={`${creator.slug}.sck.bio`} href={`/${creator.slug}`} external />
            <Row label="Payouts to" value={<span className="font-mono">{creator.payoutTo}</span>} href="/kit/payouts" className={payoutsHere ? "max-md:hidden" : ""} />
            <Row label="Identity" value={creator.idVerified ? "Verified" : "Not verified"} />
          </Group>
        )}

        {payoutsHere && (
          <Group title="Payouts" className="md:hidden">
            <Row label="Paid to you" value={<span className="tabular-nums">{inr(paidTotal)}</span>} />
            <Row label="In escrow" value={<span className="tabular-nums">{inr(escrowTotal)}</span>} />
            <Row label="Paid to" value={<span className="font-mono">{creator.payoutTo}</span>} />
            <Row label="History and invoices" value="All payouts" href="/kit/payouts" />
          </Group>
        )}

        <Group title="App">
          <Row label="Theme and display" value="Preferences" href="/preferences" />
        </Group>

        <Btn variant="danger" size="lg" className="w-full" onClick={signOut}>
          <LogOut className="size-4" /> Sign out
        </Btn>
      </div>
    </AppShell>
  );
}
