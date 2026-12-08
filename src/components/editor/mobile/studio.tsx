"use client";

import { ArrowLeft, Eye, Layers, Monitor, Palette, PenLine, Plus, Smartphone, Tablet } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { toast } from "sonner";
import { EditContext, type EditApi } from "@/components/portfolio/edit-context";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { resolveTheme } from "@/lib/themes";
import type { Portfolio, SectionType } from "@/lib/types";
import { applyText, newSection } from "./ops";
import { AddSheet, BlocksSheet, ItemSheet, LocationSheet, PhotoSheet, ProfileSheet, ReachSheet, SectionSheet, TagsSheet, ThemeSheet, ToggleSheet, type ItemTarget } from "./sheets";
import { useKeyboard } from "./use-keyboard";

type SetDraft = Dispatch<SetStateAction<Portfolio>>;
type Sheet =
  | { k: "item"; t: ItemTarget }
  | { k: "section"; sec: string }
  | { k: "profile" }
  | { k: "location" }
  | { k: "tags" }
  | { k: "reach" }
  | { k: "toggle"; which: "available" }
  | { k: "photo"; which: "avatar" | "banner" }
  | { k: "blocks" }
  | { k: "add" }
  | { k: "theme" }
  | null;
type Device = "phone" | "tablet" | "desktop";

const EASE = [0.23, 1, 0.32, 1] as const;
const HOLD_MS = 420;
const SLOP = 10;
const HINT_KEY = "sck.ed.hint.v1";

interface Lift {
  id: string;
  title: string;
  x: number;
  y: number;
  /** drop line, viewport coords */
  line: { top: number; left: number; width: number } | null;
  /** section the dragged one lands in front of (null = at the end) */
  before: string | null;
  moved: boolean;
}

/**
 * The page, memoised: the studio re-renders for the keyboard, the bar and every drag frame,
 * and none of that should re-render the whole portfolio.
 */
const Page = memo(function Page({ draft, api }: { draft: Portfolio; api: EditApi | null }) {
  return api ? (
    <EditContext.Provider value={api}>
      <PortfolioView portfolio={draft} className="min-h-full" />
    </EditContext.Provider>
  ) : (
    <PortfolioView portfolio={draft} className="min-h-full" />
  );
});

const DEVICES = [
  { id: "phone", icon: Smartphone, label: "Phone" },
  { id: "tablet", icon: Tablet, label: "Tablet" },
  { id: "desktop", icon: Monitor, label: "Desktop" },
] as const;

