"use client";

import { ArrowUpRight, BarChart3, CalendarDays, Check, ChevronRight, Coffee, FileText, Globe, MessageCircleReply, Package, PenLine, PhoneCall, Zap } from "@/components/icons";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { haptic } from "@/lib/haptics";
import { fanNet, fmtSlot, inr, settled } from "@/lib/solo/money";
import { useSolo } from "@/lib/solo/store";
import type { ContourHue } from "./art/contour";
import { Obj3D, type Obj } from "./debit-ui";
import { useHomeLayout, useSkin } from "./skins";
import { Card } from "./ui";

type Tool = { name: string; body: string; icon: React.ReactNode; obj: Obj; href: string; meta?: string; alert?: boolean; hue: ContourHue };

/**
 * The Creator Kit, in the layout picked in Preferences › Home layout. "auto" is the theme's own: Spring ranks the tools,
 * the rest list them. Every layout works in every theme.
 */
export function KitTools() {
  const skin = useSkin().id;
  const picked = useHomeLayout();
  // the theme's own: Spring ranks the tools, Butter lays them out as a row of happy icons, the rest list them
  const layout = picked === "auto" ? (skin === "spring" ? "ranked" : skin === "butter" ? "icons" : "list") : picked;
  const kit = useKit();
  if (layout === "ranked") return <SpringKit {...kit} />;
  if (layout === "grid") return <KitGrid {...kit} />;
  if (layout === "icons") return <KitIcons {...kit} />;
  return <KitList {...kit} />;
}

/** what each tool is, and how it's doing */
function useKit() {
  const s = useSolo((x) => x);
  const dmSent = s.dmRules.reduce((n, r) => n + r.sent, 0);
  const sold = (k: string) => s.orders.filter((o) => o.kind === k && settled(o));
  const questions = s.orders.filter((o) => o.status === "awaiting").length;
  const call = s.orders.filter((o) => o.status === "booked").sort((a, b) => (a.slot ?? "").localeCompare(b.slot ?? ""))[0];
  const tips = sold("tip");
  const icon = (I: typeof Package) => <I className="size-[18px]" strokeWidth={1.9} />;

  const page: Tool = { name: "sck.bio page", obj: "globe-with-meridians", hue: "moss", body: "Your portfolio with a Reach out button", icon: icon(Globe), href: "/editor", meta: `${s.creator.slug}.sck.bio` };
  const dm: Tool = { name: "DM automation", obj: "robot", hue: "ocean", body: "Auto-reply to comments and story replies", icon: icon(MessageCircleReply), href: "/kit/dm", meta: `${dmSent.toLocaleString("en-IN")} sent` };
  const store: Tool = { name: "Digital store", obj: "package", hue: "dusk", body: "Guides, presets and templates", icon: icon(Package), href: "/kit/store", meta: `${sold("product").length} sales` };
  const addOns: Tool[] = [
    { name: "Paid calls", obj: "telephone-receiver", hue: "lagoon", body: "Fans book and pay for 1:1 time", icon: icon(PhoneCall), href: "/kit/store", meta: call ? fmtSlot(call.slot!).split(",").slice(0, 2).join(",") : "None booked" },
    { name: "Priority DM", obj: "high-voltage", hue: "ember", body: "Paid questions with a reply promise", icon: icon(Zap), href: "/kit/store", meta: questions ? `${questions} to answer` : "All answered", alert: questions > 0 },
    { name: "Tips", obj: "hot-beverage", hue: "rose", body: "One-tap support by UPI", icon: icon(Coffee), href: "/kit/store", meta: tips.length ? inr(tips.reduce((n, o) => n + fanNet(o, s.creator.plan), 0)) : "No tips yet" },
  ];
  return { slug: s.creator.slug, page, dm, store, addOns };
}
type Kit = ReturnType<typeof useKit>;

/** the chosen object, or the line icon when the set has none (CSS swaps the two) */
function ToolIcon({ t, size, well = "rounded-xl bg-ui-sunken" }: { t: Tool; size: number; well?: string }) {
  return (
    <>
      <span className={`ui-ico-flat grid shrink-0 place-items-center text-ui-ink ${well}`} style={{ width: size, height: size }}>
        {t.icon}
      </span>
      <span className="ui-ico-3d debit-obj-well hidden" style={{ width: size, height: size }}>
        <Obj3D name={t.obj} size={size} />
      </span>
    </>
  );
}

