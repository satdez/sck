"use client";

import { Building2, Home, Inbox, Landmark, MessageCircleReply, PenLine, ShieldCheck, ShoppingBag, UserRound, Wallet } from "@/components/icons";
import { Share2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion } from "motion/react";
import { useSolo } from "@/lib/solo/store";
import type { Role } from "@/lib/solo/types";
import { SckLogoMorph } from "../sck-logo-morph";
import { ChromePrefs } from "./chrome";
import { DebitTabs } from "./debit-tabs";
import type { Obj } from "./debit-ui";
import { RoleSwitch } from "./role-switch";
import { useSkin, type NavLook, type Skin } from "./skins";
import { SpringFrame } from "./spring-frame";
import { BrandMark, CreatorMark, VerifiedBadge } from "./ui";
import { useSlideOnChange, V_EASE, V_SPRING } from "./vivid-motion";

/** anim: the icon's own move when its tab turns active on the phone tab bar, Vault theme only (see .tab-ico in globals.css) */
type TabAnim = "hop" | "drop" | "rock" | "swing" | "flip" | "pop";
type NavItem = { href: string; label: string; icon: typeof Home; badge?: number; short?: string; desktopOnly?: boolean; anim?: TabAnim; /** other paths that light this tab */ also?: string[] };

function useNav(role: Role): NavItem[] {
  const unreadCreator = useSolo((s) => s.threads.reduce((n, t) => n + (t.unread.creator > 0 ? 1 : 0), 0));
  const unreadBrand = useSolo((s) => s.threads.filter((t) => t.brandId === s.brandSelf).reduce((n, t) => n + (t.unread.brand > 0 ? 1 : 0), 0));
  const storeTodo = useSolo((s) => s.orders.filter((o) => o.status === "awaiting").length);
  const adminQueue = useSolo(
    (s) => s.brands.filter((b) => b.verification === "pending").length + s.threads.filter((t) => t.adminReview === "queued" || t.stage === "live" || t.stage === "dispute").length,
  );
  if (role === "creator")
    return [
      { href: "/kit", label: "Home", icon: Home, anim: "hop" },
      { href: "/inbox", label: "Inbox", icon: Inbox, badge: unreadCreator, anim: "drop" },
      { href: "/kit/store", label: "Store", icon: ShoppingBag, badge: storeTodo, anim: "swing" },
      { href: "/kit/payouts", label: "Payouts", icon: Wallet, anim: "flip" },
      { href: "/kit/dm", label: "Automation", short: "DMs", icon: MessageCircleReply, desktopOnly: true },
    ];
  if (role === "brand")
    return [
      { href: "/brand", label: "Chats", icon: Inbox, badge: unreadBrand, anim: "drop" },
      { href: "/brand/verify", label: "Verification", icon: ShieldCheck, anim: "pop" },
    ];
  return [{ href: "/admin", label: "Queues", icon: Landmark, badge: adminQueue }];
}

/**
 * The creator's sck.bio page is Solo's core product, so it gets the loudest spot in the bar:
 * the live address (opens the page) joined to a lime Edit button. Small screens keep just the button.
 */
function PageButton() {
  const creator = useSolo((s) => s.creator);
  return (
    // one tray, one height: radii are concentric (outer 14 − 4px padding = inner 10)
    <span className="inline-flex h-10 items-center gap-1 rounded-[14px] bg-ui-sunken p-1 shadow-[inset_0_0_0_1px_var(--ui-line)]">
      <Link
        href={`/${creator.slug}`}
        target="_blank"
        title="Open your live page"
        className="ui-press hidden h-8 items-center gap-2 rounded-[10px] pr-2.5 pl-1 text-[13px] font-semibold whitespace-nowrap text-ui-ink hover:bg-ui-panel lg:inline-flex"
      >
        <span className="relative shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={creator.avatar} alt="" className="size-6 rounded-[7px] object-cover" />
          <span className="absolute -right-0.5 -bottom-0.5 size-2 rounded-full bg-[#22c55e] shadow-[0_0_0_1.5px_var(--ui-sunken)]" />
        </span>
        <span>
          {creator.slug}
          <span className="hidden font-medium text-ui-muted 2xl:inline">.sck.bio</span>
        </span>
      </Link>
      <Link
        href="/editor"
        aria-label="Edit your sck.bio page"
        className="ui-press inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-ui-accent px-2 text-[13px] font-semibold whitespace-nowrap text-ui-accent-ink hover:brightness-[1.04] lg:px-3"
      >
        <PenLine className="size-4" />
        <span className="hidden lg:inline">Edit page</span>
      </Link>
    </span>
  );
}