export function MobileStudio({
  draft,
  setDraft,
  header,
  wide = false,
  frame = "mobile",
}: {
  draft: Portfolio;
  setDraft: SetDraft;
  /** phones: the bar itself · desktop: a function that places the page tools (Theme, Blocks, Add, Preview) in it */
  header: ReactNode | ((tools: ReactNode) => ReactNode);
  /** desktop: sheets dock on the right, the page makes room for them, hover shows what's editable */
  wide?: boolean;
  /** desktop only: edit the page at phone width (a centred column) or at full width */
  frame?: "mobile" | "desktop";
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [device, setDevice] = useState<Device>("phone");
  const [sheet, setSheet] = useState<Sheet>(null);
  const [typing, setTyping] = useState<string | null>(null); // path of the text being edited in place
  const [lift, setLift] = useState<Lift | null>(null);
  const liftRef = useRef<Lift | null>(null);
  useLayoutEffect(() => {
    liftRef.current = lift;
  });
  const dragging = !!lift;
  const [hint, setHint] = useState(() => {
    try {
      return !localStorage.getItem(HINT_KEY);
    } catch {
      return false;
    }
  });
  const kb = useKeyboard();
  const scroller = useRef<HTMLDivElement>(null);
  const draftRef = useRef(draft);
  useLayoutEffect(() => {
    draftRef.current = draft;
  });

  const api = useMemo<EditApi>(() => ({ text: (path, v) => setDraft((d) => applyText(d, path, v)) }), [setDraft]);
  const close = useCallback(() => setSheet(null), []);

  const dismissHint = useCallback(() => {
    setHint(false);
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {
      /* fine */
    }
  }, []);

  /** Scroll an element of the page to the top third, so it stays visible above a sheet. */
  const reveal = useCallback((selector: string) => {
    requestAnimationFrame(() => {
      const sc = scroller.current;
      const el = sc?.querySelector<HTMLElement>(selector);
      if (!sc || !el) return;
      const r = el.getBoundingClientRect();
      const sr = sc.getBoundingClientRect();
      if (r.top < sr.top + 8 || r.top > sr.top + sr.height * 0.3) {
        sc.scrollTo({ top: sc.scrollTop + r.top - sr.top - 16, behavior: "smooth" });
      }
    });
  }, []);

  const openItem = useCallback(
    (t: ItemTarget) => {
      setSheet({ k: "item", t });
      reveal(`[data-sec="${CSS.escape(t.sec)}"] [data-item="${t.i}"], [data-sec="${CSS.escape(t.sec)}"][data-item="${t.i}"]`);
    },
    [reveal],
  );
  const openSection = useCallback(
    (sec: string) => {
      setSheet({ k: "section", sec });
      reveal(`[data-sec="${CSS.escape(sec)}"]`);
    },
    [reveal],
  );

  /* ───── in-place text: track focus, keep the caret above the keyboard ───── */

  useEffect(() => {
    const sc = scroller.current;
    if (!sc) return;
    let t = 0;
    const onIn = (e: FocusEvent) => {
      // an open sheet is still a Radix dialog that pulls focus back into itself; the page must be able to take it
      e.stopPropagation();
      const el = e.target as HTMLElement;
      if (el.dataset?.edit) {
        clearTimeout(t);
        setTyping(el.dataset.edit);
        setHint(false);
      }
    };
    // moving between two fields fires out then in: wait a beat so the bar doesn't flicker
    const onOut = () => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        const a = document.activeElement as HTMLElement | null;
        if (!a?.dataset?.edit) setTyping(null);
      }, 60);
    };
    sc.addEventListener("focusin", onIn);
    sc.addEventListener("focusout", onOut);
    return () => {
      clearTimeout(t);
      sc.removeEventListener("focusin", onIn);
      sc.removeEventListener("focusout", onOut);
    };
  }, [mode]);

  useEffect(() => {
    if (!typing) return;
    const el = document.activeElement as HTMLElement | null;
    const sc = scroller.current;
    if (!el?.dataset?.edit || !sc) return;
    const id = window.setTimeout(() => {
      const r = el.getBoundingClientRect();
      const sr = sc.getBoundingClientRect();
      const bottom = Math.min(sr.bottom, (kb.inset ? kb.bottom : window.innerHeight) - 16);
      const top = Math.max(sr.top, (window.visualViewport?.offsetTop ?? 0)) + 12;
      if (r.bottom > bottom) sc.scrollBy({ top: r.bottom - bottom + 8, behavior: "smooth" });
      else if (r.top < top) sc.scrollBy({ top: r.top - top - 8, behavior: "smooth" });
    }, 80);
    return () => clearTimeout(id);
  }, [typing, kb.inset, kb.bottom]);

  /* ───── taps: every part of the page opens its own editor ───── */

  const wasTyping = useRef(false);
  const swallow = useRef(false); // the click that ends a long-press

  const onPointerDownCapture = (e: React.PointerEvent) => {
    const a = document.activeElement as HTMLElement | null;
    const onText = !!(e.target as HTMLElement).closest("[data-edit]");
    wasTyping.current = !!a?.isContentEditable && !onText;
    // going from a field in the sheet to text on the page: let go first, or the sheet takes focus back
    if (onText && a?.closest(".ed-sheet")) a.blur();
  };

  const onClickCapture = (e: React.MouseEvent) => {
    if (mode !== "edit") return;
    // nothing on the page navigates, plays or opens while you edit it
    e.preventDefault();
    e.stopPropagation();
    if (swallow.current) {
      swallow.current = false;
      return;
    }
    const t = e.target as HTMLElement;
    if (t.closest("[data-edit]")) {
      // the caret is already in it: typing on the page, so the panel for something else steps aside
      setSheet(null);
      return;
    }
    if (wasTyping.current) {
      wasTyping.current = false;
      // phones: first tap outside the text just puts the keyboard away, like any notes app.
      // desktop has no keyboard to dismiss, so the click goes straight to what was clicked.
      if (!wide) return;
    }
    if (hint) dismissHint();
    const photo = t.closest<HTMLElement>("[data-ed-photo]")?.dataset.edPhoto as "avatar" | "banner" | undefined;
    if (photo) return setSheet({ k: "photo", which: photo });
    // parts Solo fills in itself: say where they come from instead of ignoring the tap
    const auto = t.closest<HTMLElement>("[data-ed-auto]")?.dataset.edAuto;
    if (auto) {
      setSheet(null);
      if (auto === "shop") toast("Your shop is edited in Store.", { action: { label: "Open Store", onClick: () => router.push("/kit/store") } });
      else if (auto === "collabs") toast("This fills in from your paid collabs on Solo.");
      else toast("This sits on every sck.bio page.");
      return;
    }
    // before sections: the booking card's button sits inside one, and its label is its own setting
    if (t.closest('[data-ed-field="reach"]')) return setSheet({ k: "reach" });
    const sec = t.closest<HTMLElement>("[data-sec]");
    if (sec?.dataset.sec) {
      const item = t.closest<HTMLElement>("[data-item]");
      if (item && sec.contains(item) && item.dataset.item) return openItem({ sec: sec.dataset.sec, i: Number(item.dataset.item) });
      return openSection(sec.dataset.sec);
    }
    // a tap on one small thing opens just that thing, not the whole profile form
    const field = t.closest<HTMLElement>("[data-ed-field]")?.dataset.edField;
    if (field === "available") {
      setSheet({ k: "toggle", which: field });
      reveal(`[data-ed-field="${field}"]`);
      return;
    }
    if (field === "location") return setSheet({ k: "location" });
    if (field === "tags") return setSheet({ k: "tags" });
    if (field === "name") return setSheet({ k: "profile" });
    // Reach out and Share are for visitors: say so instead of doing nothing, and offer the way to try them
    if (t.closest("[data-ed-profile] button")) {
      setSheet(null);
      toast("Visitors use this button. Try it in Preview.", { action: { label: "Preview", onClick: () => (setSheet(null), setMode("preview")) } });
      return;
    }
    // a tap on empty page or canvas puts the open panel away
    setSheet(null);
  };

  /* ───── long-press a section: lift it, drag it, drop it ───── */

  const hold = useRef<{ id: string; x: number; y: number; timer: number; active: boolean; pointer: number } | null>(null);
  const autoScroll = useRef(0);

  const measure = useCallback((id: string, x: number, y: number): Pick<Lift, "line" | "before"> => {
    const sc = scroller.current;
    if (!sc) return { line: null, before: null };
    const seen = new Set<string>();
    const els = [...sc.querySelectorAll<HTMLElement>("[data-sec]")]
      .filter((el) => {
        const sid = el.dataset.sec!;
        if (!sid || sid === id || seen.has(sid) || !el.offsetHeight) return false;
        seen.add(sid);
        return true;
      })
      .map((el) => ({ id: el.dataset.sec!, r: el.getBoundingClientRect() }))
      .sort((a, b) => a.r.top - b.r.top);
    if (!els.length) return { line: null, before: null };
    for (let i = 0; i < els.length; i++) {
      const { r } = els[i];
      if (y < r.top + r.height / 2) {
        const prev = els[i - 1]?.r;
        const top = prev ? (prev.bottom + r.top) / 2 : r.top - 10;
        return { before: els[i].id, line: { top, left: r.left, width: r.width } };
      }
    }
    const last = els[els.length - 1].r;
    void x;
    return { before: null, line: { top: last.bottom + 10, left: last.left, width: last.width } };
  }, []);

  const endDrag = useCallback(
    (commit: boolean) => {
      const h = hold.current;
      hold.current = null;
      cancelAnimationFrame(autoScroll.current);
      if (!h) return;
      clearTimeout(h.timer);
      if (!h.active) return;
      const l = liftRef.current;
      setLift(null);
      if (!l || !commit) return;
      if (!l.moved) {
        // hold and let go: the section's own menu
        openSection(l.id);
        return;
      }
      setDraft((d) => {
        const from = d.sections.findIndex((s) => s.id === l.id);
        if (from < 0) return d;
        const rest = d.sections.filter((s) => s.id !== l.id);
        const to = l.before ? rest.findIndex((s) => s.id === l.before) : rest.length;
        rest.splice(to < 0 ? rest.length : to, 0, d.sections[from]);
        return rest.some((s, i) => s.id !== d.sections[i].id) ? { ...d, sections: rest } : d;
      });
      navigator.vibrate?.(8);
    },
    [openSection, setDraft],
  );

  // while a section is lifted, the finger moves it instead of scrolling the page
  useEffect(() => {
    const sc = scroller.current;
    if (!sc) return;
    const block = (e: TouchEvent) => {
      if (hold.current?.active) e.preventDefault();
    };
    const menu = (e: Event) => {
      if (mode === "edit" && !(e.target as HTMLElement).closest("[data-edit]")) e.preventDefault();
    };
    sc.addEventListener("touchmove", block, { passive: false });
    sc.addEventListener("contextmenu", menu);
    return () => {
      sc.removeEventListener("touchmove", block);
      sc.removeEventListener("contextmenu", menu);
    };
  }, [mode]);

  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => {
      const h = hold.current;
      if (!h?.active || e.pointerId !== h.pointer) return;
      const moved = Math.hypot(e.clientX - h.x, e.clientY - h.y) > SLOP;
      setLift((l) => (l ? { ...l, x: e.clientX, y: e.clientY, moved: l.moved || moved, ...measure(l.id, e.clientX, e.clientY) } : l));
    };
    const up = (e: PointerEvent) => {
      if (hold.current?.pointer === e.pointerId) endDrag(e.type === "pointerup");
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [dragging, measure, endDrag]);

  // near the top or bottom edge, the page scrolls under the lifted section
  useEffect(() => {
    if (!dragging) return;
    const sc = scroller.current;
    if (!sc) return;
    const tick = () => {
      const r = sc.getBoundingClientRect();
      const y = liftRef.current?.y ?? 0;
      const edge = 90;
      const v = y < r.top + edge ? -((r.top + edge - y) / edge) * 14 : y > r.bottom - edge - 40 ? ((y - (r.bottom - edge - 40)) / edge) * 14 : 0;
      if (v) {
        sc.scrollTop += v;
        setLift((l) => (l ? { ...l, ...measure(l.id, l.x, l.y) } : l));
      }
      autoScroll.current = requestAnimationFrame(tick);
    };
    autoScroll.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(autoScroll.current);
  }, [dragging, measure]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (mode !== "edit" || e.button !== 0 || sheet) return;
    const t = e.target as HTMLElement;
    if (t.closest("[data-edit]") && t.closest("[data-edit]") === document.activeElement) return;
    const sec = t.closest<HTMLElement>("[data-sec]");
    const id = sec?.dataset.sec;
    if (!id) return;
    const x = e.clientX;
    const y = e.clientY;
    const pointer = e.pointerId;
    const timer = window.setTimeout(() => {
      const h = hold.current;
      if (!h) return;
      h.active = true;
      swallow.current = true;
      navigator.vibrate?.(12);
      window.getSelection()?.removeAllRanges();
      (document.activeElement as HTMLElement | null)?.blur?.();
      const s = draftRef.current.sections.find((z) => z.id === id);
      setLift({ id, title: s?.title ?? "Section", x, y, moved: false, ...measure(id, x, y) });
      if (hint) dismissHint();
    }, HOLD_MS);
    hold.current = { id, x, y, timer, active: false, pointer };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const h = hold.current;
    if (h && !h.active && Math.hypot(e.clientX - h.x, e.clientY - h.y) > SLOP) {
      clearTimeout(h.timer);
      hold.current = null;
    }
  };
  const onPointerEnd = () => {
    const h = hold.current;
    if (h && !h.active) {
      clearTimeout(h.timer);
      hold.current = null;
    }
  };

  /* ───── sheet plumbing ───── */

  const addBlock = (type: SectionType) => {
    const s = newSection(type);
    setDraft((d) => ({ ...d, sections: [...d.sections, s] }));
    setSheet(null);
    window.setTimeout(() => openItem({ sec: s.id, i: 0 }), 260);
  };

  const selected =
    sheet?.k === "item"
      ? `[data-sec="${CSS.escape(sheet.t.sec)}"] [data-item="${sheet.t.i}"], [data-sec="${CSS.escape(sheet.t.sec)}"][data-item="${sheet.t.i}"]`
      : sheet?.k === "section"
        ? `[data-sec="${CSS.escape(sheet.sec)}"]`
        : // the small profile parts too, so it's always clear what the open panel is editing
          sheet?.k === "photo"
          ? `[data-ed-photo="${sheet.which}"]`
          : sheet?.k === "toggle"
            ? `[data-ed-field="${sheet.which}"]`
            : sheet?.k === "location" || sheet?.k === "tags" || sheet?.k === "reach"
              ? `[data-ed-field="${sheet.k}"]`
              : null;

  const editing = mode === "edit";

  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-ui-sunken">
      {/* selection + lifted styling for whatever is being edited right now */}
      {/* the panel is non-modal, but the dialog underneath still sets pointer-events:none on <body>,
          which swallowed every click on the page while a panel was open. The page must stay clickable beside it. */}
      {editing && sheet && <style>{`body{pointer-events:auto!important}`}</style>}
      {/* desktop: hovering shows what a click will edit */}
      {wide && (
        <style>{`@media (hover:hover){.ed-live [data-item]:hover,.ed-live [data-ed-photo]:hover,.ed-live [data-ed-field]:hover,.ed-live [data-sec]>h2:hover{outline:1.5px dashed color-mix(in oklab,var(--p-ink) 35%,transparent);outline-offset:3px;border-radius:var(--p-radius);cursor:pointer}.ed-live [data-edit]:not([data-edit^="s:"]):hover{outline:1.5px dashed color-mix(in oklab,var(--p-ink) 35%,transparent);outline-offset:3px;border-radius:6px;cursor:text}.ed-live [data-edit]:focus{outline:1.5px solid color-mix(in oklab,var(--p-accent) 70%,transparent);outline-offset:3px;border-radius:6px}}`}</style>
      )}
      {(selected || lift) && (
        <style>{`${selected ? `.ed-live ${selected.split(", ").join(", .ed-live ")}{outline:1.5px solid color-mix(in oklab,var(--p-accent) 55%,transparent);outline-offset:2px;border-radius:var(--p-radius)}` : ""}${
          lift ? `.ed-live [data-sec="${CSS.escape(lift.id)}"]{opacity:.3;transition:opacity .2s}` : ""
        }`}</style>
      )}

      {/* desktop: one top bar that carries the page tools, in edit and preview alike */}
      {/* phones · edit: the editor's own top bar · preview: one slim bar, back + devices, so the page gets the screen */}
      {wide && typeof header === "function" ? (
        header(
          <>
            <TopTool icon={Palette} label="Theme" on={sheet?.k === "theme"} disabled={!editing} onClick={() => setSheet(sheet?.k === "theme" ? null : { k: "theme" })} />
            <TopTool icon={Layers} label="Blocks" on={sheet?.k === "blocks"} disabled={!editing} onClick={() => setSheet(sheet?.k === "blocks" ? null : { k: "blocks" })} />
            <button
              type="button"
              disabled={!editing}
              onClick={() => setSheet(sheet?.k === "add" ? null : { k: "add" })}
              className="ui-press ui-tonal inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[13px] leading-none font-semibold whitespace-nowrap disabled:opacity-40"
            >
              <Plus className="size-4" strokeWidth={2.4} /> Add block
            </button>
            <span className="mx-1 h-5 w-px bg-ui-line" aria-hidden />
            <TopTool
              icon={editing ? Eye : PenLine}
              label={editing ? "Preview" : "Edit"}
              on={!editing}
              onClick={() => {
                setSheet(null);
                setMode(editing ? "preview" : "edit");
              }}
            />
          </>,
        )
      ) : editing ? (
        (header as ReactNode)
      ) : (
        <div className="flex h-10 shrink-0 items-center gap-1 border-b border-ui-line bg-ui-panel px-1.5">
          <button
            type="button"
            aria-label="Back to editing"
            onClick={() => setMode("edit")}
            className="ui-press grid size-8 place-items-center rounded-full text-ui-ink"
          >
            <ArrowLeft className="size-[18px]" strokeWidth={2} />
          </button>
          <div role="radiogroup" aria-label="Preview size" className="mx-auto flex items-center gap-0.5 rounded-full bg-ui-sunken p-0.5">
            {DEVICES.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={device === id}
                aria-label={label}
                onClick={() => setDevice(id)}
                className={`ui-press grid h-7 w-10 place-items-center rounded-full transition-colors ${
                  device === id ? "bg-ui-panel text-ui-ink shadow-[0_1px_2px_rgb(0_0_0/0.12)]" : "text-ui-muted"
                }`}
              >
                <Icon className="size-[15px]" strokeWidth={1.9} />
              </button>
            ))}
          </div>
          <span className="size-8" aria-hidden />
        </div>
      )}

      {editing || wide || device === "phone" ? (
        <div
          ref={scroller}
          className={`no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain ${editing ? "ed-live" : "ed-mprev"}`}
          style={{
            // phones with a sheet up: enough room to scroll the end of the page above it
            paddingBottom: editing ? (kb.inset ? kb.inset + 16 : sheet && !wide ? "70dvh" : 96) : undefined,
            // desktop: the docked sheet takes the right edge; the page slides over so nothing hides under it
            paddingRight: wide && editing && sheet ? 404 : undefined,
            transition: wide ? "padding-right 260ms cubic-bezier(0.23,1,0.32,1)" : undefined,
          }}
          onPointerDownCapture={editing ? onPointerDownCapture : undefined}
          onClickCapture={onClickCapture}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          {wide && frame === "mobile" ? (
            <div
              className="mx-auto my-6 w-[420px] max-w-full overflow-hidden shadow-[0_0_0_1px_var(--ui-line),0_30px_80px_-40px_rgb(0_0_0/0.5)]"
              // concentric with the page's tiles: their radius plus the page's 16px inset
              style={{ borderRadius: resolveTheme(draft.theme).radius + 16 }}
            >
              <Page draft={draft} api={editing ? api : null} />
            </div>
          ) : (
            <Page draft={draft} api={editing ? api : null} />
          )}
        </div>
      ) : (
        <ScaledPreview portfolio={draft} width={device === "tablet" ? 820 : 1280} />
      )}

      {/* lifted section: a chip under the finger, and a line where it will land */}
      {lift && (
        <>
          {lift.line && lift.moved && (
            <div
              className="pointer-events-none fixed z-40 h-[3px] rounded-full bg-ui-ink shadow-[0_0_0_3px_var(--ui-panel)] transition-[top] duration-100"
              style={{ top: lift.line.top - 1.5, left: lift.line.left + 4, width: lift.line.width - 8 }}
            />
          )}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", bounce: 0.3, duration: 0.3 }}
            className="pointer-events-none fixed z-50 flex items-center gap-2 rounded-full bg-ui-ink py-2.5 pr-4 pl-3 text-sm font-semibold text-ui-panel shadow-[0_18px_40px_-10px_rgb(0_0_0/0.5)]"
            style={{ left: lift.x, top: lift.y, translate: "-50% -130%" }}
          >
            <Layers className="size-4" /> {lift.title}
          </motion.div>
        </>
      )}

      {/* first visit: how this works, once */}
      <AnimatePresence>
        {editing && hint && !typing && !sheet && (
          <motion.button
            type="button"
            onClick={dismissHint}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.22, ease: EASE, delay: 0.4 }}
            className="fixed inset-x-0 z-30 mx-auto w-fit rounded-full bg-ui-ink px-4 py-2 text-[13px] font-medium text-ui-panel shadow-lg"
            style={{ bottom: "calc(max(1rem, env(safe-area-inset-bottom)) + 76px)" }}
          >
            {wide ? "Click anything to edit · hold a section to drag it" : "Tap anything to edit · hold a section to move it"}
          </motion.button>
        )}
      </AnimatePresence>

      {/* dock */}
      <AnimatePresence>
        {editing && !wide && !typing && !lift && (
          <motion.nav
            key="dock"
            aria-label="Page tools"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="fixed inset-x-0 z-30 mx-auto flex w-fit items-center gap-1 rounded-full bg-ui-panel/92 p-1.5 shadow-[0_12px_36px_-10px_rgb(0_0_0/0.4),0_0_0_1px_var(--ui-line)] backdrop-blur-xl"
            style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
          >
            <>
                <DockBtn icon={Palette} label="Theme" on={sheet?.k === "theme"} onClick={() => setSheet(sheet?.k === "theme" ? null : { k: "theme" })} />
                <button
                  type="button"
                  aria-label="Add a block"
                  onClick={() => setSheet({ k: "add" })}
                  className="ui-press ui-tonal mx-1.5 grid size-12 place-items-center rounded-full"
                >
                  <Plus className="size-5" strokeWidth={2.4} />
                </button>
                <DockBtn icon={Eye} label="Preview" onClick={() => (setSheet(null), setMode("preview"))} />
            </>
          </motion.nav>
        )}
      </AnimatePresence>

      <ItemSheet
        draft={draft}
        setDraft={setDraft}
        target={sheet?.k === "item" ? sheet.t : null}
        onClose={close}
        onGo={openItem}
        onSection={openSection}
      />
      <SectionSheet draft={draft} setDraft={setDraft} sec={sheet?.k === "section" ? sheet.sec : null} onClose={close} onItem={openItem} />
      <ProfileSheet draft={draft} setDraft={setDraft} open={sheet?.k === "profile"} onClose={close} onPhoto={(which) => setSheet({ k: "photo", which })} onLocation={() => setSheet({ k: "location" })} />
      <LocationSheet draft={draft} setDraft={setDraft} open={sheet?.k === "location"} onClose={close} />
      <ReachSheet draft={draft} setDraft={setDraft} open={sheet?.k === "reach"} onClose={close} onPreview={() => (setSheet(null), setMode("preview"))} />
      <TagsSheet draft={draft} setDraft={setDraft} open={sheet?.k === "tags"} onClose={close} />
      <ToggleSheet draft={draft} setDraft={setDraft} which={sheet?.k === "toggle" ? sheet.which : null} onClose={close} />
      <PhotoSheet draft={draft} setDraft={setDraft} which={sheet?.k === "photo" ? sheet.which : null} onClose={close} />
      <BlocksSheet
        draft={draft}
        setDraft={setDraft}
        open={sheet?.k === "blocks"}
        onClose={close}
        onOpen={openSection}
        onAdd={() => setSheet({ k: "add" })}
      />
      <AddSheet draft={draft} open={sheet?.k === "add"} onClose={close} onAdd={addBlock} onBlocks={() => setSheet({ k: "blocks" })} />
      <ThemeSheet draft={draft} setDraft={setDraft} open={sheet?.k === "theme"} onClose={close} />
    </div>
  );
}

