"use client";

/**
 * Switchable icons. Same names as the lucide-react exports they replace, so a file opts in by changing
 * its import to "@/components/icons". Each icon renders Lucide, Phosphor or Iconoir per the Icons
 * preference (UiPrefs.icons / iconWeight). Not every lucide icon is here yet: only the visible surfaces
 * (nav, Creator Kit, Home, Payouts, Preferences, role dial). Add one line to ICONS to cover another.
 */
import {
  ArrowCounterClockwise as PhUndo,
  ArrowUpRight as PhArrowUpRight,
  Bank as PhBank,
  Briefcase as PhBriefcase,
  Buildings as PhBuildings,
  CalendarBlank as PhCalendar,
  CaretRight as PhCaretRight,
  CaretUp as PhCaretUp,
  ChartBar as PhChartBar,
  ChatCircleDots as PhChat,
  Check as PhCheck,
  Coffee as PhCoffee,
  DownloadSimple as PhDownload,
  FileText as PhFileText,
  Globe as PhGlobe,
  House as PhHouse,
  Lightning as PhLightning,
  LockSimple as PhLock,
  Monitor as PhMonitor,
  Moon as PhMoon,
  Package as PhPackage,
  PencilSimple as PhPencil,
  Phone as PhPhone,
  ShieldCheck as PhShieldCheck,
  ShoppingBag as PhShoppingBag,
  SlidersHorizontal as PhSliders,
  Sparkle as PhSparkle,
  Sun as PhSun,
  Tray as PhTray,
  User as PhUser,
  Wallet as PhWallet,
  type Icon as PhIcon,
} from "@phosphor-icons/react";
import {
  ArrowUpRight as IoArrowUpRight,
  Bank as IoBank,
  Box3dCenter as IoBox,
  Building as IoBuilding,
  Calendar as IoCalendar,
  ChatLines as IoChat,
  Check as IoCheck,
  CoffeeCup as IoCoffee,
  Computer as IoComputer,
  ControlSlider as IoSliders,
  Download as IoDownload,
  EditPencil as IoPencil,
  Flash as IoFlash,
  Globe as IoGlobe,
  HalfMoon as IoMoon,
  HomeSimple as IoHome,
  Lock as IoLock,
  MailIn as IoInbox,
  NavArrowRight as IoNavRight,
  NavArrowUp as IoNavUp,
  Page as IoPage,
  Phone as IoPhone,
  ShieldCheck as IoShieldCheck,
  ShoppingBag as IoShoppingBag,
  Sparks as IoSparks,
  StatsReport as IoStats,
  Suitcase as IoSuitcase,
  SunLight as IoSun,
  Undo as IoUndo,
  User as IoUser,
  Wallet as IoWallet,
} from "iconoir-react";
import {
  ArrowUpRight as LuArrowUpRight,
  BarChart3 as LuBarChart3,
  Briefcase as LuBriefcase,
  Building2 as LuBuilding2,
  CalendarDays as LuCalendarDays,
  Check as LuCheck,
  ChevronRight as LuChevronRight,
  ChevronUp as LuChevronUp,
  Coffee as LuCoffee,
  Download as LuDownload,
  FileText as LuFileText,
  Globe as LuGlobe,
  Home as LuHome,
  Inbox as LuInbox,
  Landmark as LuLandmark,
  Lock as LuLock,
  MessageCircleReply as LuMessageCircleReply,
  Monitor as LuMonitor,
  Moon as LuMoon,
  Package as LuPackage,
  PenLine as LuPenLine,
  PhoneCall as LuPhoneCall,
  RotateCcw as LuRotateCcw,
  ShieldCheck as LuShieldCheck,
  ShoppingBag as LuShoppingBag,
  SlidersHorizontal as LuSlidersHorizontal,
  Sparkles as LuSparkles,
  Sun as LuSun,
  UserRound as LuUserRound,
  Wallet as LuWallet,
  Zap as LuZap,
  type LucideIcon,
} from "lucide-react";
import { useSyncExternalStore, type ComponentType, type CSSProperties, type SVGProps } from "react";
import { DEFAULT_PREFS, isStyleFrame, normalizePrefs, prefsFromSearch, prefsKey, type UiPrefs } from "./editor/prefs";