function KitList({ page, dm, store, addOns }: Kit) {
  const groups = [
    { title: "Your page and reach", tools: [page, dm] },
    { title: "Earn from fans", tools: [store, ...addOns] },
  ];
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        {groups.map((g) => (
          // grouped by the two cards themselves; the tool names make a group title redundant
          <section key={g.title} aria-label={g.title} className="flex min-w-0 flex-col">
            <Card className="divide-y divide-ui-line overflow-hidden">
              {g.tools.map((t) => (
                <Link key={t.name} href={t.href} className="group flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-ui-sunken/60">
                  <ToolIcon t={t} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-semibold">{t.name}</span>
                    {/* live status, not a description: the name says what the tool is */}
                    {t.meta && <span className={`block truncate text-[13px] tabular-nums ${t.alert ? "ui-alert-text font-semibold" : "text-ui-muted"}`}>{t.meta}</span>}
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-ui-muted transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              ))}
            </Card>
          </section>
        ))}
      </div>
      <Soon />
    </div>
  );
}

/**
 * Spring: the kit ranked by weight. The sck.bio page leads as a card of its own with its two actions; DM automation and
 * the store sit under it as a pair of widgets; calls, priority DMs and tips are add-ons, one compact strip.
 */
function SpringKit({ slug, page, dm, store, addOns }: Kit) {
  const vault = useSkin().id === "vault";
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    haptic("pick");
    try {
      await navigator.clipboard.writeText(`https://${slug}.sck.bio`);
    } catch {}
    setCopied(true);
    toast("Link copied", { description: `${slug}.sck.bio` });
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* the page: the one thing every creator here has */}
        <Card className="relative flex min-h-[208px] flex-col overflow-hidden p-5 lg:row-span-2">
          <span aria-hidden className="pointer-events-none absolute top-4 right-4">
            <ToolIcon t={page} size={104} well="rounded-[28px] bg-ui-sunken [&_svg]:size-10" />
          </span>
          {vault ? (
            // Vault: a green pixel heart and tracked caps, no box
            <span className="inline-flex h-6 items-center gap-2 self-start text-[10.5px] font-semibold tracking-[0.2em] uppercase">
              <PixelHeart />
              Live
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[13px] font-medium text-ui-muted">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#34c759] opacity-60 motion-reduce:hidden" />
                <span className="relative size-2 rounded-full bg-[#34c759]" />
              </span>
              Live
            </span>
          )}
          <h2 className="mt-1.5 max-w-[60%] text-[24px] leading-tight font-bold tracking-[-0.02em]">Your page</h2>
          <p className="mt-0.5 max-w-[62%] truncate text-[15px] text-ui-muted">{page.meta}</p>
          <div className="mt-auto flex gap-2 pt-6">
            <Link href={page.href} className="ui-cta ui-btn ui-btn--primary ui-press inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-ui-accent px-5 text-[15px] font-semibold text-ui-accent-ink sm:flex-none">
              <PenLine className="size-4" strokeWidth={2.2} />
              Edit
            </Link>
            <button
              type="button"
              onClick={copy}
              className="ui-btn ui-btn--ghost ui-press inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-ui-sunken px-5 text-[15px] font-semibold sm:flex-none"
            >
              {copied ? <Check className="size-4" strokeWidth={2.4} /> : <ArrowUpRight className="size-4" strokeWidth={2.2} />}
              {copied ? "Copied" : "Share"}
            </button>
          </div>
        </Card>

        {/* the two everyday tools, as widgets */}
        <div className="grid grid-cols-2 gap-4">
          {[dm, store].map((t) => (
            <Widget key={t.name} t={t} slim />
          ))}
        </div>

        {/* add-ons: one strip, three equal cells */}
        <section aria-label="Add-ons" className="flex flex-col gap-2">
          <h3 className="ui-eyebrow">Add-ons</h3>
          <Card className="grid grid-cols-3 overflow-hidden">
            {addOns.map((t, i) => (
              <Link
                key={t.name}
                href={t.href}
                className={`relative flex min-w-0 flex-col items-center gap-1.5 px-2 pt-4 pb-3.5 text-center ${i > 0 ? "before:absolute before:inset-y-4 before:left-0 before:w-px before:bg-ui-line" : ""}`}
              >
                <ToolIcon t={t} size={36} />
                <span className="w-full truncate text-[13px] font-semibold">{t.name}</span>
                <span className={`-mt-1 w-full truncate text-[12px] tabular-nums ${t.alert ? "ui-alert-text font-semibold" : "text-ui-muted"}`}>{t.meta}</span>
              </Link>
            ))}
          </Card>
        </section>
      </div>
      <Soon />
    </div>
  );
}

