"use client";

import {
  ArrowLeft,
  Check,
  CircleAlert,
  CircleCheck,
  Copy,
  ExternalLink,
  Globe,
  LoaderCircle,
  Monitor,
  Palette,
  PenLine,
  QrCode,
  Redo2,
  Smartphone,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Link from "next/link";
import {
  useEffect,
  useDeferredValue,
  useMemo,
  useState,
  useSyncExternalStore,
  useTransition,
  type CSSProperties,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { checkSlug, publish } from "@/app/actions";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { ShareSheet } from "@/components/share-sheet";
import { SoloCoinWordmark, SoloMark } from "@/components/solo-logo";
import { SAMPLE } from "@/lib/sample";
import { resolveTheme } from "@/lib/themes";
import type { Portfolio } from "@/lib/types";
import { confetti } from "./confetti";
import { ContentPanel } from "./content-panel";
import { DesignPanel } from "./design-panel";
import { IPhoneFrame } from "./iphone-frame";
import { MobileStudio } from "./mobile/studio";
import { PublishSheet } from "./publish-sheet";
import { Segmented } from "./ui";
import { useHistory } from "./use-history";
import { useUiPrefs } from "./use-ui-prefs";
import { localizeDemoAssets } from "@/lib/demo-assets";

const DRAFT_KEY = "sck.draft.v1";
const PUBLISHED_KEY = "sck.published.v1";
const EASE = [0.23, 1, 0.32, 1] as const;

function readLS<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    // old drafts still point at YouTube's CDN, which no longer serves them
    return raw ? (JSON.parse(localizeDemoAssets(raw)) as T) : null;
  } catch {
    return null;
  }
}
function writeLS(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage blocked: the draft just won't survive a reload */
  }
}

function freshDraft(): Portfolio {
  // Start from the demo so the first view is a realistic page, not an empty form.
  return { ...structuredClone(SAMPLE), slug: "" };
}

type SlugState = {
  status: "idle" | "checking" | "ok" | "bad";
  reason?: string;
};
type Tab = "content" | "design";

/* lg and up get side panels + device frames; phones and small tablets edit on the page itself */
const DESKTOP = "(min-width: 1024px)";
const subscribeDesktop = (cb: () => void) => {
  const mq = window.matchMedia(DESKTOP);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useDesktop = () => useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP).matches, () => true);

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "content", label: "Content", icon: PenLine },
  { id: "design", label: "Design", icon: Palette },
];

/* Icon rail (the "Rail" navigation preference). */
function Rail({
  tab,
  onTab,
  side,
}: {
  tab: Tab;
  onTab: (t: Tab) => void;
  side: "left" | "right";
}) {
  return (
    <nav
      aria-label="Editor sections"
      className={`hidden w-[52px] shrink-0 flex-col items-center gap-1 bg-ui-panel py-2.5 lg:flex ${
        side === "left" ? "border-r" : "border-l"
      } border-ui-line`}
    >
      {TABS.map((t) => {
        const on = t.id === tab;
        return (
          <button
            key={t.id}
            type="button"
            title={t.label}
            aria-label={t.label}
            aria-current={on ? "page" : undefined}
            onClick={() => onTab(t.id)}
            className={`relative grid size-9 place-items-center rounded-lg transition-colors duration-150 ${
              on
                ? "text-ui-ink"
                : "text-ui-muted hover:bg-ui-sunken hover:text-ui-ink"
            }`}
          >
            {on && (
              <motion.span
                layoutId="rail-active"
                className="absolute inset-0 rounded-lg bg-ui-sunken shadow-[inset_0_0_0_1px_var(--ui-line)]"
                transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              />
            )}
            <t.icon className="relative size-[18px]" strokeWidth={1.75} />
          </button>
        );
      })}
    </nav>
  );
}