/** The notch's ticker: two copies side by side, the track slides by exactly one copy. */
function SlugTicker({ slug, className = "", domain = "", prefix = false }: { slug: string; className?: string; domain?: string; prefix?: boolean }) {
  return (
    <span className="notch-marquee relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <span className={`notch-marquee__track flex w-max whitespace-nowrap ${className}`}>
        {[0, 1].map((i) => (
          <span key={i} aria-hidden={i === 1 || undefined} className="pr-8">
            {prefix ? (
              <>
                <span className={domain}>sck.bio/</span>
                {slug}
              </>
            ) : (
              <>
                {slug}
                <span className={domain}>.sck.bio</span>
              </>
            )}
          </span>
        ))}
      </span>
    </span>
  );
}

function LiveDot({ color = "#22c55e", square, still }: { color?: string; square?: boolean; /** no ping (Vivid: the header never moves on its own) */ still?: boolean }) {
  const r = square ? "" : "rounded-full";
  return (
    <span className="relative flex size-2 shrink-0">
      {!still && <span className={`absolute inset-0 animate-ping opacity-60 [animation-duration:2.4s] ${r}`} style={{ background: color }} />}
      <span className={`relative size-2 ${r}`} style={{ background: color }} />
    </span>
  );
}

/**
 * Phones: the page link and Edit sit between the logo and your avatar. Each theme builds it its own way:
 *  studio  a black notch hanging from the top edge, concave ears, a brushed-metal rim, lime Edit
 *  vault   a NeoPOP tag: square, hairline ink edge, a 3px extrusion, tracked caps, pop Edit button
 *  fluid   a Dynamic Island: a black capsule floating in the bar, round Edit
 *  glass   a frosted capsule with a lit top edge, squircle accent Edit
 *  invite  a quiet hairline chip with your avatar and the address, black Edit (Luma's event link)
 *  debit   a capsule tinted from the palette hue, hairline edge, black round Edit
 *  vivid   a frosted glass capsule (vivid.css .v-glass), the address standing still (no ticker, no ping), a neutral
 *          round Edit with the pen in the brand hue
 */
/** Share the live page: the phone's share sheet, or copy the link where there isn't one */
export async function sharePage(slug: string) {
  const url = `https://${slug}.sck.bio`;
  try {
    if (navigator.share) return void (await navigator.share({ title: "My sck.bio page", url }));
    await navigator.clipboard.writeText(url);
    toast("Link copied", { description: `${slug}.sck.bio` });
  } catch {}
}