/** Vault's live mark: a green pixel heart (7 × 6 cells) with a soft heartbeat */
const HEART = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];
function PixelHeart() {
  return (
    <svg aria-hidden viewBox="0 0 7 6" className="px-heart h-[9px] w-[10.5px] shrink-0" shapeRendering="crispEdges">
      {HEART.flatMap((row, y) => [...row].map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#34c759" /> : null)))}
    </svg>
  );
}

/** a tool as a widget: object up top, name and live status at the foot. Slim: half the height, object beside the name, no chevron (the names need the width on phones) */
function Widget({ t, slim }: { t: Tool; slim?: boolean }) {
  if (slim)
    return (
      <Link href={t.href} className="ui-card ui-press group flex min-h-[74px] min-w-0 items-center gap-2.5 rounded-2xl border border-ui-line bg-ui-panel py-3 pr-3 pl-3">
        <ToolIcon t={t} size={36} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[14px] leading-tight font-semibold">{t.name}</span>
          <span className={`mt-0.5 truncate text-[12.5px] tabular-nums ${t.alert ? "ui-alert-text font-semibold" : "text-ui-muted"}`}>{t.meta}</span>
        </span>
      </Link>
    );
  return (
    <Link href={t.href} className="ui-card ui-press group relative flex min-h-[148px] min-w-0 flex-col rounded-2xl border border-ui-line bg-ui-panel p-4">
      <ToolIcon t={t} size={52} />
      <ChevronRight className="absolute top-4 right-3.5 size-4 text-ui-muted/70" />
      <span className="mt-auto truncate pt-3 text-[15px] leading-tight font-semibold">{t.name}</span>
      <span className={`mt-0.5 truncate text-[13px] tabular-nums ${t.alert ? "ui-alert-text font-semibold" : "text-ui-muted"}`}>{t.meta}</span>
    </Link>
  );
}

/** Grid: every tool the same size, a wall of widgets */
function KitGrid({ page, dm, store, addOns }: Kit) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {[page, dm, store, ...addOns].map((t) => (
          <Widget key={t.name} t={t} />
        ))}
      </div>
      <Soon />
    </div>
  );
}

/** Icons: a home screen of app icons, name underneath, a badge where something waits */
function KitIcons({ page, dm, store, addOns }: Kit) {
  return (
    <div className="flex flex-col gap-5">
      <Card className="grid grid-cols-3 gap-x-2 gap-y-5 px-3 py-5 sm:grid-cols-6">
        {[page, dm, store, ...addOns].map((t) => (
          <Link key={t.name} href={t.href} className="ui-press group flex min-w-0 flex-col items-center gap-1.5 text-center">
            <span className="relative grid size-[68px] place-items-center rounded-[22px] bg-ui-sunken">
              <ToolIcon t={t} size={46} well="rounded-xl" />
              {t.alert && <span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-[#ff3b30] px-1.5 text-[11px] leading-5 font-bold text-white">{t.meta?.match(/\d+/)?.[0] ?? "!"}</span>}
            </span>
            <span className="w-full truncate text-[12.5px] font-semibold">{t.name.replace(" page", "")}</span>
            <span className="-mt-1.5 w-full truncate text-[11.5px] text-ui-muted tabular-nums">{t.alert ? "" : t.meta}</span>
          </Link>
        ))}
      </Card>
      <Soon />
    </div>
  );
}

const SOON: { name: string; icon: typeof Package; obj: Obj; pro?: boolean }[] = [
  { name: "Link analytics", obj: "bar-chart", icon: BarChart3, pro: true },
  { name: "Media kit", obj: "page-facing-up", icon: FileText },
  { name: "Content calendar", obj: "spiral-calendar", icon: CalendarDays },
  { name: "Caption writer", obj: "memo", icon: PenLine },
];

function Soon() {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="px-1 text-[12px] font-semibold text-ui-muted">Coming soon</h3>
      <div className="flex flex-wrap gap-2">
        {SOON.map(({ name, icon: I, obj, pro }) => (
          <span key={name} className="inline-flex h-9 items-center gap-2 rounded-full bg-ui-panel pr-3.5 pl-3 text-[13px] font-medium text-ui-muted shadow-[inset_0_0_0_1px_var(--ui-line)]">
            <I className="ui-ico-flat size-4" strokeWidth={1.9} />
            <span className="ui-ico-3d-inline hidden">
              <Obj3D name={obj} size={20} />
            </span>
            {name}
            {pro && <span className="rounded-full bg-ui-accent px-1.5 text-[10.5px] font-bold text-ui-accent-ink">Pro</span>}
          </span>
        ))}
      </div>
    </section>
  );
}
