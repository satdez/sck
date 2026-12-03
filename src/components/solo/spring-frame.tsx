"use client";

import { PenLine } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { haptic } from "@/lib/haptics";
import { useSolo } from "@/lib/solo/store";
import { SPRING } from "@/lib/spring";
import { useReducedPref } from "./skins";

export type SpringTab = { href: string; label: string; short?: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; badge?: number; desktopOnly?: boolean; active: boolean };

/**
 * Spring's app frame, after iOS 26:
 *  - the header has no bar: content scrolls under a soft blurred edge that only appears once you scroll
 *  - phones: the live link sits in an island in the header; once the page's large title scrolls away the island
 *    morphs into that title (tap it to go back to the top, like tapping the status bar)
 *  - phones: a floating glass tab bar with a lens on the current tab. Drag across it and the lens follows your finger;
 *    scroll down and it shrinks to the current tab, scroll up (or tap it) and it opens again
 *  - Edit sits apart from the tabs as its own round button, the way iOS sets Search apart
 *  - desktop: the same tabs as a glass capsule at the top centre
 * Every move is one of Apple's springs (lib/spring.ts), so it can be interrupted and picks up from where it is.
 */
export function SpringFrame({ tabs, logo, right, creator, children }: { tabs: SpringTab[]; logo: ReactNode; right: ReactNode; creator: boolean; children: ReactNode }) {
  const reduced = useReducedPref();
  const { scrolled, minimized, title, expand } = useScrollState();
  return (
    <MotionConfig reducedMotion={reduced ? "always" : "user"} transition={SPRING.smooth}>
      <div className="app spring-app flex min-h-dvh flex-col bg-ui-bg text-ui-ink">
        <header data-scrolled={scrolled || undefined} className="spring-top kb-hide-md sticky top-0 z-30">
          <div className="relative mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
            {logo}
            <TopTabs tabs={tabs} />
            {creator && <Island title={title} />}
            {right}
          </div>
        </header>
        {children}
        <BottomBar tabs={tabs.filter((t) => !t.desktopOnly)} minimized={minimized} onExpand={expand} creator={creator} />
      </div>
    </MotionConfig>
  );
}

/** scrolled: content is under the header · minimized: scrolling down, tab bar shrinks · title: the large title is gone */
function useScrollState() {
  const [scrolled, setScrolled] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [title, setTitle] = useState<string | null>(null);
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 4);
        // a little hysteresis so a wobbly thumb doesn't flicker it
        if (y < 80) setMinimized(false);
        else if (y > last + 6) setMinimized(true);
        else if (y < last - 6) setMinimized(false);
        last = y;
        // the page's large title: once its baseline passes under the header, the header takes its name
        const h1 = document.querySelector<HTMLElement>("main .ui-title");
        setTitle(h1 && h1.getBoundingClientRect().bottom < 56 ? (h1.textContent ?? "").trim() || null : null);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return { scrolled, minimized, title, expand: () => setMinimized(false) };
}

