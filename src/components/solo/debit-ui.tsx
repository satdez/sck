"use client";

/**
 * Debit theme primitives (after CRED's current app). Styles live in globals.css under "Debit".
 * Objects come from the set picked in Preferences: generated sets in public/icons/<set> (scripts/icons). The tab
 * bar shows them in greyscale so they read as CRED's brushed-metal icons.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import {
  Briefcase, ChartBar, ChatCircleDots, Coffee, Coins, Diamond, DeviceMobile, House, Images, LinkSimple, Lightning,
  Lock, Package, PenNib, Phone, Rocket, ShoppingBag, Tray, User, Wallet, CalendarDots,
} from "@phosphor-icons/react";
import { Orb, type OrbGlyph, type OrbHue } from "../orb";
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
  | "globe-with-meridians"
  // added with the neon add-on sheets (icon-assets/sck-neon/sheet-raw-2/3.png)
  | "check-mark"
  | "rosette"
  | "bell"
  | "play-button"
  | "banknote"
  | "clapper-board"
  | "counterclockwise-arrows"
  | "classical-building"
  | "cloud-upload"
  | "paper-plane"
  | "sparkles"
  | "busts-in-silhouette"
  | "envelope"
  | "handshake"
  | "megaphone"
  | "convenience-store";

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
  "check-mark": "approved",
  rosette: "verified",
  bell: "bell",
  "play-button": "live",
  banknote: "cash",
  "clapper-board": "draft",
  "counterclockwise-arrows": "revision",
  "classical-building": "bank",
  "cloud-upload": "upload",
  "paper-plane": "send",
  sparkles: "smart-match",
  "busts-in-silhouette": "followers",
  envelope: "email",
  handshake: "paid-collab",
  megaphone: "open-collab",
  "convenience-store": "shop-page",
};
/** Meanings only some sets draw (the neon add-ons so far): a set has them only if it lists them in PARTIAL. */
const LISTED_ONLY = new Set(["draft", "revision", "bank", "upload", "send", "smart-match", "followers", "email", "paid-collab", "open-collab", "shop-page"]);
/**
 * Sets still being generated, and what they have so far. Every other set has both sheets (scripts/icons/manifest.json).
 * Glass (Spring): sheet A plus pro, caption, review, cash; digital-product is the shopping bag until its own arrives.
 * Glass black: sheet A (light pages); the rest of Glass keeps its CSS graphite filter there.
 */
const GLASS_A = ["home", "inbox", "store", "payouts", "launch", "link", "live", "bell", "calendar", "dm-automation", "paid-call", "priority-dm", "tips", "bio-page", "media-kit", "analytics", "digital-product"];
const PARTIAL: Record<string, Set<string>> = {
  // Neon glass (Vivid): frosted glass lit from inside, on black. Cut from icon-assets/sck-neon/sheet-raw.png by cut.py
  // plus the add-on sheets 2 and 3, cut by cut-more.py (alerts, post-live and sales are also saved as bell, live and cash)
  neon: new Set(["bio-page", "dm-automation", "digital-product", "store", "paid-call", "priority-dm", "tips", "analytics", "media-kit", "calendar", "caption", "payouts", "inbox",
    "home", "deals", "profile", "pro", "link", "coins", "escrow", "launch", "approved", "verified", "bell", "live", "cash",
    "draft", "revision", "bank", "upload", "send", "smart-match", "followers", "email", "paid-collab", "open-collab", "shop-page"]),
  glass: new Set([...GLASS_A, "pro", "caption", "review", "cash"]),
  "glass-black": new Set(GLASS_A),
  // Butter (the Butter theme's clay set): sheet A so far; the rest keep their line icons until sheet B is cut
  butter: new Set(["home", "inbox", "deals", "store", "payouts", "profile", "bio-page", "dm-automation", "digital-product", "paid-call", "priority-dm", "tips", "analytics", "media-kit", "calendar", "caption"]),
  // Clay: matte clay with Solo lime, one drawing for both modes (mid-tone bodies hold contrast on white and black).
  // Cut from raw-iconset by scripts/icons/cut-tiles.py; no invoice, brief, contract, deadline, dispute or pro yet.
  clay: new Set(["home", "inbox", "deals", "store", "payouts", "profile", "bio-page", "dm-automation", "digital-product", "paid-call", "priority-dm", "tips", "analytics", "media-kit", "calendar", "caption", "escrow", "coins", "cash", "verified", "review", "live", "approved", "bell", "link", "launch"]),
};
/** Sets drawn twice: white porcelain for dark pages, this black one for light pages. CSS shows one (globals.css). */
const BLACK: Record<string, string> = { glass: "glass-black" };
/** While a set is being generated, the set it borrows its missing objects from. */
const BORROW: Record<string, string> = {};

