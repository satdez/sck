"use client";

import {
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  ImagePlus,
  Layers,
  Link2,
  Loader2,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Shuffle,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import { Reorder, useDragControls } from "motion/react";
import { useRef, useState, useSyncExternalStore, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { toast } from "sonner";
import { Drawer } from "vaul";
import type { Portfolio, Profile, Section, SectionType } from "@/lib/types";
import { shuffleTheme } from "@/lib/themes";
import { DesignPanel } from "../design-panel";
import { SECTION_META, type Field } from "../schema";
import { FieldRow, inputCls, MAX_VIDEO, readDataUrl, shrinkImage, Switch } from "../ui";
import { itemsOf, metaOf, moveInArray, patchSection, setItems, type Item } from "./ops";
import { useKeyboard } from "./use-keyboard";

type SetDraft = Dispatch<SetStateAction<Portfolio>>;

/* ───────── the sheet itself ───────── */

/**
 * A bottom sheet that rides on top of the keyboard: its bottom follows the visual viewport, so the field you are
 * typing in is never covered. `live` sheets leave the page uncovered and scrollable (theme tweaks show as you go).
 */
export function EdSheet({
  open,
  onClose,
  title,
  sub,
  icon: Icon,
  head,
  footer,
  children,
  max = "72dvh",
  live,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  sub?: ReactNode;
  icon?: LucideIcon;
  head?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  max?: string;
  live?: boolean;
}) {
  const kb = useKeyboard();
  const wide = useWide();
  // desktop: a panel docked on the right, the page stays live beside it (clicking another part swaps the panel)
  const docked = wide;
  const keepOpen = live || docked;
  return (
    <Drawer.Root open={open} onOpenChange={(o) => !o && onClose()} repositionInputs={false} modal={!keepOpen} direction={docked ? "right" : "bottom"}>
      <Drawer.Portal>
        {!keepOpen && <Drawer.Overlay className="fixed inset-0 z-50 bg-black/25" />}
        <Drawer.Content
          aria-describedby={undefined}
          onPointerDownOutside={keepOpen ? (e) => e.preventDefault() : undefined}
          onInteractOutside={keepOpen ? (e) => e.preventDefault() : undefined}
          className={
            docked
              ? // after:hidden: vaul pads the drawer's far side with an ::after filler; a floating panel would show it in its margin
                "app ed-sheet fixed top-[68px] right-3 bottom-3 z-50 flex w-[380px] flex-col after:hidden! rounded-[22px] bg-ui-panel text-ui-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45),0_0_0_1px_var(--ui-line)] outline-none"
              : "app ed-sheet fixed inset-x-0 z-50 mx-auto flex max-w-lg flex-col rounded-t-[26px] bg-ui-panel text-ui-ink shadow-[0_-16px_48px_-16px_rgb(0_0_0/0.4),0_0_0_1px_var(--ui-line)] outline-none"
          }
          style={docked ? undefined : { bottom: kb.inset, maxHeight: kb.inset ? kb.height - 8 : max }}
        >
          {!docked && <div className={`mx-auto h-1.5 w-9 shrink-0 rounded-full bg-ui-line ${live ? "mt-1.5" : "mt-2"}`} />}
          <div className={`flex items-center gap-3 px-5 ${docked ? "pt-4 pb-3" : live ? "pt-1 pb-1.5" : "pt-2.5 pb-3"}`}>
            {Icon && (
              <span className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-ui-sunken">
                <Icon className="size-[17px]" strokeWidth={1.9} />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <Drawer.Title className="truncate text-[17px] leading-tight font-semibold tracking-tight">{title}</Drawer.Title>
              {sub && <div className="mt-0.5 truncate text-xs text-ui-muted">{sub}</div>}
            </div>
            {head}
            {keepOpen && (
              <button type="button" aria-label="Close" onClick={onClose} className="ui-press grid size-8 place-items-center rounded-full bg-ui-sunken text-ui-muted">
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5"
            style={{ paddingBottom: footer ? 16 : kb.inset ? 16 : "max(20px, env(safe-area-inset-bottom))" }}
            data-vaul-no-drag
          >
            {children}
          </div>
          {footer && (
            <div
              className="flex shrink-0 gap-2 border-t border-ui-line px-5 pt-3"
              style={{ paddingBottom: kb.inset ? 10 : "max(12px, env(safe-area-inset-bottom))" }}
            >
              {footer}
            </div>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

const WIDE = "(min-width: 1024px)";
const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
/** Same breakpoint as the editor's desktop layout. */
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);

/* Sheets keep showing their last target while they animate closed. */
function useSticky<T>(v: T | null): T | null {
  const [last, setLast] = useState(v);
  if (v !== null && v !== last) setLast(v);
  return v ?? last;
}

const btnInk = "ui-press inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-[14px] bg-ui-ink text-[15px] font-semibold text-ui-panel";
const btnGhost =
  "ui-press inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-[14px] text-[15px] font-semibold text-ui-ink shadow-[inset_0_0_0_1px_var(--ui-line)]";

function ActionTile({ icon: Icon, label, onClick, disabled, danger }: { icon: LucideIcon; label: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`ui-press flex flex-col items-center gap-1.5 rounded-[14px] bg-ui-sunken px-1 py-2.5 text-[11.5px] font-medium disabled:opacity-35 ${danger ? "text-red-600" : "text-ui-ink"}`}
    >
      <Icon className="size-[18px]" strokeWidth={1.9} />
      {label}
    </button>
  );
}

/* ───────── fields ───────── */

/** "1.2M", "860k", "23,100,000" → number. */
function parseNum(s: string): number {
  const m = /^\s*([\d.,]+)\s*([kmb])?\s*$/i.exec(s);
  if (!m) return Number(s) || 0;
  const n = Number(m[1].replace(/,/g, ""));
  const mult = { k: 1e3, m: 1e6, b: 1e9 }[(m[2] ?? "").toLowerCase() as "k"] ?? 1;
  return Math.round(n * mult * 100) / 100;
}
function fmtNum(n: number): string {
  if (n >= 1e6 && n % 1e5 === 0) return `${n / 1e6}M`;
  if (n >= 1e3 && n % 100 === 0) return `${n / 1e3}k`;
  return String(n);
}

function NumInput({ id, value, onChange }: { id: string; value: number; onChange: (n: number) => void }) {
  const [text, setText] = useState(fmtNum(value));
  const [focused, setFocused] = useState(false);
  return (
    <input
      id={id}
      inputMode="decimal"
      enterKeyHint="done"
      className={`${inputCls} tabular-nums`}
      value={focused ? text : fmtNum(value)}
      placeholder="1.2M"
      onFocus={() => {
        setText(fmtNum(value));
        setFocused(true);
      }}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parseNum(e.target.value));
      }}
      onBlur={() => setFocused(false)}
    />
  );
}

async function readMedia(f: File, max: number, square: boolean, allowVideo: boolean): Promise<{ url: string; kind: "image" | "video" }> {
  if (allowVideo && f.type.startsWith("video/")) {
    if (f.size > MAX_VIDEO) throw new Error("Video is over 1.5 MB. Paste a link to it instead.");
    return { url: await readDataUrl(f), kind: "video" };
  }
  if (f.type.startsWith("image/")) return { url: await shrinkImage(f, max, square), kind: "image" };
  throw new Error("That file type isn't supported");
}

/** Big tappable picture with Replace / link, for logos and covers. */
function PhotoField({ id, label, value, square, onChange }: { id: string; label: string; value: string; square?: boolean; onChange: (url: string) => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState(false);
  const pick = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try {
      onChange((await readMedia(f, square ? 256 : 960, !!square, false)).url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  };
  return (
    <FieldRow label={label} htmlFor={id}>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => file.current?.click()}
          className={`ui-press relative grid shrink-0 place-items-center overflow-hidden rounded-[14px] bg-ui-sunken shadow-[inset_0_0_0_1px_var(--ui-line)] ${square ? "size-16" : "h-16 w-24"}`}
          aria-label={`Replace ${label.toLowerCase()}`}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <ImagePlus className="size-5 text-ui-muted" />
          )}
          {busy && (
            <span className="absolute inset-0 grid place-items-center bg-black/40 text-white">
              <Loader2 className="size-5 animate-spin" />
            </span>
          )}
        </button>
        <div className="flex flex-1 flex-col gap-1.5">
          <button type="button" onClick={() => file.current?.click()} className="ui-press h-10 rounded-[12px] bg-ui-sunken text-sm font-semibold">
            {value ? "Replace" : "Choose photo"}
          </button>
          <button type="button" onClick={() => setLink((l) => !l)} className="text-xs font-medium text-ui-muted">
            {link ? "Hide link" : "Or paste a link"}
          </button>
        </div>
        <input ref={file} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {link && (
        <input
          id={id}
          type="url"
          inputMode="url"
          className={inputCls}
          placeholder="https://"
          value={value.startsWith("data:") ? "" : value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </FieldRow>
  );
}

function FieldControl({ f, id, value, onChange, autoFocus }: { f: Field; id: string; value: string | number; onChange: (v: string | number) => void; autoFocus?: boolean }) {
  if ("upload" in f && f.upload) return <PhotoField id={id} label={f.label} value={String(value ?? "")} square={f.upload === "square"} onChange={onChange} />;
  let control: ReactNode;
  if (f.type === "select") {
    control = (
      <select id={id} className={inputCls} value={String(value)} onChange={(e) => onChange(e.target.value)}>
        {f.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else if (f.type === "textarea") {
    control = <textarea id={id} rows={3} autoFocus={autoFocus} className={`${inputCls} resize-none`} value={String(value)} onChange={(e) => onChange(e.target.value)} />;
  } else if (f.type === "color") {
    control = (
      <label htmlFor={id} className="flex h-11 items-center gap-3 rounded-[12px] border border-ui-line px-2">
        <input id={id} type="color" className="size-8 cursor-pointer rounded-lg border-0 bg-transparent p-0" value={String(value)} onChange={(e) => onChange(e.target.value)} />
        <span className="font-mono text-sm text-ui-muted uppercase">{value}</span>
      </label>
    );
  } else if (f.type === "number") {
    control = <NumInput id={id} value={Number(value) || 0} onChange={onChange} />;
  } else {
    control = (
      <input
        id={id}
        type={f.type === "url" ? "url" : "text"}
        inputMode={f.type === "url" ? "url" : undefined}
        enterKeyHint="next"
        autoFocus={autoFocus}
        autoCapitalize={f.type === "url" ? "none" : undefined}
        className={inputCls}
        value={String(value)}
        placeholder={f.placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  return (
    <FieldRow label={f.label} hint={f.hint} htmlFor={id}>
      {control}
    </FieldRow>
  );
}

/* ───────── item ───────── */

export type ItemTarget = { sec: string; i: number; focus?: string };

export function ItemSheet({
  draft,
  setDraft,
  target,
  onClose,
  onGo,
  onSection,
}: {
  draft: Portfolio;
  setDraft: SetDraft;
  target: ItemTarget | null;
  onClose: () => void;
  onGo: (t: ItemTarget) => void;
  onSection: (sec: string) => void;
}) {
  const t = useSticky(target);
  const s = t && draft.sections.find((x) => x.id === t.sec);
  const items = s ? itemsOf(s) : [];
  const i = t ? Math.min(t.i, items.length - 1) : 0;
  const item = items[i];
  if (!s || !item || !t) return <EdSheet open={false} onClose={onClose} title="">{null}</EdSheet>;
  const meta = metaOf(s.type);
  const write = (next: Item[]) => setDraft((d) => patchSection(d, s.id, (x) => setItems(x, next)));

  const remove = () => {
    const before = draft;
    write(items.filter((_, j) => j !== i));
    onClose();
    toast("Removed", { action: { label: "Undo", onClick: () => setDraft(before) } });
  };

  return (
    <EdSheet
      open={!!target}
      onClose={onClose}
      icon={meta.icon}
      // a one-card section is named for what it is; its summary there is a raw email or link
      title={meta.single ? meta.label : meta.summary(item).trim() || meta.label}
      sub={
        <button type="button" onClick={() => onSection(s.id)} className="underline-offset-2 hover:underline">
          {s.title}
        </button>
      }
      head={
        !meta.single &&
        items.length > 1 && (
          <div className="flex items-center rounded-full bg-ui-sunken p-0.5">
            <button type="button" aria-label="Previous item" disabled={i === 0} onClick={() => onGo({ sec: s.id, i: i - 1 })} className="ui-press grid size-8 place-items-center rounded-full disabled:opacity-30">
              <ChevronLeft className="size-4" />
            </button>
            <span className="min-w-8 text-center text-xs font-medium tabular-nums">
              {i + 1}/{items.length}
            </span>
            <button type="button" aria-label="Next item" disabled={i === items.length - 1} onClick={() => onGo({ sec: s.id, i: i + 1 })} className="ui-press grid size-8 place-items-center rounded-full disabled:opacity-30">
              <ChevronRight className="size-4" />
            </button>
          </div>
        )
      }
      footer={
        <>
          {!meta.single && (
            <button
              type="button"
              className={btnGhost}
              onClick={() => {
                write([...items, meta.blank()]);
                onGo({ sec: s.id, i: items.length });
              }}
            >
              <Plus className="size-4" /> Add another
            </button>
          )}
          <button type="button" className={btnInk} onClick={onClose}>
            Done
          </button>
        </>
      }
    >
      <div key={`${s.id}-${i}`} className="flex flex-col gap-4 pt-1">
        {meta.fields.map((f) => (
          <FieldControl
            key={f.key}
            f={f}
            id={`m-${s.id}-${i}-${f.key}`}
            value={item[f.key] ?? ""}
            autoFocus={t.focus === f.key}
            onChange={(v) => write(items.map((x, j) => (j === i ? { ...x, [f.key]: v } : x)))}
          />
        ))}
        {!meta.single && (
          <div className="grid grid-cols-4 gap-2 pt-1">
            <ActionTile icon={ArrowUp} label="Earlier" disabled={i === 0} onClick={() => (write(moveInArray(items, i, i - 1)), onGo({ sec: s.id, i: i - 1 }))} />
            <ActionTile icon={ArrowDown} label="Later" disabled={i === items.length - 1} onClick={() => (write(moveInArray(items, i, i + 1)), onGo({ sec: s.id, i: i + 1 }))} />
            <ActionTile
              icon={Copy}
              label="Duplicate"
              onClick={() => {
                const next = items.slice();
                next.splice(i + 1, 0, { ...item });
                write(next);
                onGo({ sec: s.id, i: i + 1 });
              }}
            />
            <ActionTile icon={Trash2} label="Delete" danger onClick={remove} />
          </div>
        )}
      </div>
    </EdSheet>
  );
}

/* ───────── section ───────── */

export function SectionSheet({
  draft,
  setDraft,
  sec,
  onClose,
  onItem,
}: {
  draft: Portfolio;
  setDraft: SetDraft;
  sec: string | null;
  onClose: () => void;
  onItem: (t: ItemTarget) => void;
}) {
  const id = useSticky(sec);
  const idx = draft.sections.findIndex((x) => x.id === id);
  const s = draft.sections[idx];
  if (!s) return <EdSheet open={false} onClose={onClose} title="">{null}</EdSheet>;
  const meta = metaOf(s.type);
  const items = itemsOf(s);
  const patch = (fn: (x: Section) => Section) => setDraft((d) => patchSection(d, s.id, fn));
  const move = (to: number) => setDraft((d) => ({ ...d, sections: moveInArray(d.sections, idx, to) }));

  return (
    <EdSheet
      open={!!sec}
      onClose={onClose}
      icon={meta.icon}
      title={s.title || meta.label}
      sub={meta.single ? meta.label : `${items.length} ${items.length === 1 ? "item" : "items"}`}
      footer={
        <button type="button" className={btnInk} onClick={onClose}>
          Done
        </button>
      }
    >
      <div className="flex flex-col gap-4 pt-1">
        <FieldRow label="Title" htmlFor="m-sec-title">
          <input id="m-sec-title" enterKeyHint="done" className={inputCls} value={s.title} onChange={(e) => patch((x) => ({ ...x, title: e.target.value }) as Section)} />
        </FieldRow>
        <div className="rounded-[14px] bg-ui-sunken px-3.5 py-2">
          <Switch label="Show on my page" checked={s.visible} onChange={(v) => patch((x) => ({ ...x, visible: v }) as Section)} />
        </div>

        <div className="flex flex-col overflow-hidden rounded-[14px] shadow-[inset_0_0_0_1px_var(--ui-line)]">
          {items.map((it, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onItem({ sec: s.id, i })}
              className="ui-press flex min-h-12 items-center gap-3 border-b border-ui-line px-3.5 text-left text-[15px] last:border-b-0"
            >
              <span className="min-w-0 flex-1 truncate">{meta.summary(it).trim() || "Untitled"}</span>
              <ChevronRight className="size-4 shrink-0 text-ui-muted" />
            </button>
          ))}
          {!meta.single && (
            <button
              type="button"
              onClick={() => {
                patch((x) => setItems(x, [...itemsOf(x), meta.blank()]));
                onItem({ sec: s.id, i: items.length });
              }}
              className="ui-press flex min-h-12 items-center gap-2 px-3.5 text-[15px] font-medium text-ui-muted"
            >
              <Plus className="size-4" /> Add item
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <ActionTile icon={ArrowUp} label="Move up" disabled={idx === 0} onClick={() => move(idx - 1)} />
          <ActionTile icon={ArrowDown} label="Move down" disabled={idx === draft.sections.length - 1} onClick={() => move(idx + 1)} />
          <ActionTile
            icon={Trash2}
            label="Delete"
            danger
            onClick={() => {
              const before = draft;
              setDraft((d) => ({ ...d, sections: d.sections.filter((x) => x.id !== s.id) }));
              onClose();
              toast(`Deleted ${s.title}`, { action: { label: "Undo", onClick: () => setDraft(before) } });
            }}
          />
        </div>
      </div>
    </EdSheet>
  );
}

/* ───────── the Reach out button ───────── */

export function ReachSheet({ draft, setDraft, open, onClose, onPreview }: { draft: Portfolio; setDraft: SetDraft; open: boolean; onClose: () => void; onPreview: () => void }) {
  const label = draft.profile.reachLabel ?? "";
  return (
    <EdSheet
      open={open}
      onClose={onClose}
      icon={MessageCircle}
      title="Reach out button"
      sub="How brands start a chat with you"
      max="58dvh"
      footer={
        <>
          <button type="button" className={btnGhost} onClick={onPreview}>
            Try it
          </button>
          <button type="button" className={btnInk} onClick={onClose}>
            Done
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4 pt-1">
        <FieldRow label="Button text" htmlFor="m-reach-label" hint={`${label.length}/20`}>
          <input
            id="m-reach-label"
            enterKeyHint="done"
            maxLength={20}
            placeholder="Reach out"
            className={inputCls}
            value={label}
            onChange={(e) => setDraft((d) => ({ ...d, profile: { ...d.profile, reachLabel: e.target.value } }))}
          />
        </FieldRow>
        <div className="flex flex-wrap gap-1.5">
          {["Reach out", "Work with me", "Book me", "Collab"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setDraft((d) => ({ ...d, profile: { ...d.profile, reachLabel: t === "Reach out" ? "" : t } }))}
              className={`ui-press h-9 rounded-full px-3.5 text-sm font-medium ${(label || "Reach out") === t ? "bg-ui-ink text-ui-panel" : "bg-ui-sunken"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <p className="rounded-[14px] bg-ui-sunken px-3.5 py-3 text-xs leading-relaxed text-ui-muted">
          Visitors fill in their brand, email and a note. The message lands in your Solo inbox and a chat opens, so you don’t set up an address or form.
        </p>
      </div>
    </EdSheet>
  );
}

/* ───────── niches ───────── */

function TagsField({ draft, setDraft }: { draft: Portfolio; setDraft: SetDraft }) {
  const p = draft.profile;
  const set = (tags: string[]) => setDraft((d) => ({ ...d, profile: { ...d.profile, tags } }));
  const [tag, setTag] = useState("");
  const addTag = () => {
    const t = tag.trim();
    if (t && !p.tags.includes(t)) set([...p.tags, t]);
    setTag("");
  };
  return (
        <FieldRow label="Niches" htmlFor="m-pf-tag">
          <div className="flex flex-wrap items-center gap-1.5 rounded-[12px] border border-ui-line p-1.5">
            {p.tags.map((t) => (
              <span key={t} className="inline-flex h-8 items-center gap-1 rounded-full bg-ui-sunken pr-1 pl-3 text-sm font-medium">
                {t}
                <button type="button" aria-label={`Remove ${t}`} onClick={() => set(p.tags.filter((x) => x !== t))} className="grid size-6 place-items-center rounded-full text-ui-muted">
                  <X className="size-3.5" />
                </button>
              </span>
            ))}
            <input
              id="m-pf-tag"
              value={tag}
              enterKeyHint="done"
              placeholder={p.tags.length ? "Add" : "Tech, Travel…"}
              onChange={(e) => {
                const v = e.target.value;
                if (v.endsWith(",")) {
                  const t = v.slice(0, -1).trim();
                  if (t && !p.tags.includes(t)) set([...p.tags, t]);
                  setTag("");
                } else setTag(v);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag();
                }
                if (e.key === "Backspace" && !tag && p.tags.length) set(p.tags.slice(0, -1));
              }}
              onBlur={addTag}
              className="h-8 min-w-20 flex-1 bg-transparent px-1.5 text-[16px] outline-none placeholder:text-ui-muted/70"
            />
          </div>
        </FieldRow>
  );
}

export function TagsSheet({ draft, setDraft, open, onClose }: { draft: Portfolio; setDraft: SetDraft; open: boolean; onClose: () => void }) {
  return (
    <EdSheet
      open={open}
      onClose={onClose}
      title="Niches"
      sub="What you make content about"
      max="50dvh"
      footer={
        <button type="button" className={btnInk} onClick={onClose}>
          Done
        </button>
      }
    >
      <div className="pt-1">
        <TagsField draft={draft} setDraft={setDraft} />
      </div>
    </EdSheet>
  );
}

/* ───────── profile ───────── */

export function ProfileSheet({
  draft,
  setDraft,
  open,
  onClose,
  onPhoto,
  onLocation,
}: {
  draft: Portfolio;
  setDraft: SetDraft;
  open: boolean;
  onClose: () => void;
  onPhoto: (w: "avatar" | "banner") => void;
  onLocation: () => void;
}) {
  const p = draft.profile;
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setDraft((d) => ({ ...d, profile: { ...d.profile, [k]: v } }));
  return (
    <EdSheet
      open={open}
      onClose={onClose}
      title="Profile"
      footer={
        <button type="button" className={btnInk} onClick={onClose}>
          Done
        </button>
      }
    >
      <div className="flex flex-col gap-4 pt-1">
        <div className="flex gap-3">
          <button type="button" onClick={() => onPhoto("avatar")} className="ui-press relative size-20 shrink-0 overflow-hidden rounded-full bg-ui-sunken" aria-label="Change photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.avatar && <img src={p.avatar} alt="" className="size-full object-cover" />}
            <span className="absolute inset-x-0 bottom-0 grid h-6 place-items-center bg-black/45 text-white">
              <Camera className="size-3.5" />
            </span>
          </button>
          <button type="button" onClick={() => onPhoto("banner")} className="ui-press relative h-20 flex-1 overflow-hidden rounded-[16px] bg-ui-sunken" aria-label="Change banner">
            {p.banner.url &&
              (p.banner.type === "video" ? (
                <video src={p.banner.url} muted playsInline className="size-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.banner.url} alt="" className="size-full object-cover" />
              ))}
            <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[11px] font-medium text-white">
              <ImagePlus className="size-3" /> Banner
            </span>
          </button>
        </div>
        <FieldRow label="Name" htmlFor="m-pf-name">
          <input id="m-pf-name" enterKeyHint="next" className={inputCls} value={p.name} onChange={(e) => set("name", e.target.value)} />
        </FieldRow>
        <FieldRow label="Bio" htmlFor="m-pf-bio" hint={`${p.bio.length}/160`}>
          <textarea id="m-pf-bio" rows={2} maxLength={160} className={`${inputCls} resize-none`} value={p.bio} onChange={(e) => set("bio", e.target.value)} />
        </FieldRow>
        <TagsField draft={draft} setDraft={setDraft} />
        <FieldRow label="Location" htmlFor="m-pf-loc">
          <button id="m-pf-loc" type="button" onClick={onLocation} className={`${inputCls} ui-press flex items-center gap-2 text-left`}>
            <MapPin className="size-4 shrink-0 text-ui-muted" />
            <span className={`min-w-0 flex-1 truncate ${p.location ? "" : "text-ui-muted"}`}>{p.location || "Choose a country"}</span>
            <ChevronRight className="size-4 shrink-0 text-ui-muted" />
          </button>
        </FieldRow>
        <div className="flex flex-col rounded-[14px] bg-ui-sunken px-3.5 py-2">
          <Switch label="Open to collabs" checked={p.available} onChange={(v) => set("available", v)} />
        </div>
      </div>
    </EdSheet>
  );
}

/* ───────── location: country picker + optional city ───────── */

type Country = { code: string; name: string; flag: string };

let countryCache: Country[] | null = null;
function useCountries(): Country[] {
  if (countryCache) return countryCache;
  const out: Country[] = [];
  try {
    const names = new Intl.DisplayNames(["en"], { type: "region" });
    for (let a = 65; a <= 90; a++) {
      for (let b = 65; b <= 90; b++) {
        const code = String.fromCharCode(a, b);
        let name: string | undefined;
        try {
          name = names.of(code);
        } catch {
          continue;
        }
        if (!name || name === code || /^(Unknown|Outlying|Pseudo)/i.test(name)) continue;
        out.push({ code, name, flag: String.fromCodePoint(0x1f1e6 + a - 65, 0x1f1e6 + b - 65) });
      }
    }
  } catch {
    /* no Intl.DisplayNames: the city field still works */
  }
  countryCache = out.sort((x, y) => x.name.localeCompare(y.name));
  return countryCache;
}

export function LocationSheet({ draft, setDraft, open, onClose }: { draft: Portfolio; setDraft: SetDraft; open: boolean; onClose: () => void }) {
  const countries = useCountries();
  const loc = draft.profile.location;
  const [q, setQ] = useState("");
  const set = (v: string) => setDraft((d) => ({ ...d, profile: { ...d.profile, location: v } }));
  const done = () => {
    setQ("");
    onClose();
  };

  // "Bengaluru, India" → city + country (the country is whatever follows the last comma, if it is a real one)
  const i = loc.lastIndexOf(",");
  const tail = (i >= 0 ? loc.slice(i + 1) : loc).trim().toLowerCase();
  const current = countries.find((c) => c.name.toLowerCase() === tail);
  const city = current ? (i >= 0 ? loc.slice(0, i).trim() : "") : loc;
  const join = (c: string, country?: string) => [c.trim(), country].filter(Boolean).join(", ");

  const list = q.trim() ? countries.filter((c) => c.name.toLowerCase().includes(q.trim().toLowerCase())) : countries;
  return (
    <EdSheet
      open={open}
      onClose={done}
      icon={MapPin}
      title="Location"
      sub={loc || "Where are you based?"}
      max="82dvh"
      footer={
        <>
          {loc && (
            <button type="button" className={btnGhost} onClick={() => set("")}>
              Clear
            </button>
          )}
          <button type="button" className={btnInk} onClick={done}>
            Done
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4 pt-1">
        <FieldRow label="City (optional)" htmlFor="m-loc-city">
          <input
            id="m-loc-city"
            enterKeyHint="done"
            autoComplete="address-level2"
            placeholder="Bengaluru"
            className={inputCls}
            value={city}
            onChange={(e) => set(join(e.target.value, current?.name))}
          />
        </FieldRow>
        <FieldRow label="Country" htmlFor="m-loc-q">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ui-muted" />
            <input id="m-loc-q" type="search" enterKeyHint="search" placeholder="Search countries" className={`${inputCls} pl-10`} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </FieldRow>
        <div className="flex flex-col overflow-hidden rounded-[14px] shadow-[inset_0_0_0_1px_var(--ui-line)]">
          {list.map((c) => {
            const on = current?.code === c.code;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => {
                  set(join(city, c.name));
                  done();
                }}
                className={`ui-press flex min-h-12 items-center gap-3 border-b border-ui-line px-3.5 text-left text-[15px] last:border-b-0 ${on ? "bg-ui-sunken font-semibold" : ""}`}
              >
                <span className="text-xl leading-none">{c.flag}</span>
                <span className="min-w-0 flex-1 truncate">{c.name}</span>
                {on && <Check className="size-4 shrink-0" />}
              </button>
            );
          })}
          {!list.length && <p className="px-3.5 py-6 text-center text-sm text-ui-muted">No country called “{q}”</p>}
        </div>
      </div>
    </EdSheet>
  );
}

/* ───────── a single switch: tapping the pill on the page opens just that ───────── */

export function ToggleSheet({ draft, setDraft, which, onClose }: { draft: Portfolio; setDraft: SetDraft; which: "available" | null; onClose: () => void }) {
  const w = useSticky(which) ?? "available";
  const p = draft.profile;
  const copy = {
    available: { title: "Open to collabs", label: "Show “Open to collabs”", hint: "The green pill under your photo that tells brands you take work." },
  }[w];
  return (
    <EdSheet
      open={!!which}
      onClose={onClose}
      title={copy.title}
      max="40dvh"
      footer={
        <button type="button" className={btnInk} onClick={onClose}>
          Done
        </button>
      }
    >
      <div className="flex flex-col gap-3 pt-1">
        <div className="rounded-[14px] bg-ui-sunken px-3.5 py-2">
          <Switch label={copy.label} checked={p[w]} onChange={(v) => setDraft((d) => ({ ...d, profile: { ...d.profile, [w]: v } }))} />
        </div>
        <p className="px-1 text-xs text-ui-muted">{copy.hint}</p>
      </div>
    </EdSheet>
  );
}

/* ───────── photo (avatar / banner) ───────── */

export function PhotoSheet({
  draft,
  setDraft,
  which,
  onClose,
}: {
  draft: Portfolio;
  setDraft: SetDraft;
  which: "avatar" | "banner" | null;
  onClose: () => void;
}) {
  const w = useSticky(which) ?? "avatar";
  const lib = useRef<HTMLInputElement>(null);
  const cam = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState(false);
  const p = draft.profile;
  const banner = w === "banner";
  const current = banner ? p.banner.url : p.avatar;

  const apply = (url: string, kind: "image" | "video" = "image") =>
    setDraft((d) => ({ ...d, profile: banner ? { ...d.profile, banner: { url, type: kind } } : { ...d.profile, avatar: url } }));

  const pick = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try {
      const r = await readMedia(f, banner ? 1600 : 320, !banner, banner);
      apply(r.url, r.kind);
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      for (const r of [lib, cam]) if (r.current) r.current.value = "";
    }
  };

  const row = "ui-press flex min-h-13 w-full items-center gap-3 px-4 text-left text-[15px] font-medium border-b border-ui-line last:border-b-0";
  return (
    <EdSheet open={!!which} onClose={onClose} title={banner ? "Banner" : "Profile photo"}>
      <div className="flex flex-col gap-4 pt-1">
        <div className={`relative mx-auto overflow-hidden bg-ui-sunken ${banner ? "aspect-[16/7] w-full rounded-[18px]" : "size-32 rounded-full"}`}>
          {current &&
            (banner && p.banner.type === "video" ? (
              <video src={current} autoPlay muted loop playsInline className="size-full object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current} alt="" className="size-full object-cover" />
            ))}
          {busy && (
            <span className="absolute inset-0 grid place-items-center bg-black/40 text-white">
              <Loader2 className="size-6 animate-spin" />
            </span>
          )}
        </div>
        <div className="overflow-hidden rounded-[16px] bg-ui-sunken">
          <button type="button" className={row} onClick={() => lib.current?.click()}>
            <ImagePlus className="size-5 text-ui-muted" /> {banner ? "Choose photo or video" : "Choose from library"}
          </button>
          <button type="button" className={row} onClick={() => cam.current?.click()}>
            <Camera className="size-5 text-ui-muted" /> Take photo
          </button>
          <button type="button" className={row} onClick={() => setLink((l) => !l)}>
            <Link2 className="size-5 text-ui-muted" /> Paste a link
          </button>
          {banner && current && (
            <button
              type="button"
              className={`${row} text-red-600`}
              onClick={() => {
                apply("");
                onClose();
              }}
            >
              <Trash2 className="size-5" /> Remove banner
            </button>
          )}
        </div>
        {link && (
          <input
            type="url"
            inputMode="url"
            autoCapitalize="none"
            enterKeyHint="done"
            className={inputCls}
            placeholder="https://"
            value={current.startsWith("data:") ? "" : current}
            onChange={(e) => apply(e.target.value, /\.(mp4|webm|mov)(\?|$)/i.test(e.target.value) ? "video" : "image")}
          />
        )}
        <input ref={lib} type="file" accept={banner ? "image/*,video/mp4,video/webm" : "image/*"} className="sr-only" tabIndex={-1} onChange={(e) => pick(e.target.files?.[0])} />
        <input ref={cam} type="file" accept="image/*" capture={banner ? "environment" : "user"} className="sr-only" tabIndex={-1} onChange={(e) => pick(e.target.files?.[0])} />
      </div>
    </EdSheet>
  );
}

/* ───────── blocks: order, visibility, add ───────── */

function BlockRow({ s, onToggle, onOpen }: { s: Section; onToggle: () => void; onOpen: () => void }) {
  const controls = useDragControls();
  const meta = metaOf(s.type);
  const Icon = meta.icon;
  return (
    <Reorder.Item
      value={s}
      dragListener={false}
      dragControls={controls}
      className="relative flex items-center gap-1 rounded-[16px] bg-ui-sunken py-1 pr-1 pl-0.5"
      whileDrag={{ scale: 1.03, boxShadow: "0 14px 34px -10px rgb(0 0 0 / 0.35)" }}
      transition={{ type: "spring", bounce: 0, duration: 0.3 }}
    >
      <button
        type="button"
        aria-label={`Drag to reorder ${s.title}`}
        onPointerDown={(e) => controls.start(e)}
        className="grid size-11 shrink-0 cursor-grab touch-none place-items-center text-ui-muted active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </button>
      <button type="button" onClick={onOpen} className={`flex min-w-0 flex-1 items-center gap-3 py-1.5 text-left ${s.visible ? "" : "opacity-45"}`}>
        <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-ui-panel">
          <Icon className="size-4" strokeWidth={1.9} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-medium">{s.title}</span>
          <span className="block text-xs text-ui-muted">
            {meta.single ? meta.label : `${s.items.length} ${s.items.length === 1 ? "item" : "items"}`}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={onToggle}
        aria-label={s.visible ? `Hide ${s.title}` : `Show ${s.title}`}
        className="ui-press grid size-11 shrink-0 place-items-center rounded-full text-ui-muted"
      >
        {s.visible ? <Eye className="size-[18px]" /> : <EyeOff className="size-[18px]" />}
      </button>
    </Reorder.Item>
  );
}

export function BlocksSheet({
  draft,
  setDraft,
  open,
  onClose,
  onOpen,
  onAdd,
}: {
  draft: Portfolio;
  setDraft: SetDraft;
  open: boolean;
  onClose: () => void;
  onOpen: (sec: string) => void;
  onAdd: () => void;
}) {
  return (
    <EdSheet
      open={open}
      onClose={onClose}
      title="Blocks"
      footer={
        <>
          <button type="button" className={btnGhost} onClick={onAdd}>
            <Plus className="size-4" /> Add block
          </button>
          <button type="button" className={btnInk} onClick={onClose}>
            Done
          </button>
        </>
      }
    >
      <Reorder.Group axis="y" values={draft.sections} onReorder={(sections) => setDraft((d) => ({ ...d, sections }))} className="flex flex-col gap-2 pt-1">
        {draft.sections.map((s) => (
          <BlockRow
            key={s.id}
            s={s}
            onOpen={() => onOpen(s.id)}
            onToggle={() => setDraft((d) => patchSection(d, s.id, (x) => ({ ...x, visible: !x.visible }) as Section))}
          />
        ))}
      </Reorder.Group>
    </EdSheet>
  );
}

const ADD_ORDER: SectionType[] = ["links", "featured", "socials", "insights", "brands", "testimonials", "moments", "audience", "timeline", "contact"];

export function AddSheet({ draft, open, onClose, onAdd, onBlocks }: { draft: Portfolio; open: boolean; onClose: () => void; onAdd: (t: SectionType) => void; onBlocks: () => void }) {
  return (
    <EdSheet
      open={open}
      onClose={onClose}
      title="Add a block"
      head={
        <button type="button" onClick={onBlocks} className="ui-press inline-flex h-9 items-center gap-1.5 rounded-full bg-ui-sunken px-3 text-[13px] font-semibold">
          <Layers className="size-3.5" /> Blocks
        </button>
      }
    >
      <div className="grid grid-cols-2 gap-2 pt-1">
        {ADD_ORDER.map((t) => {
          const meta = SECTION_META[t];
          const taken = !!meta.single && draft.sections.some((s) => s.type === t);
          const Icon = meta.icon;
          return (
            <button
              key={t}
              type="button"
              disabled={taken}
              onClick={() => onAdd(t)}
              className="ui-press flex min-h-[84px] flex-col justify-between gap-3 rounded-[18px] bg-ui-sunken p-3.5 text-left disabled:opacity-40"
            >
              <span className="grid size-9 place-items-center rounded-[11px] bg-ui-panel">
                <Icon className="size-[18px]" strokeWidth={1.9} />
              </span>
              <span className="text-[14px] leading-tight font-semibold">{meta.label}</span>
            </button>
          );
        })}
      </div>
    </EdSheet>
  );
}

/* ───────── theme ───────── */

export function ThemeSheet({ draft, setDraft, open, onClose }: { draft: Portfolio; setDraft: SetDraft; open: boolean; onClose: () => void }) {
  const glowSrc = draft.profile.banner.type === "image" && draft.profile.banner.url ? draft.profile.banner.url : draft.profile.avatar;
  return (
    <EdSheet
      open={open}
      onClose={onClose}
      title="Theme"
      live
      max="58dvh"
      head={
        <button
          type="button"
          aria-label="Shuffle colour, font and background"
          onClick={() => setDraft((d) => ({ ...d, theme: shuffleTheme(d.theme) }))}
          className="ui-press ui-tonal inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold"
        >
          <Shuffle className="size-3.5" /> Shuffle
        </button>
      }
    >
      <div className="pt-1 pb-2">
        <DesignPanel noShuffle theme={draft.theme} glowSrc={glowSrc} onChange={(theme) => setDraft((d) => ({ ...d, theme }))} />
      </div>
    </EdSheet>
  );
}