/** Phones: the live page link, morphing into the page title once the large title has scrolled away. */
function Island({ title }: { title: string | null }) {
  const slug = useSolo((s) => s.creator.slug);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex h-14 items-center justify-center md:hidden">
      <motion.div layout style={{ borderRadius: 18 }} className="spring-island pointer-events-auto flex h-9 max-w-[min(62vw,260px)] min-w-0 items-center overflow-hidden px-3.5">
        <AnimatePresence mode="popLayout" initial={false}>
          {title ? (
            <motion.button
              key="title"
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              className="min-w-0 truncate text-[14px] font-semibold tracking-[-0.01em]"
            >
              {title}
            </motion.button>
          ) : (
            <motion.a
              key="link"
              href={`/${slug}`}
              target="_blank"
              title="Open your live page"
              initial={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              className="flex min-w-0 items-center gap-2 text-[13px] font-semibold tracking-[-0.01em]"
            >
              <span className="size-1.5 shrink-0 rounded-full bg-[#30d158] shadow-[0_0_8px_#30d158]" />
              <span className="truncate">
                {slug}
                <span className="font-medium opacity-55">.sck.bio</span>
              </span>
            </motion.a>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/** Desktop: the tabs as a glass capsule in the middle of the header; the lens slides between them. */
function TopTabs({ tabs }: { tabs: SpringTab[] }) {
  if (tabs.length < 2) return <span className="flex-1" />;
  return (
    <div className="hidden flex-1 justify-center md:flex">
      <nav aria-label="Sections" className="spring-glass flex items-center gap-0.5 rounded-full p-1">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.active ? "page" : undefined}
            onClick={() => !t.active && haptic("pick")}
            className={`relative inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[14px] font-medium tracking-[-0.01em] transition-colors duration-200 ${t.active ? "text-ui-ink" : "text-ui-muted hover:text-ui-ink"}`}
          >
            {t.active && <motion.span layoutId="spring-lens-top" className="spring-lens absolute inset-0 rounded-full" transition={SPRING.snappy} />}
            <span className="relative">{t.short ?? t.label}</span>
            {!!t.badge && <Badge n={t.badge} />}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function Badge({ n, corner }: { n: number; corner?: boolean }) {
  return (
    <motion.span
      key={n}
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={SPRING.bouncy}
      className={`relative grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#ff3b30] px-1 text-[11px] leading-none font-semibold text-white tabular-nums ${corner ? "absolute! -top-1 -right-2.5 shadow-[0_0_0_2px_var(--ui-panel)]" : ""}`}
    >
      {n}
    </motion.span>
  );
}

/**
 * Phones: the floating tab bar. Every tab is 54pt tall inside a 4pt glass rim, so the lens (radius 27) is concentric
 * with the bar (radius 31). Dragging across it moves the lens under your finger; letting go opens that tab.
 */
function BottomBar({ tabs, minimized, onExpand, creator }: { tabs: SpringTab[]; minimized: boolean; onExpand: () => void; creator: boolean }) {
  const router = useRouter();
  const nav = useRef<HTMLElement>(null);
  const press = useRef<{ x: number; id: number } | null>(null);
  const suppress = useRef(false);
  const [drag, setDrag] = useState<number | null>(null);
  if (tabs.length < 2) return null;

  // a page outside the tabs (Preferences, Profile) lights none of them, and the bar stays open
  const activeIdx = tabs.findIndex((t) => t.active);
  const lensAt = drag ?? activeIdx;
  const mini = minimized && activeIdx >= 0;
  const shown = mini ? [tabs[activeIdx]] : tabs;

  const indexAt = (clientX: number) => {
    const items = [...(nav.current?.querySelectorAll<HTMLElement>("[data-tab]") ?? [])];
    const i = items.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return clientX >= r.left && clientX <= r.right;
    });
    return i < 0 ? (clientX < (items[0]?.getBoundingClientRect().left ?? 0) ? 0 : items.length - 1) : i;
  };

  return (
    <div className="kb-hide pointer-events-none fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-30 flex items-end justify-center gap-2.5 px-4 md:hidden">
      <motion.nav
        ref={nav}
        layout
        aria-label="Sections"
        style={{ borderRadius: 31 }}
        className="spring-glass pointer-events-auto relative flex touch-none items-center p-1 select-none"
        onPointerDown={(e) => {
          if (mini) return;
          press.current = { x: e.clientX, id: e.pointerId };
        }}
        onPointerMove={(e) => {
          const p = press.current;
          if (!p || p.id !== e.pointerId) return;
          if (drag === null && Math.abs(e.clientX - p.x) < 8) return;
          if (drag === null) nav.current?.setPointerCapture(e.pointerId);
          const i = indexAt(e.clientX);
          if (i !== drag) {
            if (drag !== null) haptic("tick");
            setDrag(i);
          }
        }}
        onPointerUp={() => {
          const i = drag;
          press.current = null;
          if (i === null) return;
          suppress.current = true;
          setDrag(null);
          if (i !== activeIdx) {
            haptic("pick");
            router.push(tabs[i].href);
          }
          setTimeout(() => (suppress.current = false), 0);
        }}
        onPointerCancel={() => {
          press.current = null;
          setDrag(null);
        }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((t) => {
            const i = tabs.indexOf(t);
            const lit = i === lensAt;
            const Icon = t.icon;
            return (
              <motion.div key={t.href} layout="position" initial={{ opacity: 0, scale: 0.6, filter: "blur(6px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0, scale: 0.6, filter: "blur(6px)" }} transition={SPRING.snappy}>
                <Link
                  data-tab
                  href={t.href}
                  aria-label={t.label}
                  aria-current={t.active ? "page" : undefined}
                  draggable={false}
                  onClick={(e) => {
                    if (suppress.current) return e.preventDefault();
                    if (mini) {
                      e.preventDefault();
                      onExpand();
                      return;
                    }
                    if (!t.active) haptic("pick");
                  }}
                  className={`relative flex h-[54px] flex-col items-center justify-center gap-[3px] rounded-full ${mini ? "w-[54px]" : "w-[68px]"} ${lit ? "text-ui-accent-text" : "text-ui-ink"}`}
                >
                  {lit && <motion.span layoutId="spring-lens" className="spring-lens absolute inset-0 rounded-full" animate={{ scale: drag !== null ? 1.12 : 1 }} transition={SPRING.snappy} />}
                  <span className="relative">
                    <Icon className="size-[22px]" strokeWidth={t.active ? 2.2 : 1.8} />
                    {!!t.badge && <Badge n={t.badge} corner />}
                  </span>
                  {!mini && <span className="relative text-[10.5px] leading-none font-semibold tracking-[-0.01em]">{t.short ?? t.label}</span>}
                </Link>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.nav>
      {creator && (
        <motion.div layout className="pointer-events-auto">
          <Link href="/editor" aria-label="Edit your sck.bio page" className="spring-glass ui-press grid size-[62px] place-items-center rounded-full text-ui-ink">
            <PenLine className="size-[22px]" strokeWidth={2} />
          </Link>
        </motion.div>
      )}
    </div>
  );
}