/**
 * "orb": no PNGs, the object is drawn in code as a Vivid glass orb (packages/vivid/orb.css) lit by the page's shared
 * light. Glyph and hue per meaning; hues follow Vivid's roles (lime money, pink social, violet rewards, cyan data).
 */
const ORB: Record<string, [OrbGlyph, OrbHue]> = {
  home: [House, "blue"],
  inbox: [Tray, "blue"],
  deals: [Briefcase, "violet"],
  store: [ShoppingBag, "pink"],
  payouts: [Wallet, "lime"],
  profile: [User, "blue"],
  "bio-page": [DeviceMobile, "lime"],
  "dm-automation": [ChatCircleDots, "pink"],
  "digital-product": [Package, "violet"],
  "paid-call": [Phone, "lime"],
  "priority-dm": [Lightning, "orange"],
  tips: [Coffee, "sun"],
  analytics: [ChartBar, "cyan"],
  "media-kit": [Images, "violet"],
  calendar: [CalendarDots, "orange"],
  caption: [PenNib, "pink"],
  pro: [Diamond, "violet"],
  link: [LinkSimple, "cyan"],
  coins: [Coins, "lime"],
  escrow: [Lock, "violet"],
  launch: [Rocket, "pink"],
};

/** the set itself has this object */
export const objOwn = (name: Obj, set: string) => (PARTIAL[set] ? PARTIAL[set].has(MEANING[name]) : !LISTED_ONLY.has(MEANING[name]));
/**
 * The folder that draws this object for a tone, best first: the set's own tone, then the set it borrows from.
 * White (dark pages) never falls back to black; black (light pages) falls back to the white one (Glass's CSS filter).
 */
function folder(name: Obj, set: string, ink?: "black") {
  const b = BORROW[set];
  const tries = ink ? [BLACK[set], b && BLACK[b], set, b] : [set, b];
  return tries.find((s) => s && objOwn(name, s));
}
export const objHas = (name: Obj, set: string) => !!(folder(name, set) || folder(name, set, "black"));
/** drawn differently per tone, so the page's mode picks one */
export const objTwoTone = (name: Obj, set: string) => folder(name, set) !== folder(name, set, "black");

export function objSrc(name: Obj, set: string, ink?: "black") {
  return `/icons/${folder(name, set, ink) ?? folder(name, set, ink ? undefined : "black") ?? set}/${MEANING[name]}.png`;
}

export function Obj3D({ name, size = 32, metal, className = "" }: { name: Obj; size?: number; metal?: boolean; className?: string }) {
  const set = useObjects();
  if (set === "orb") {
    // meanings the orb set has no glyph for show the line icon (CSS), not a stray house
    if (!ORB[MEANING[name]]) return <span data-obj-missing hidden />;
    const [glyph, hue] = ORB[MEANING[name]];
    return <Orb icon={glyph} hue={hue} size={size} className={`debit-obj pointer-events-none shrink-0 select-none ${className}`} />;
  }
  // the set has no such object yet: mark the spot, and CSS shows the line icon beside it instead (globals.css)
  if (!objHas(name, set)) return <span data-obj-missing hidden />;
  const cls = `debit-obj pointer-events-none shrink-0 select-none ${metal ? "debit-metal" : ""} ${className}`;
  if (objTwoTone(name, set))
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={objSrc(name, set)} alt="" width={size} height={size} draggable={false} className={`obj-on-dark ${cls}`} style={{ width: size, height: size }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={objSrc(name, set, "black")} alt="" width={size} height={size} draggable={false} className={`obj-on-light ${cls}`} style={{ width: size, height: size }} />
      </>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={objSrc(name, set)}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={cls}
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

/**
 * A line-icon well (children) that becomes the 3D object when objects are on and the set has it; otherwise the
 * well stays (globals.css "ui-ico-flat / ui-ico-3d"). The well keeps its own layout inside the swap wrapper.
 */
export function ObjOr({ obj, size, className = "", children }: { obj: Obj; size: number; className?: string; children: ReactNode }) {
  return (
    <span className={`grid shrink-0 ${className}`}>
      <span className="ui-ico-flat">{children}</span>
      <span className="ui-ico-3d hidden place-items-center" style={{ width: size, height: size }}>
        <Obj3D name={obj} size={size} />
      </span>
    </span>
  );
}
