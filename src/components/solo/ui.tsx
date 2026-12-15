"use client";

import { Clock } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Tone } from "@/lib/solo/stages";
import type { Brand } from "@/lib/solo/types";
import { SPRING } from "@/lib/spring";
import { SPRINGY, useSkin } from "./skins";
import { VerifiedSeal } from "./verified-seal";
import { Obj3D, type Obj } from "./debit-ui";

/* Shared primitives for the Solo app chrome. Built on the --ui-* tokens (light/dark follow the OS). */

/** Logos replaced since brands were first saved: a device keeps its saved brands (and their old logo paths), so swap here.
 * boAt: the small black app icon became the official vector wordmark (boat-lifestyle.com). */
const LOGO_SWAPS: Record<string, string> = { "/demo/brands/boat.png": `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/brands/boat.svg` };

export function BrandMark({ brand, size = 40 }: { brand: Pick<Brand, "initials" | "tint" | "name" | "logo">; size?: number }) {
  if (brand.logo) {
    return (
      <span
        className="grid shrink-0 place-items-center overflow-hidden bg-white shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]"
        style={{ width: size, height: size, borderRadius: size * 0.3 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO_SWAPS[brand.logo] ?? brand.logo} alt="" className="size-[72%] object-contain" />
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center font-heading font-semibold text-white"
      style={{ width: size, height: size, borderRadius: size * 0.3, background: brand.tint, fontSize: size * 0.36 }}
    >
      {brand.initials}
    </span>
  );
}

/** A person: their photo when we have one, initials otherwise. */
export function Person({ name, src, size = 36 }: { name: string; src?: string; size?: number }) {
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-ui-sunken font-semibold text-ui-muted" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
    </span>
  );
}

export function CreatorMark({ name, src, size = 40 }: { name: string; src?: string; size?: number }) {
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="creator-mark shrink-0 rounded-full object-cover shadow-[0_0_0_2px_var(--ui-accent)]" style={{ width: size, height: size }} />;
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full bg-ui-accent font-heading font-semibold text-ui-accent-ink"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}

export function VerifiedBadge({ v, compact }: { v: Brand["verification"]; compact?: boolean }) {
  if (v === "verified")
    return (
      // the gold rosette seal (see /logo); with text when there's room
      <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-ui-ink" title="Verified by Solo">
        <VerifiedSeal size={compact ? 17 : 16} title="Verified by Solo" />
        {!compact && "Verified"}
      </span>
    );
  if (v === "pending")
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ui-sunken px-1.5 py-0.5 text-[11px] font-medium text-ui-muted">
        <Clock className="size-3" />
        {!compact && "In review"}
      </span>
    );
  return null;
}

const toneCls: Record<Tone, string> = {
  neutral: "bg-ui-sunken text-ui-muted",
  accent: "bg-ui-ink/[0.07] text-ui-ink dark:bg-white/10",
  good: "bg-[#22c55e]/14 text-[#15803d] dark:text-[#6ee7a0]",
  warn: "bg-[#f59e0b]/16 text-[#b45309] dark:text-[#fbbf5a]",
  bad: "bg-[#ef4444]/14 text-[#b91c1c] dark:text-[#ff8a8a]",
};

export function Chip({ tone = "neutral", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span data-tone={tone} className={`ui-chip inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${toneCls[tone]} ${className}`}>{children}</span>;
}

/*
 * Button hierarchy. Pick by what the action does, not by how important the screen feels.
 *
 *  primary (lime)  The one action that creates something or moves money / a deal forward:
 *                  New offer, New automation, Fund, Accept brief, Send brief, Pay, Save in a sheet.
 *                  At most ONE per region (page header, sheet footer, deal panel). Never in a list row.
 *  solid (white)   The main action inside a repeated item (a row, a card in a list, a queue entry):
 *                  Answer, Join, Upload draft, Review, Verify, Pass. Ink on dark, black on light.
 *  tonal           A functional action that serves the screen but doesn't finish anything: Shuffle, Add block,
 *                  Done (closing a sheet). The page's opposite (white on dark, black on light), not the primary's colour.
 *  ghost           The alternative beside either: View shop, Mark done, Edit, Counter.
 *  quiet           Undo or step back: Refund, Cancel, Ignore, Remove.
 *  danger          Destructive: Report, Delete.
 */
type BtnVariant = "primary" | "tonal" | "solid" | "ghost" | "quiet" | "danger";
const btnCls: Record<BtnVariant, string> = {
  /* the editor's Publish button: accent fill, lip/flat/pill per the chrome preference */
  primary: "ui-cta hover:brightness-[1.04]",
  tonal: "ui-tonal",
  solid: "bg-ui-ink text-ui-bg hover:opacity-90",
  ghost: "bg-ui-panel text-ui-ink shadow-[inset_0_0_0_1px_var(--ui-line)] hover:bg-ui-sunken",
  quiet: "text-ui-muted hover:bg-ui-sunken hover:text-ui-ink",
  danger: "bg-ui-panel text-[#dc2626] shadow-[inset_0_0_0_1px_var(--ui-line)] hover:bg-[#ef4444]/8",
};

export function Btn({
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: "sm" | "md" | "lg" }) {
  const sz = size === "sm" ? "h-8 px-3 text-[13px] rounded-lg" : size === "lg" ? "h-11 px-5 text-[15px] rounded-xl" : "h-9 px-4 text-sm rounded-xl";
  return (
    <button
      type="button"
      {...rest}
      className={`ui-press ui-btn ui-btn--${variant} inline-flex shrink-0 items-center justify-center gap-1.5 font-semibold whitespace-nowrap disabled:pointer-events-none disabled:opacity-40 ${sz} ${btnCls[variant]} ${className}`}
    />
  );
}

/** A card on the app surface. Inner radius rule: children with padding p use radius (20 - p). */
export function Card({ children, className = "", as: As = "section" }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" }) {
  return <As className={`ui-card rounded-2xl border border-ui-line bg-ui-panel ${className}`}>{children}</As>;
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="ui-eyebrow text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">{children}</h2>
      {action}
    </div>
  );
}

/**
 * A section that opens and closes (Breakdown, To do...). Height and opacity ease together on the editor's curve, and
 * the content settles 6px into place; closing is a touch quicker. Instant with reduced motion (OS or Preferences).
 */
export function Collapse({ open, children, className = "" }: { open: boolean; children: ReactNode; className?: string }) {
  const osReduce = useReducedMotion();
  const reduce = osReduce || (typeof document !== "undefined" && document.documentElement.dataset.uiMotion === "reduced");
  const ease = [0.23, 1, 0.32, 1] as const;
  // Spring: height on Apple's smooth spring, the content rising out of a blur a beat behind it
  const spring = SPRINGY.has(useSkin().id);
  const open_ = reduce ? { duration: 0 } : spring ? SPRING.smooth : { duration: 0.28, ease };
  const close_ = reduce ? { duration: 0 } : spring ? SPRING.quick : { duration: 0.2, ease };
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={reduce ? false : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1, transition: open_ }}
          exit={{ height: 0, opacity: 0, transition: close_ }}
          className={`overflow-hidden ${className}`}
        >
          <motion.div
            initial={reduce ? false : { y: spring ? -10 : -6, filter: spring ? "blur(4px)" : "blur(0px)" }}
            animate={{ y: 0, filter: "blur(0px)", transition: reduce ? { duration: 0 } : spring ? SPRING.snappy : { duration: 0.32, ease } }}
            exit={{ y: -6, filter: spring ? "blur(4px)" : "blur(0px)", transition: close_ }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** obj: the 3D object shown instead of the line icon when objects are on (and the set has it) */
export function Empty({ icon, obj, title, body }: { icon: ReactNode; obj?: Obj; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <span className="grid">
        <span className={`ui-empty-ico grid size-11 place-items-center rounded-2xl bg-ui-sunken text-ui-muted ${obj ? "ui-ico-flat" : ""}`}>{icon}</span>
        {obj && <span className="ui-ico-3d hidden size-14 place-items-center"><Obj3D name={obj} size={56} /></span>}
      </span>
      <p className="font-semibold">{title}</p>
      <p className="max-w-[32ch] text-sm text-pretty text-ui-muted">{body}</p>
    </div>
  );
}