export default function Editor() {
  const ui = useUiPrefs();
  const { prefs } = ui;
  const history = useHistory<Portfolio>(() => {
    const base = readLS<Portfolio>(DRAFT_KEY) ?? freshDraft();
    // arriving from the landing page's "Claim" field: use that name
    const claimed = new URLSearchParams(window.location.search).get("slug");
    if (claimed) {
      return {
        ...base,
        slug: claimed
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, "")
          .slice(0, 30),
      };
    }
    return base;
  });
  const { value: draft, set: setDraft, undo, redo, canUndo, canRedo } = history;
  const [published, setPublished] = useState<Portfolio | null>(() =>
    readLS<Portfolio>(PUBLISHED_KEY),
  );
  const [tab, setTab] = useState<Tab>("content");
  const desktop = useDesktop();
  const [slugState, setSlugState] = useState<SlugState>({ status: "idle" });
  const [publishing, startPublish] = useTransition();
  const device = prefs.device;
  // Safari tints the status bar with the page colour; mirror that in the phone frame.
  const barTint = useMemo(() => {
    const { palette } = resolveTheme(draft.theme);
    return { bg: palette.bg, ink: palette.ink };
  }, [draft.theme]);

  // tidy the URL after taking the claimed name (in an effect: initializers can run twice)
  useEffect(() => {
    if (window.location.search.includes("slug="))
      window.history.replaceState(null, "", "/editor");
  }, []);

  // Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z (or Ctrl+Y). Inside a text field the browser's own undo handles the typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k !== "z" && k !== "y") return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable]:not([contenteditable=false])")) return;
      e.preventDefault();
      if (k === "y" || e.shiftKey) redo();
      else undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  // autosave draft (debounced)
  useEffect(() => {
    const t = setTimeout(() => writeLS(DRAFT_KEY, draft), 300);
    return () => clearTimeout(t);
  }, [draft]);

  // live subdomain availability
  const ownerSlug = published?.slug;
  useEffect(() => {
    const slug = draft.slug;
    if (!slug) return;
    let alive = true;
    const t = setTimeout(async () => {
      setSlugState({ status: "checking" });
      const r = await checkSlug(slug, ownerSlug);
      if (alive)
        setSlugState(
          r.ok ? { status: "ok" } : { status: "bad", reason: r.reason },
        );
    }, 350);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [draft.slug, ownerSlug]);

  // compared off the hot path: it serialises the whole draft (photos included), so it shouldn't run per keystroke
  const settled = useDeferredValue(draft);
  const dirty = useMemo(() => {
    if (!published) return true;
    const strip = ({ publishedAt, ...rest }: Portfolio) => (
      void publishedAt,
      rest
    );
    return JSON.stringify(strip(published)) !== JSON.stringify(strip(settled));
  }, [settled, published]);

  const canPublish =
    !!draft.slug && slugState.status === "ok" && dirty && !publishing;

  const [confirming, setConfirming] = useState(false);
  const onPublish = () =>
    startPublish(async () => {
      const r = await publish(draft, ownerSlug);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      const next = { ...draft, slug: r.slug, publishedAt: r.publishedAt };
      history.replace(next); // stamping the publish isn't an edit to undo
      setConfirming(false);
      if (prefs.motion !== "reduced") {
        // the page's own colours, so the celebration matches what just went live
        const { palette } = resolveTheme(next.theme);
        confetti([palette.accent, palette.ink, palette.bg2, "#ffffff"]);
      }
      setPublished(next);
      writeLS(PUBLISHED_KEY, next);
      toast.success("Published", {
        description: `${r.slug}.sck.bio is live`,
        action: {
          label: "View",
          onClick: () => window.open(`/${r.slug}`, "_blank"),
        },
      });
    });

  const slugHint = !draft.slug
    ? "Pick your link"
    : slugState.status === "checking"
      ? "Checking…"
      : slugState.status === "ok"
        ? "Available"
        : slugState.status === "bad"
          ? slugState.reason
          : "";

  const [copied, setCopied] = useState(false);
  const onCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${draft.slug}.sck.bio`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  const right = prefs.side === "right";

  /* ───────── top bar (phones: one slim 44px row) · `tools`: the on-page editor's own buttons on desktop ───────── */
  const topBar = (tools?: ReactNode) => (
    <header className="ed-top flex h-11 shrink-0 items-center gap-2 border-b border-ui-line bg-ui-panel px-2 sm:h-14 sm:gap-3 sm:px-3 lg:px-4">
      {/* back to the Creator Kit: the editor is one tool inside it (phones: the mark below does this) */}
      <Link
        href="/kit"
        aria-label="Back to Creator Kit"
        title="Back to Creator Kit"
        className="ui-press -ml-1 hidden h-9 shrink-0 items-center gap-1 rounded-xl pr-2.5 pl-2 text-sm font-medium text-ui-muted hover:bg-ui-sunken hover:text-ui-ink sm:inline-flex"
      >
        <ArrowLeft className="size-4" strokeWidth={2} />
        <span className="hidden xl:inline">Kit</span>
      </Link>
      <span aria-hidden className="hidden h-5 w-px bg-ui-line sm:block" />
      <Link
        href="/kit"
        aria-label="Solo Creator Kit home"
        className="ui-press flex shrink-0 items-center"
      >
        {/* in the app the mark is just "solo" (coin o), as in the Solo top bar; the lockup is for the landing page */}
        <span className="hidden -translate-y-1 items-center sm:inline-flex">
          <SoloCoinWordmark height={24} />
        </span>
        {/* phones: just the bolt mark, so the page address gets the room */}
        <SoloMark className="size-7 sm:hidden" />
      </Link>

      <div className="flex min-w-0 flex-1 items-center gap-2 sm:mx-auto sm:flex-none">
        <label
          htmlFor="slug"
          className={`flex h-8 min-w-0 flex-1 cursor-text items-center overflow-hidden rounded-lg sm:h-9 sm:flex-none sm:rounded-xl border bg-ui-sunken px-2.5 text-sm transition-colors sm:px-2.5 ${
            slugState.status === "bad" && draft.slug
              ? "border-red-500/50"
              : "border-ui-line focus-within:border-ui-ink/40"
          }`}
        >
          <Globe
            className="mr-2 hidden size-3.5 shrink-0 text-ui-muted sm:block"
            strokeWidth={1.75}
          />
          <input
            id="slug"
            value={draft.slug}
            placeholder="yourname"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => {
              const slug = e.target.value
                .toLowerCase()
                .replace(/[^a-z0-9-]/g, "")
                .slice(0, 30);
              setDraft((d) => ({ ...d, slug }));
              setSlugState({ status: slug ? "checking" : "idle" });
            }}
            // grows with the name (field-sizing), so "name.sck.bio" reads as one address with no dead gap
            size={Math.max(draft.slug.length, 8)}
            style={{ fieldSizing: "content" } as CSSProperties}
            // phones: shrinks (and scrolls) inside the field so ".sck.bio" never spills over the buttons
            className="min-w-[3ch] max-w-[16ch] shrink truncate bg-transparent text-[16px] leading-none font-medium text-ui-ink outline-none placeholder:text-ui-muted/60 sm:text-sm"
          />
          {/* same size as the name it completes: 16px on phones (no iOS zoom on focus), 14px from sm */}
          <span className="shrink-0 text-[16px] text-ui-muted sm:text-sm">
            .sck.bio
          </span>
          {/* status while it matters (checking, taken); once the name is good, the spot becomes Copy link */}
          <span className="ml-1.5 hidden items-center sm:flex" aria-live="polite" title={slugHint}>
            {slugState.status === "checking" && <LoaderCircle className="mx-1 size-4 animate-spin text-ui-muted" />}
            {slugState.status === "bad" && draft.slug && <CircleAlert className="mx-1 size-4 text-red-500" />}
            {slugState.status === "ok" && draft.slug && (
              <button
                type="button"
                onClick={onCopyLink}
                aria-label="Copy link"
                title={copied ? "Copied" : `Copy ${draft.slug}.sck.bio`}
                className="ui-press -mr-1 grid size-7 place-items-center rounded-lg text-ui-muted hover:bg-ui-panel hover:text-ui-ink"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied ? "done" : "copy"}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.12 }}
                    className="flex"
                  >
                    {copied ? <Check className="size-4 text-green-600" strokeWidth={2.25} /> : <Copy className="size-4" strokeWidth={1.75} />}
                  </motion.span>
                </AnimatePresence>
              </button>
            )}
          </span>
        </label>
        <span className="hidden text-xs text-ui-muted xl:inline">
          {slugHint}
        </span>
      </div>

      {tools && <div className="hidden items-center gap-1 lg:flex">{tools}</div>}

      <div className="hidden lg:block">
        <Segmented
          id="device"
          size="sm"
          value={device}
          onChange={(v) => ui.set("device", v)}
          options={[
            {
              value: "mobile",
              label: <Smartphone className="size-3.5" />,
              title: "Phone preview",
            },
            {
              value: "desktop",
              label: <Monitor className="size-3.5" />,
              title: "Desktop preview",
            },
          ]}
        />
      </div>

      <div className="flex items-center gap-1.5">
        <div className="mr-1 flex items-center border-r border-ui-line pr-1.5 sm:mr-2 sm:pr-2">
          {(
            [
              { icon: Undo2, label: "Undo", keys: "Ctrl+Z", on: canUndo, run: undo },
              { icon: Redo2, label: "Redo", keys: "Ctrl+Shift+Z", on: canRedo, run: redo },
            ] as const
          ).map(({ icon: Icon, label, keys, on, run }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={`${label} (${keys})`}
              disabled={!on}
              onClick={run}
              className="ui-press grid size-8 place-items-center rounded-lg text-ui-ink hover:bg-ui-sunken disabled:pointer-events-none disabled:opacity-30 sm:size-9 sm:rounded-xl"
            >
              <Icon className="size-[17px]" strokeWidth={1.9} />
            </button>
          ))}
        </div>
        {published && (
          <>
            <a
              href={`/${published.slug}`}
              target="_blank"
              rel="noreferrer"
              title={
                dirty
                  ? "Your live page is behind this draft. Publish to update it."
                  : "Open your live page"
              }
              aria-label="View live"
              className="ui-press relative hidden h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium whitespace-nowrap text-ui-muted hover:bg-ui-sunken hover:text-ui-ink md:inline-flex"
            >
              {/* label only where there's room: on a laptop-width bar it would wrap */}
              <ExternalLink className="size-4" /> <span className="hidden 2xl:inline">View live</span>
              {/* draft is ahead of what's live: say so, instead of silently opening old content */}
              {dirty && (
                <span
                  className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#f5a524]"
                  aria-label="Unpublished changes"
                />
              )}
            </a>
            <ShareSheet
              slug={published.slug}
              trigger={
                <button
                  type="button"
                  aria-label="Share"
                  className="ui-press hidden size-9 place-items-center rounded-xl text-ui-muted hover:bg-ui-sunken hover:text-ui-ink sm:grid"
                >
                  <QrCode className="size-4" />
                </button>
              }
            />
          </>
        )}
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={!canPublish}
          // ui-btn--primary: the theme's own primary button (Vault's NeoPOP edge, Glass's pill…), as in the app
          className={`ui-cta ui-btn ui-btn--primary ui-press relative inline-flex h-8 shrink-0 items-center whitespace-nowrap sm:h-9 gap-2 overflow-hidden rounded-lg sm:rounded-xl px-3 sm:px-4 text-[13px] sm:text-sm font-semibold disabled:cursor-not-allowed disabled:active:scale-100 ${
            !dirty && published ? "" : "disabled:opacity-45"
          }`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={publishing ? "p" : dirty ? "d" : "c"}
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.2, ease: EASE }}
              className="inline-flex items-center gap-1.5"
            >
              {publishing ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />{" "}
                  Publishing
                </>
              ) : !published ? (
                "Publish"
              ) : dirty ? (
                <>
                  Publish<span className="hidden sm:inline"> changes</span>
                </>
              ) : (
                <>
                  <CircleCheck className="size-4" /> Live
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </header>
  );

  return (
    <MotionConfig
      reducedMotion={prefs.motion === "reduced" ? "always" : "user"}
    >
      <div className="ed flex h-dvh flex-col" {...ui.rootProps}>
        {desktop && prefs.editing !== "page" && topBar()}

        <PublishSheet
          open={confirming}
          onOpenChange={(o) => !publishing && setConfirming(o)}
          live={published}
          draft={draft}
          publishing={publishing}
          onConfirm={onPublish}
        />

        {!desktop || prefs.editing === "page" ? (
          <MobileStudio draft={draft} setDraft={setDraft} header={desktop ? topBar : topBar()} wide={desktop} frame={device} />
        ) : (
        <div
          className={`flex min-h-0 flex-1 ${right ? "flex-row-reverse" : ""}`}
        >
          {prefs.nav === "rail" && (
            <Rail tab={tab} onTab={setTab} side={prefs.side} />
          )}

          {/* ───────── side panel ───────── */}
          <aside
            className={`flex w-[var(--pw)] shrink-0 flex-col border-ui-line bg-ui-panel ${
              right ? "border-l" : "border-r"
            }`}
            style={{ "--pw": `${prefs.width}px` } as CSSProperties}
          >
            <div
              className={`border-b border-ui-line p-3 ${prefs.nav === "rail" ? "lg:hidden" : ""}`}
            >
              <Segmented
                id="tab"
                value={tab}
                onChange={setTab}
                options={TABS.map((t) => ({
                  value: t.id,
                  title: t.label,
                  label: (
                    <>
                      <t.icon className="size-3.5" />
                      <span>{t.label}</span>
                    </>
                  ),
                }))}
              />
            </div>
            {prefs.nav === "rail" && (
              <div className="hidden h-12 shrink-0 items-center border-b border-ui-line px-4 text-sm font-semibold lg:flex">
                {TABS.find((t) => t.id === tab)?.label}
              </div>
            )}
            <div className="ed-scroll min-h-0 flex-1 overflow-y-auto p-4 pb-28 lg:pb-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE }}
                >
                  {tab === "content" && (
                    <ContentPanel draft={draft} onChange={setDraft} />
                  )}
                  {tab === "design" && (
                    <DesignPanel
                      theme={draft.theme}
                      glowSrc={
                        draft.profile.banner.type === "image" &&
                        draft.profile.banner.url
                          ? draft.profile.banner.url
                          : draft.profile.avatar
                      }
                      onChange={(theme) => setDraft((d) => ({ ...d, theme }))}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
              {
                <button
                  type="button"
                  onClick={() => {
                    setDraft({ ...freshDraft(), slug: draft.slug });
                    toast("Reset to the demo content");
                  }}
                  className="mt-10 text-xs text-ui-muted underline-offset-2 hover:text-ui-ink hover:underline"
                >
                  Reset to demo content
                </button>
              }
            </div>
          </aside>

          {/* ───────── preview ───────── */}
          <main
            className="ed-canvas flex min-w-0 flex-1 items-start justify-center overflow-hidden bg-ui-sunken"
          >
            <div className="flex size-full items-center justify-center p-6">
              {device === "mobile" && prefs.frame === "device" ? (
                <motion.div
                  key="phone-device"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="size-full"
                >
                  <IPhoneFrame barBg={barTint.bg} barInk={barTint.ink}>
                    <PortfolioView portfolio={draft} className="min-h-full" />
                  </IPhoneFrame>
                </motion.div>
              ) : device === "mobile" ? (
                <motion.div
                  key="phone-minimal"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="relative h-[min(932px,100%)] w-[430px] shrink-0 overflow-hidden rounded-[28px] bg-ui-panel shadow-[0_0_0_1px_var(--ui-line),0_24px_60px_-24px_rgb(0_0_0/0.35)]"
                >
                  <div className="no-scrollbar size-full overflow-y-auto">
                    <PortfolioView portfolio={draft} className="min-h-full" />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="desktop"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="flex size-full flex-col overflow-hidden rounded-2xl border border-ui-line bg-ui-panel shadow-[0_30px_80px_-30px_rgb(0_0_0/0.35)]"
                >
                  <div className="flex h-10 shrink-0 items-center gap-3 border-b border-ui-line px-4">
                    <div className="flex gap-1.5">
                      <span className="size-2.5 rounded-full bg-ui-line" />
                      <span className="size-2.5 rounded-full bg-ui-line" />
                      <span className="size-2.5 rounded-full bg-ui-line" />
                    </div>
                    <div className="mx-auto rounded-lg bg-ui-sunken px-3 py-1 font-mono text-xs text-ui-muted">
                      {draft.slug || "yourname"}.sck.bio
                    </div>
                    <span className="w-12" />
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto">
                    <PortfolioView portfolio={draft} className="min-h-full" />
                  </div>
                </motion.div>
              )}
            </div>
          </main>
        </div>

        )}
      </div>
    </MotionConfig>
  );
}
