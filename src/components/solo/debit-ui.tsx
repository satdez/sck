"use client";

/**
 * Debit theme primitives (after CRED's current app). Styles live in globals.css under "Debit".
 * Objects come from the set picked in Preferences: generated sets in public/icons/<set> (scripts/icons). The tab
 * bar shows them in greyscale so they read as CRED's brushed-metal icons.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { useObjects } from "./skins";

export type Obj =
  | "house"
  | "inbox-tray"
  | "briefcase"
  | "shopping-bags"
  | "money-bag"
  | "bust-in-silhouette"
  | "bar-chart"
  | "page-facing-up"
  | "spiral-calendar"
  | "memo"
  | "high-voltage"
  | "gem-stone"
  | "coin"
  | "locked"
  | "link"
  | "rocket"
  | "speech-balloon"
  | "robot"
  | "package"
  | "telephone-receiver"
  | "hot-beverage"
  | "globe-with-meridians";

/** What each object means, as named in the generated sets (scripts/icons/manifest.json). */
const MEANING: Record<Obj, string> = {
  house: "home",
  "inbox-tray": "inbox",
  briefcase: "deals",
  "shopping-bags": "store",
  "money-bag": "payouts",
  "bust-in-silhouette": "profile",
  "globe-with-meridians": "bio-page",
  robot: "dm-automation",
  "speech-balloon": "dm-automation",
  package: "digital-product",
  "telephone-receiver": "paid-call",
  "high-voltage": "priority-dm",
  "hot-beverage": "tips",
  "bar-chart": "analytics",
  "page-facing-up": "media-kit",
  "spiral-calendar": "calendar",
  memo: "caption",
  "gem-stone": "pro",
  link: "link",
  coin: "coins",
  locked: "escrow",
  rocket: "launch",
};
/** every set has both sheets (scripts/icons/manifest.json), so each object maps straight to its file */
export function objSrc(name: Obj, set: string) {
  return `/icons/${set}/${MEANING[name]}.png`;
}

export function Obj3D({ name, size = 32, metal, className = "" }: { name: Obj; size?: number; metal?: boolean; className?: string }) {
  const set = useObjects();
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={objSrc(name, set)}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={`debit-obj pointer-events-none shrink-0 select-none ${metal ? "debit-metal" : ""} ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** NeoPOP's elevated button: a lit face on a solid edge, right and bottom. The one money action per region. */
export function Pop({ href, onClick, children, className = "" }: { href?: string; onClick?: () => void; children: ReactNode; className?: string }) {
  const cls = `debit-pop inline-flex h-11 items-center justify-center gap-1.5 px-6 text-[15px] font-semibold whitespace-nowrap ${className}`;
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}
