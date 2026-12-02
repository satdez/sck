"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, type ElementType } from "react";

/**
 * On-page editing. The public page renders without a provider, so every `E` is plain text there.
 * The phone editor provides one: text becomes editable in place and writes straight into the draft.
 *
 * Paths: "profile.name" · "s:<sectionId>.title" · "s:<sectionId>.<itemIndex>.<key>"
 */
export interface EditApi {
  text: (path: string, value: string) => void;
}

export const EditContext = createContext<EditApi | null>(null);
export const useEditing = () => useContext(EditContext) !== null;

/** Path helpers, so renderers never spell the format by hand. */
export const ep = {
  title: (sec: string) => `s:${sec}.title`,
  item: (sec: string, i: number, key: string) => `s:${sec}.${i}.${key}`,
};

type Props = {
  path: string;
  value: string;
  as?: ElementType;
  className?: string;
  /** shown (faded) while the text is empty, so an empty field is still something to tap */
  ph?: string;
  /** Enter adds a line break instead of finishing */
  multiline?: boolean;
  max?: number;
};

export function E({ path, value, as: Tag = "span", className, ph, multiline, max }: Props) {
  const api = useContext(EditContext);
  if (!api) return <Tag className={className}>{value}</Tag>;
  // Text inside a card ("s:<id>.<i>.<key>") is not typed into on the page: the card is one module, and a tap
  // anywhere on it opens that card's own sheet. Empty fields still show their placeholder, faded.
  if (/^s:[^.]+\.\d+\./.test(path)) {
    return <Tag className={className}>{value || <span className="opacity-40">{ph}</span>}</Tag>;
  }
  return <Live api={api} path={path} value={value} Tag={Tag} className={className} ph={ph} multiline={multiline} max={max} />;
}

function Live({ api, path, value, Tag, className, ph, multiline, max }: Props & { api: EditApi; Tag: ElementType }) {
  const ref = useRef<HTMLElement>(null);
  // Typing stays in the DOM and reaches the draft after a short pause (or on blur): re-rendering the whole
  // page on every keystroke is what made typing feel heavy on phones.
  const pending = useRef<string | null>(null);
  const timer = useRef(0);
  const flush = () => {
    clearTimeout(timer.current);
    if (pending.current !== null) {
      api.text(path, pending.current);
      pending.current = null;
    }
  };
  const flushRef = useRef(flush);
  useLayoutEffect(() => {
    flushRef.current = flush;
  });
  useEffect(() => () => flushRef.current(), []); // never drop the last few letters on unmount

  // The DOM owns the text while it has focus (React re-rendering a contentEditable fights the caret).
  // Otherwise mirror the draft, e.g. after an undo or an edit from a sheet.
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && el.textContent !== value) el.textContent = value;
  }, [value]);

  return (
    <Tag
      ref={ref}
      className={className}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      data-edit={path}
      data-ph={ph}
      data-multiline={multiline ? "" : undefined}
      enterKeyHint={multiline ? "enter" : "done"}
      onInput={(e: React.FormEvent<HTMLElement>) => {
        const el = e.currentTarget;
        let t = el.innerText.replace(/ /g, " ");
        if (!multiline) t = t.replace(/\n/g, " ");
        if (max && t.length > max) {
          t = t.slice(0, max);
          el.textContent = t;
          placeCaretAtEnd(el);
        }
        // an emptied field leaves a stray <br> behind; clear it so the placeholder shows
        if (!t.trim() && el.innerHTML !== "") el.textContent = "";
        pending.current = t;
        clearTimeout(timer.current);
        timer.current = window.setTimeout(flush, 220);
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === "Enter" && !multiline) {
          e.preventDefault();
          e.currentTarget.blur();
        }
        if (e.key === "Escape") e.currentTarget.blur();
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const raw = pending.current ?? value;
        pending.current = null;
        clearTimeout(timer.current);
        const t = raw.trim();
        if (t !== value) api.text(path, t);
        e.currentTarget.textContent = t;
      }}
    />
  );
}

export function placeCaretAtEnd(el: HTMLElement) {
  const r = document.createRange();
  r.selectNodeContents(el);
  r.collapse(false);
  const s = window.getSelection();
  s?.removeAllRanges();
  s?.addRange(r);
}