export type IconSet = UiPrefs["icons"];
export type IconWeight = UiPrefs["iconWeight"];
export interface IconProps {
  className?: string;
  strokeWidth?: number;
  style?: CSSProperties;
}
type IoIcon = ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number }>;

/* ───── the current set, read once and cached until the prefs change ───── */

let cache: string | null = null;
function read(): string {
  if (cache) return cache;
  let stored: Partial<UiPrefs> | null = null;
  try {
    stored = JSON.parse(localStorage.getItem(prefsKey()) ?? "null");
  } catch {
    /* storage blocked (e.g. a third-party embed): the link alone decides */
  }
  try {
    const p = normalizePrefs({ ...stored, ...(isStyleFrame() ? null : prefsFromSearch(location.search)) });
    cache = `${p.icons}:${p.iconWeight}`;
  } catch {
    cache = `${DEFAULT_PREFS.icons}:${DEFAULT_PREFS.iconWeight}`;
  }
  return cache;
}
function subscribe(cb: () => void) {
  const fire = () => {
    cache = null;
    cb();
  };
  const onStorage = (e: StorageEvent) => e.key === prefsKey() && fire();
  window.addEventListener("sck-ui-prefs", fire);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("sck-ui-prefs", fire);
    window.removeEventListener("storage", onStorage);
  };
}
const SERVER = `${DEFAULT_PREFS.icons}:${DEFAULT_PREFS.iconWeight}`;

export function useIconSet(): { set: IconSet; weight: IconWeight } {
  const [set, weight] = useSyncExternalStore(subscribe, read, () => SERVER).split(":") as [IconSet, IconWeight];
  return { set, weight };
}

/* ───── one renderer per pack ───── */

type Trio = [LucideIcon, PhIcon, IoIcon];

/** A heavier stroke at the call site means "active" (a selected tab): Phosphor shows it filled. */
const phWeight = (weight: IconWeight, strokeWidth?: number): IconWeight =>
  (strokeWidth ?? 2) >= 2.2 && weight !== "duotone" && weight !== "fill" ? "fill" : weight;

export function renderIcon([Lu, Ph, Io]: Trio, set: IconSet, weight: IconWeight, { className, strokeWidth, style }: IconProps) {
  if (set === "phosphor") return <Ph aria-hidden className={className} style={style} weight={phWeight(weight, strokeWidth)} />;
  // Iconoir is drawn for a 1.5 stroke; scale Lucide's 2-ish widths down to match its weight
  if (set === "iconoir") return <Io aria-hidden className={className} style={style} strokeWidth={(strokeWidth ?? 2) * 0.78} />;
  return <Lu aria-hidden className={className} style={style} strokeWidth={strokeWidth} />;
}

/** Marks (ticks, chevrons, arrows) are never filled: a filled Phosphor tick reads as a checkbox. */
const MARKS = new Set(["Check", "ChevronRight", "ChevronUp", "ArrowUpRight", "Download"]);

function make(name: string, trio: Trio) {
  const C = (p: IconProps) => {
    const { set, weight } = useIconSet();
    return renderIcon(trio, set, weight, MARKS.has(name) ? { ...p, strokeWidth: Math.min(p.strokeWidth ?? 2, 2) } : p);
  };
  C.displayName = name;
  return C;
}