function MobileNotch({ skin, home }: { skin: Skin["id"]; /** Vivid: on Home the stage shows the page, so the notch tucks away */ home?: boolean }) {
  const creator = useSolo((s) => s.creator);
  const page = { href: `/${creator.slug}`, target: "_blank", title: "Open your live page" } as const;
  const edit = { href: "/editor", "aria-label": "Edit your sck.bio page" } as const;

  if (skin === "vault")
    return (
      <div className="notch-cut relative mr-0 ml-3 flex h-10 min-w-0 flex-1 items-center gap-2 self-start bg-ui-bg pr-1.5 pl-3 text-ui-ink md:hidden">
        {/* hangs from the top edge: straight sides, a 45° cut at each foot corner, a brushed-metal hairline fading
            out toward the bar. The rim is a chamfered sheet with an inner chamfered fill, leaving a 1px edge. */}
        <span aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(180deg,transparent_5%,#000_60%)]">
          <span className="notch-rim notch-rim--cut notch-cut absolute inset-0 !opacity-40" />
          <span className="notch-cut notch-cut--in absolute inset-x-px top-0 bottom-px bg-ui-bg" />
        </span>
        <Link {...page} className="relative flex min-w-0 flex-1 items-center gap-2.5">
          <LiveDot square />
          <SlugTicker slug={creator.slug} className="text-[10.5px] font-semibold tracking-[0.16em] uppercase" domain="text-ui-muted" />
        </Link>
        {/* Edit: its bottom-right is cut at 45° like the notch's foot; the 3px NeoPOP edge is stacked drop-shadows
            so it follows the cut (a box-shadow can't) */}
        <Link {...edit} className="notch-edit relative size-7 shrink-0">
          <span className="notch-edit__face notch-mono grid size-full place-items-center bg-ui-ink text-ui-bg">
            <PenLine className="size-[18px]" />
          </span>
        </Link>
      </div>
    );

  if (skin === "debit")
    return (
      <div className="debit-live mx-3 flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full pr-1 pl-3.5 md:hidden">
        <Link {...page} className="flex min-w-0 flex-1 items-center gap-2">
          <LiveDot />
          <SlugTicker slug={creator.slug} className="text-[13.5px] font-semibold" domain="font-medium text-ui-muted" />
        </Link>
        <Link {...edit} className="ui-press grid size-8 shrink-0 place-items-center rounded-full bg-ui-ink text-ui-bg">
          <PenLine className="size-4" />
        </Link>
      </div>
    );

  if (skin === "fluid")
    return (
      <div className="mx-3 flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-black pr-1 pl-3.5 text-white shadow-[0_0_0_1px_rgb(255_255_255/0.06),0_8px_20px_-10px_rgb(0_0_0/0.5)] md:hidden">
        <Link {...page} className="flex min-w-0 flex-1 items-center gap-2">
          <LiveDot />
          <SlugTicker slug={creator.slug} className="text-[12.5px] font-semibold tracking-[-0.01em]" domain="font-medium text-white/45" />
        </Link>
        <Link {...edit} className="ui-press grid size-8 shrink-0 place-items-center rounded-full bg-white text-black">
          <PenLine className="size-4" />
        </Link>
      </div>
    );

  if (skin === "glass")
    return (
      <div className="ui-sq mx-3 flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[16px] border border-[color-mix(in_oklab,var(--ui-ink)_9%,transparent)] bg-[color-mix(in_oklab,var(--ui-panel)_55%,transparent)] pr-1 pl-3 text-ui-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_8px_24px_-14px_rgb(0_0_0/0.5)] backdrop-blur-xl backdrop-saturate-150 md:hidden">
        <Link {...page} className="flex min-w-0 flex-1 items-center gap-2">
          <LiveDot color="var(--ui-accent)" />
          <SlugTicker slug={creator.slug} className="text-[12.5px] font-bold tracking-[-0.02em]" domain="font-medium text-ui-muted" />
        </Link>
        <Link {...edit} className="ui-press ui-sq grid h-8 w-9 shrink-0 place-items-center rounded-[12px] bg-ui-accent text-ui-accent-ink">
          <PenLine className="size-4" />
        </Link>
      </div>
    );

  if (skin === "invite")
    return (
      <div className="mx-3 flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-ui-line bg-ui-panel pr-1 pl-1 text-ui-ink md:hidden">
        <Link {...page} className="flex min-w-0 flex-1 items-center gap-2">
          <span className="relative shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={creator.avatar} alt="" className="size-7 rounded-full object-cover" />
            <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full shadow-[0_0_0_2px_var(--ui-panel)]" style={{ background: "var(--glow)" }} />
          </span>
          <SlugTicker slug={creator.slug} prefix className="text-[13px] font-medium" domain="text-ui-muted" />
        </Link>
        <Link {...edit} className="ui-press inline-flex h-7 shrink-0 items-center rounded-full bg-ui-accent px-3 text-[12.5px] font-semibold text-ui-accent-ink">
          Edit
        </Link>
      </div>
    );

  if (skin === "vivid")
    return (
      <div data-home={home ? "" : undefined} className="sck-notch v-glass mx-3 flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full pr-1 pl-3.5 text-ui-ink md:hidden" aria-hidden={home || undefined} inert={home || undefined}>
        <Link {...page} className="flex min-w-0 flex-1 items-center gap-2">
          <LiveDot color="var(--v-lime)" still />
          <span className="min-w-0 flex-1 truncate text-[13px] font-semibold tracking-[-0.01em]">
            {creator.slug}
            <span className="font-medium text-ui-muted">.sck.bio</span>
          </span>
        </Link>
        {/* the page's two actions live here, on every screen (DESIGN.md: one thing, one place) */}
        <button type="button" onClick={() => sharePage(creator.slug)} aria-label="Share your sck.bio page" className="v-soft v-hit grid size-8 shrink-0 place-items-center rounded-full">
          <Share2 className="size-4" strokeWidth={2.2} />
        </button>
        <Link {...edit} className="v-soft v-hit j-brand grid size-8 shrink-0 place-items-center rounded-full">
          <PenLine className="size-4" strokeWidth={2.2} />
        </Link>
      </div>
    );

  // butter: a flat cream chip, no glass or shadow; the edit is a round ink button
  if (skin === "butter")
    return (
      <div className="mx-3 flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-ui-panel pr-1 pl-3.5 text-ui-ink md:hidden">
        <Link {...page} className="flex min-w-0 flex-1 items-center gap-2">
          <LiveDot />
          <SlugTicker slug={creator.slug} className="text-[13.5px] font-bold tracking-[-0.01em]" domain="font-semibold text-ui-muted" />
        </Link>
        <Link {...edit} className="ui-press grid size-8 shrink-0 place-items-center rounded-full bg-ui-ink text-ui-bg">
          <PenLine className="size-4" strokeWidth={2.2} />
        </Link>
      </div>
    );

  // studio: the ear is a square whose corner is cut by a circle, so the notch flows into the top edge
  const ear = (side: "left" | "right") => (
    <span
      aria-hidden
      className={`absolute top-0 size-3 ${side === "left" ? "-left-3" : "-right-3"}`}
      style={{ background: `radial-gradient(circle at ${side === "left" ? "0 100%" : "100% 100%"}, transparent 11.5px, #000 12px)` }}
    />
  );
  return (
    <div className="relative mx-3 flex h-[46px] min-w-0 flex-1 items-center gap-2 self-start rounded-b-[20px] bg-black pr-1.5 pl-3 text-white md:hidden">
      {ear("left")}
      {ear("right")}
      {/* metallic rim: a 1px brushed-silver edge round the sides and foot, fading out where the notch meets the bar */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-b-[20px] [mask-image:linear-gradient(180deg,transparent_10%,#000_70%)]">
        <span className="notch-rim absolute inset-0 rounded-b-[20px]" />
      </span>
      <Link {...page} className="flex min-w-0 flex-1 items-center gap-2">
        <LiveDot />
        <SlugTicker slug={creator.slug} className="text-[12px] font-semibold tracking-[-0.01em]" domain="font-medium text-white/50" />
      </Link>
      <Link {...edit} className="ui-press grid size-8 shrink-0 place-items-center rounded-[12px] bg-ui-brand text-[var(--ui-brand-ink,#000)]">
        <PenLine className="size-4" />
      </Link>
    </div>
  );
}

const ROLE_LABEL: Record<Role, string> = { creator: "Creator Kit", brand: "Brands", admin: "Ops" };

function Identity({ role }: { role: Role }) {
  const creator = useSolo((s) => s.creator);
  const brand = useSolo((s) => s.brands.find((b) => b.id === s.brandSelf));
  if (role === "creator")
    return (
      <Link href="/kit/profile" aria-label="Your profile" className="ui-press flex items-center gap-2.5 rounded-full">
        <span className="hidden text-right leading-tight sm:block">
          <span className="block text-[13px] font-semibold whitespace-nowrap">{creator.name}</span>
          <span className="block text-[11px] text-ui-muted">{creator.plan === "pro" ? "Pro" : "Free plan"}</span>
        </span>
        <span className="hdr-avatar grid">
          <CreatorMark name={creator.name} src={creator.avatar} size={34} />
        </span>
      </Link>
    );
  if (role === "brand" && brand)
    return (
      <Link href="/brand/profile" aria-label="Your profile" className="ui-press flex items-center gap-2.5 rounded-full">
        <span className="hidden text-right leading-tight sm:block">
          <span className="flex items-center justify-end gap-1 text-[13px] font-semibold">
            {brand.name} <VerifiedBadge v={brand.verification} compact />
          </span>
          <span className="block text-[11px] text-ui-muted">{brand.contact}</span>
        </span>
        <BrandMark brand={brand} size={34} />
      </Link>
    );
  return (
    <span className="flex items-center gap-2 text-[13px] font-semibold">
      <span className="grid size-[34px] place-items-center rounded-full bg-ui-sunken">
        <Building2 className="size-4" />
      </span>
      <span className="hidden sm:inline">Solo ops</span>
    </span>
  );
}

/** Debit's tab icons: a 3D object per section */
const DEBIT_OBJ: Record<string, Obj> = { "/kit": "house", "/inbox": "inbox-tray", "/kit/store": "shopping-bags", "/kit/payouts": "money-bag" };

const isActive = (path: string, href: string) => (href === "/kit" || href === "/brand" ? path === href : path.startsWith(href));

const roleFromPath = (path: string): Role => (path.startsWith("/brand") ? "brand" : path.startsWith("/admin") ? "admin" : "creator");

/** Desktop section nav in two looks: a sunken pill track or an underline. */
function BarNav({ nav, path, look }: { nav: NavItem[]; path: string; look: NavLook }) {
  if (look === "underline")
    return (
      <nav aria-label="Sections" className="hidden items-center gap-1 self-stretch md:flex">
        {nav.map((n) => {
          const active = isActive(path, n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`relative inline-flex h-full items-center gap-1.5 px-2.5 text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors ${active ? "text-ui-ink" : "text-ui-muted hover:text-ui-ink"}`}
            >
              {n.short ?? n.label}
              {!!n.badge && <span className="grid h-4 min-w-4 place-items-center bg-ui-accent px-1 text-[9.5px] font-bold tracking-normal text-ui-accent-ink tabular-nums">{n.badge}</span>}
              {active && <motion.span layoutId="solo-nav-u" className="absolute inset-x-2.5 -bottom-px h-[2px] bg-ui-ink" transition={{ type: "spring", bounce: 0.15, duration: 0.4 }} />}
            </Link>
          );
        })}
      </nav>
    );
  if (look === "plain")
    // Invite (Luma): icon + label as quiet text; the current one is simply full ink
    return (
      <nav aria-label="Sections" className="hidden items-center gap-5 md:flex md:pl-3">
        {nav.map((n) => {
          const active = isActive(path, n.href);
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-8 items-center gap-1.5 text-[14px] font-medium transition-colors duration-150 ${active ? "text-ui-ink" : "text-ui-muted hover:text-ui-ink"}`}
            >
              <Icon className="size-4" strokeWidth={1.9} />
              <span className="hidden lg:inline">{n.label}</span>
              {!!n.badge && <span className="grid h-4 min-w-4 place-items-center rounded-full bg-ui-accent px-1 text-[10px] font-bold text-ui-accent-ink tabular-nums">{n.badge}</span>}
            </Link>
          );
        })}
      </nav>
    );
  return (
    <nav aria-label="Sections" className="hidden items-center gap-0.5 rounded-xl bg-ui-sunken p-1 md:flex">
      {nav.map((n) => {
        const active = isActive(path, n.href);
        const Icon = n.icon;
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={`relative inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-colors duration-150 ${active ? "text-ui-ink" : "text-ui-muted hover:text-ui-ink"}`}
          >
            {active && (
              <motion.span
                layoutId="solo-nav"
                className="absolute inset-0 rounded-lg bg-ui-panel shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--ui-line)]"
                transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              />
            )}
            <Icon className="relative size-3.5" strokeWidth={1.9} />
            <span className="relative hidden lg:inline">{n.label}</span>
            {!!n.badge && <span className="relative grid h-4 min-w-4 place-items-center rounded-full bg-ui-accent px-1 text-[10px] font-bold text-ui-accent-ink tabular-nums">{n.badge}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

/** Inside the app the mark is just "solo" (its o the tossing bolt coin); the Creator Kit lockup stays on the landing page. */
function HomeLogo({ role }: { role: Role }) {
  return (
    <Link href={role === "creator" ? "/kit" : role === "brand" ? "/brand" : "/admin"} aria-label="SCK home" className="ui-press flex shrink-0 items-center gap-2.5">
      {/* the SCK chrome logo, live: S and C roll into balls and K tumbles into a cube, then back (components/sck-logo-morph) */}
      <SckLogoMorph className="block h-[22px] w-[67px] overflow-visible" />
      {role !== "creator" && <span className="rounded-md bg-ui-sunken px-1.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-ui-muted uppercase">{ROLE_LABEL[role]}</span>}
    </Link>
  );
}

/**
 * Phones (every frame but the dock): bottom tabs. The active tab sits in a soft glow and its icon
 * plays its own little move (house hops, tray drops, bag swings...) each time it turns active;
 * the key swap remounts the icon so the CSS animation replays.
 */
function BottomTabs({ nav, path }: { nav: NavItem[]; path: string }) {
  if (nav.length < 2) return null;
  return (
    <nav className="kb-hide skin-tabs fixed inset-x-0 bottom-0 z-30 border-t border-ui-line bg-ui-panel/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <div className="mx-auto flex max-w-md">
        {nav.filter((n) => !n.desktopOnly).map((n) => {
          const active = isActive(path, n.href) || !!n.also?.some((h) => path.startsWith(h));
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`tab-glow relative flex h-[58px] flex-1 flex-col items-center justify-center gap-1 text-[10.5px] font-semibold ${active ? "text-ui-ink" : "text-ui-muted"}`}
            >
              {/* Studio's brushed-metal line over the active tab; hidden in every other skin */}
              {active && <motion.span layoutId="solo-tab-line" aria-hidden className="tab-line" transition={{ type: "spring", bounce: 0.2, duration: 0.45 }} />}
              <span className="relative">
                {/* glow + per-icon move are Vault and Studio only (globals.css scopes .tab-glow/.tab-ico to them) */}
                <span key={active ? "on" : "off"} data-anim={active ? n.anim ?? "pop" : undefined} className="tab-ico block">
                  <Icon className="size-[21px]" strokeWidth={active ? 2.3 : 1.8} />
                </span>
                {!!n.badge && <span className="absolute -top-1 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-ui-accent px-1 text-[9px] font-bold text-ui-accent-ink">{n.badge}</span>}
              </span>
              <span className="relative">{n.short ?? n.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * Fluid: a floating dock on every screen size. The active tab is an ink pill that
 * morphs to the next one on a spring, and it is the only one that shows its name.
 */
function Dock({ nav, path, calm }: { nav: NavItem[]; path: string; /** Vivid: no overshoot, and the other tabs glide aside as the active one widens */ calm?: boolean }) {
  if (nav.length < 2) return null;
  return (
    <nav aria-label="Sections" className="kb-hide pointer-events-none fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-30 flex justify-center px-3">
      <div className="dock pointer-events-auto flex items-center gap-0.5 rounded-full bg-ui-panel/85 p-1.5 backdrop-blur-xl">
        {nav.map((n) => {
          const active = isActive(path, n.href);
          const Icon = n.icon;
          return (
            <MotionLink
              key={n.href}
              href={n.href}
              aria-label={n.label}
              aria-current={active ? "page" : undefined}
              layout={calm ? "position" : undefined}
              transition={calm ? V_SPRING : undefined}
              className={`dock-item relative h-11 items-center gap-2 rounded-full px-3.5 text-[13.5px] font-semibold ${active ? "text-ui-bg" : "text-ui-muted hover:text-ui-ink"} ${n.desktopOnly ? "hidden sm:flex" : "flex"}`}
            >
              {active && <motion.span layoutId="solo-dock" className="dock-pill absolute inset-0 rounded-full bg-ui-ink" transition={calm ? V_SPRING : { type: "spring", bounce: 0.28, duration: 0.5 }} />}
              <span className="relative">
                <Icon className="size-[19px]" strokeWidth={active ? 2.3 : 1.9} />
                {!!n.badge && !active && <span className="absolute -top-1.5 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-[#ff3b30] px-1 text-[9.5px] font-bold text-white">{n.badge}</span>}
              </span>
              {active && (
                <motion.span
                  initial={{ opacity: 0, filter: "blur(4px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  transition={calm ? { duration: 0.2, ease: V_EASE, delay: 0.04 } : { duration: 0.25 }}
                  className="relative whitespace-nowrap"
                >
                  {n.short ?? n.label}
                </motion.span>
              )}
            </MotionLink>
          );
        })}
      </div>
    </nav>
  );
}

const MotionLink = motion.create(Link);

/**
 * Vivid (DESIGN.md 3.5): Solo's wide tab bar. A charcoal glass bar the width of the phone, icon over label per tab,
 * the open tab a soft lighter pill that slides on tap (not when the route lands). Scrolling down compacts it
 * (labels fade, the bar settles smaller); scrolling up brings it back. Compositor-only: nothing changes size.
 */
function VividTabBar({ nav, path }: { nav: NavItem[]; path: string }) {
  const tabs = nav.filter((n) => !n.desktopOnly);
  const [tap, setTap] = useState<{ i: number; from: string } | null>(null);
  const routed = tabs.findIndex((n) => isActive(path, n.href) || !!n.also?.some((h) => path.startsWith(h)));
  const active = tap && tap.from === path ? tap.i : routed;
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    el.removeAttribute("data-compact");
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 24) el.removeAttribute("data-compact");
      else if (y - last > 6) el.setAttribute("data-compact", "");
      else if (last - y > 6) el.removeAttribute("data-compact");
      else return;
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [path]);
  if (tabs.length < 2) return null;
  return (
    <nav aria-label="Sections" className="kb-hide pointer-events-none fixed inset-x-0 bottom-[max(18px,env(safe-area-inset-bottom))] z-30 px-4 md:hidden">
      <div ref={bar} className="vtb" style={{ "--n": tabs.length, "--i": Math.max(0, active) } as CSSProperties}>
        <div className="vtb-skin v-glass" />
        {active >= 0 && <span aria-hidden className="vtb-on" />}
        <div className="vtb-row">
          {tabs.map((n, i) => {
            const on = i === active;
            const Icon = n.icon;
            return (
              <Link
                key={n.href}
                href={n.href}
                onPointerDown={() => setTap({ i, from: path })}
                onClick={() => setTap({ i, from: path })}
                aria-current={on ? "page" : undefined}
                aria-label={n.label}
                className={`vtb-tab ${on ? "is-on" : ""}`}
              >
                <span className="vtb-icon">
                  <Icon className="size-[21px]" strokeWidth={on ? 2.2 : 1.8} />
                  {!!n.badge && <span className="vtb-badge">{n.badge}</span>}
                </span>
                <span className="vtb-label">{n.short ?? n.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

/** Tab order, left to right, for working out which side a screen comes in from. Off-bar pages (profile…) have no side. */
const tabIndex = (nav: NavItem[], path: string) => nav.findIndex((n) => isActive(path, n.href));

/**
 * Vivid: the page enters from the side of the tab you tapped (14px + fade, 240ms), so moving between tabs reads as
 * travel, not a cut. Not keyed: Next keeps visited pages alive under <Activity>, and a remount would throw that away.
 * After the first navigation it marks itself data-nav="tab", which switches off each page's own first-load entrance
 * (globals.css), so a tab switch has one move, not two.
 */
function TabStage({ nav, path, children }: { nav: NavItem[]; path: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useSlideOnChange(
    ref,
    path,
    (from, to) => {
      const a = tabIndex(nav, from);
      const b = tabIndex(nav, to);
      return a < 0 || b < 0 ? 0 : b - a;
    },
    { onMove: (node) => node.setAttribute("data-nav", "tab") },
  );
  return (
    <div ref={ref} className="flex min-h-0 flex-1 flex-col">
      {children}
    </div>
  );
}

/**
 * App chrome for every Solo surface. The app theme (skins.ts) picks the frame:
 *  bar       top bar on desktop, bottom tabs on phones (Studio, Vault)
 *  dock      a floating dock on every screen (Fluid)
 * Rendered once by the (solo) layout, so it stays mounted across navigations and the
 * nav highlight slides between tabs instead of re-entering.
 */
export function SoloFrame({ children }: { children: ReactNode }) {
  const path = usePathname();
  const role = roleFromPath(path);
  const nav = useNav(role);
  const skin = useSkin();
  const right = (
    <div className="ml-auto flex items-center gap-2">
      {role === "creator" && (
        <span className="hidden md:contents">
          <PageButton />
        </span>
      )}
      {/* Vault phones: the creator's avatar sits inside the notch instead */}
      {role === "creator" && skin.id === "vault" ? (
        <span className="hidden md:contents">
          <Identity role={role} />
        </span>
      ) : (
        <Identity role={role} />
      )}
    </div>
  );

  if (skin.frame === "float")
    return (
      <SpringFrame
        tabs={nav.map((n) => ({ ...n, active: isActive(path, n.href) || !!n.also?.some((h) => path.startsWith(h)) }))}
        logo={<HomeLogo role={role} />}
        right={right}
        creator={role === "creator"}
      >
        <ChromePrefs />
        {children}
        {skin.id !== "vivid" && <RoleSwitch />}
      </SpringFrame>
    );

  if (skin.frame === "dock")
    return (
      <div className="app flex min-h-dvh flex-col bg-ui-bg text-ui-ink">
        <ChromePrefs />
        <header className="ed-top kb-hide-md sticky top-0 z-30 bg-ui-bg/80 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-0 px-3 sm:px-5 md:gap-4">
            <HomeLogo role={role} />
            {role === "creator" && <MobileNotch skin={skin.id} home={path === "/kit"} />}
            {right}
          </div>
        </header>
        {skin.id === "vivid" ? (
          <TabStage nav={nav} path={path}>
            {children}
          </TabStage>
        ) : (
          children
        )}
        {skin.id !== "vivid" && <RoleSwitch />}
        {skin.id === "vivid" ? <VividTabBar nav={nav} path={path} /> : <Dock nav={nav} path={path} />}
      </div>
    );

  return (
    <div className="app flex min-h-dvh flex-col bg-ui-bg text-ui-ink">
      <ChromePrefs />
      {/* top bar: same build as the editor's (h-14 panel bar, Solo × Creator Kit lockup, sliding nav) */}
      <header className="ed-top kb-hide-md skin-bar sticky top-0 z-30 border-b border-ui-line bg-ui-panel/90 backdrop-blur-xl">
        <div className="bar-row mx-auto flex h-14 max-w-6xl items-center gap-0 px-3 sm:px-5 md:gap-4">
          <HomeLogo role={role} />
          <BarNav nav={nav} path={path} look={skin.nav} />
          {role === "creator" && <MobileNotch skin={skin.id} home={path === "/kit"} />}
          {right}
        </div>
      </header>

      {children}

      {skin.id !== "vivid" && <RoleSwitch />}
      {skin.id === "debit" && role === "creator" ? (
        // Debit phones: the usual tabs, each icon a 3D object in brushed metal
        <DebitTabs
          tabs={nav
            .filter((n) => !n.desktopOnly)
            .map((n) => ({
              href: n.href,
              label: n.label,
              obj: DEBIT_OBJ[n.href] ?? "house",
              badge: n.badge,
              anim: n.anim,
              active: isActive(path, n.href),
            }))}
        />
      ) : (
      /* Vault phones: Profile takes the Payouts tab; payouts live inside the profile page */
      <BottomTabs
        nav={
          skin.id === "vault" && role === "creator"
            ? nav.map((n) => (n.href === "/kit/payouts" ? { href: "/kit/profile", label: "Profile", icon: UserRound, anim: "pop", also: ["/kit/payouts"] } : n))
            : nav
        }
        path={path}
      />
      )}
    </div>
  );
}

/** A page's content area inside the persistent frame. `bleed` pages (chats) manage their own height and padding. */
export function AppShell({ children, bleed }: { role?: Role; children: ReactNode; bleed?: boolean }) {
  return <main className={bleed ? "flex min-h-0 flex-1 flex-col" : "mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-36 sm:px-6 md:pb-24"}>{children}</main>;
}