function TopTool({ icon: Icon, label, onClick, on, disabled }: { icon: typeof Eye; label: string; onClick: () => void; on?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={on}
      className={`ui-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[13px] leading-none font-semibold whitespace-nowrap text-ui-ink transition-[background-color,box-shadow] disabled:opacity-40 ${
        on ? "bg-ui-sunken shadow-[inset_0_0_0_1.5px_var(--ui-ink)]" : "bg-ui-sunken hover:shadow-[inset_0_0_0_1px_var(--ui-line)]"
      }`}
    >
      <Icon className="size-4" strokeWidth={1.9} />
      {label}
    </button>
  );
}

function DockBtn({ icon: Icon, label, onClick, on }: { icon: typeof Eye; label: string; onClick: () => void; on?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`ui-press flex h-12 w-[76px] flex-col items-center justify-center gap-[3px] rounded-full text-[10.5px] leading-none font-medium transition-colors ${
        on ? "bg-ui-sunken text-ui-ink" : "text-ui-muted"
      }`}
    >
      <Icon className="size-[19px]" strokeWidth={1.85} />
      {label}
    </button>
  );
}

/** The page at a tablet or desktop width, scaled down to fit the phone, and still scrollable. */
function ScaledPreview({ portfolio, width }: { portfolio: Portfolio; width: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const pad = 12;
  const s = size.w ? Math.min(1, (size.w - pad * 2) / width) : 0;
  const h = size.h - pad * 2;
  return (
    <div ref={box} className="relative min-h-0 flex-1 overflow-hidden">
      {s > 0 && (
        <div
          className="absolute overflow-hidden rounded-[14px] bg-ui-panel shadow-[0_0_0_1px_var(--ui-line),0_20px_50px_-24px_rgb(0_0_0/0.4)]"
          style={{ left: Math.max(pad, (size.w - width * s) / 2), top: pad, width: width * s, height: h }}
        >
          <div className="flex h-6 items-center gap-1 border-b border-ui-line px-2.5">
            <span className="size-1.5 rounded-full bg-ui-line" />
            <span className="size-1.5 rounded-full bg-ui-line" />
            <span className="size-1.5 rounded-full bg-ui-line" />
            <span className="mx-auto truncate font-mono text-[9px] text-ui-muted">{portfolio.slug || "yourname"}.sck.bio</span>
          </div>
          <div
            className="no-scrollbar overflow-y-auto"
            style={{ width, height: (h - 24) / s, transform: `scale(${s})`, transformOrigin: "0 0" }}
          >
            <PortfolioView portfolio={portfolio} className="min-h-full" />
          </div>
        </div>
      )}
    </div>
  );
}