export const ICONS = {
  ArrowUpRight: [LuArrowUpRight, PhArrowUpRight, IoArrowUpRight],
  BarChart3: [LuBarChart3, PhChartBar, IoStats],
  Briefcase: [LuBriefcase, PhBriefcase, IoSuitcase],
  Building2: [LuBuilding2, PhBuildings, IoBuilding],
  CalendarDays: [LuCalendarDays, PhCalendar, IoCalendar],
  Check: [LuCheck, PhCheck, IoCheck],
  ChevronRight: [LuChevronRight, PhCaretRight, IoNavRight],
  ChevronUp: [LuChevronUp, PhCaretUp, IoNavUp],
  Coffee: [LuCoffee, PhCoffee, IoCoffee],
  Download: [LuDownload, PhDownload, IoDownload],
  FileText: [LuFileText, PhFileText, IoPage],
  Globe: [LuGlobe, PhGlobe, IoGlobe],
  Home: [LuHome, PhHouse, IoHome],
  Inbox: [LuInbox, PhTray, IoInbox],
  Landmark: [LuLandmark, PhBank, IoBank],
  Lock: [LuLock, PhLock, IoLock],
  MessageCircleReply: [LuMessageCircleReply, PhChat, IoChat],
  Monitor: [LuMonitor, PhMonitor, IoComputer],
  Moon: [LuMoon, PhMoon, IoMoon],
  Package: [LuPackage, PhPackage, IoBox],
  PenLine: [LuPenLine, PhPencil, IoPencil],
  PhoneCall: [LuPhoneCall, PhPhone, IoPhone],
  RotateCcw: [LuRotateCcw, PhUndo, IoUndo],
  ShieldCheck: [LuShieldCheck, PhShieldCheck, IoShieldCheck],
  ShoppingBag: [LuShoppingBag, PhShoppingBag, IoShoppingBag],
  SlidersHorizontal: [LuSlidersHorizontal, PhSliders, IoSliders],
  Sparkles: [LuSparkles, PhSparkle, IoSparks],
  Sun: [LuSun, PhSun, IoSun],
  UserRound: [LuUserRound, PhUser, IoUser],
  Wallet: [LuWallet, PhWallet, IoWallet],
  Zap: [LuZap, PhLightning, IoFlash],
} satisfies Record<string, Trio>;

export const ArrowUpRight = make("ArrowUpRight", ICONS.ArrowUpRight);
export const BarChart3 = make("BarChart3", ICONS.BarChart3);
export const Briefcase = make("Briefcase", ICONS.Briefcase);
export const Building2 = make("Building2", ICONS.Building2);
export const CalendarDays = make("CalendarDays", ICONS.CalendarDays);
export const Check = make("Check", ICONS.Check);
export const ChevronRight = make("ChevronRight", ICONS.ChevronRight);
export const ChevronUp = make("ChevronUp", ICONS.ChevronUp);
export const Coffee = make("Coffee", ICONS.Coffee);
export const Download = make("Download", ICONS.Download);
export const FileText = make("FileText", ICONS.FileText);
export const Globe = make("Globe", ICONS.Globe);
export const Home = make("Home", ICONS.Home);
export const Inbox = make("Inbox", ICONS.Inbox);
export const Landmark = make("Landmark", ICONS.Landmark);
export const Lock = make("Lock", ICONS.Lock);
export const MessageCircleReply = make("MessageCircleReply", ICONS.MessageCircleReply);
export const Monitor = make("Monitor", ICONS.Monitor);
export const Moon = make("Moon", ICONS.Moon);
export const Package = make("Package", ICONS.Package);
export const PenLine = make("PenLine", ICONS.PenLine);
export const PhoneCall = make("PhoneCall", ICONS.PhoneCall);
export const RotateCcw = make("RotateCcw", ICONS.RotateCcw);
export const ShieldCheck = make("ShieldCheck", ICONS.ShieldCheck);
export const ShoppingBag = make("ShoppingBag", ICONS.ShoppingBag);
export const SlidersHorizontal = make("SlidersHorizontal", ICONS.SlidersHorizontal);
export const Sparkles = make("Sparkles", ICONS.Sparkles);
export const Sun = make("Sun", ICONS.Sun);
export const UserRound = make("UserRound", ICONS.UserRound);
export const Wallet = make("Wallet", ICONS.Wallet);
export const Zap = make("Zap", ICONS.Zap);

/** A fixed row of icons drawn in one pack (for the Preferences picker), ignoring the current preference. */
export function IconSample({ set, weight, className = "size-5" }: { set: IconSet; weight: IconWeight; className?: string }) {
  const row: (keyof typeof ICONS)[] = ["Home", "Inbox", "Wallet", "ShoppingBag", "MessageCircleReply", "Zap"];
  return (
    <span className="flex items-center gap-3">
      {row.map((k) => (
        <span key={k} className="grid place-items-center">
          {renderIcon(ICONS[k], set, weight, { className, strokeWidth: 1.9 })}
        </span>
      ))}
    </span>
  );
}
