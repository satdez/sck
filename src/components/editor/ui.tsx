"use client";

import { Loader2, Upload } from "lucide-react";
import { motion } from "motion/react";
import { useId, useRef, useState, type ReactNode } from "react";

/**
 * Drafts live in localStorage (~5MB, shared by draft + published copy), so uploads are
 * shrunk to a JPEG data URL. `square` crops to a centred square (avatars, logos).
 */
export function shrinkImage(file: File, max: number, square = false): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      const ctx = c.getContext("2d")!;
      if (square) {
        c.width = c.height = max;
        const r = Math.max(max / img.width, max / img.height);
        ctx.drawImage(img, (max - img.width * r) / 2, (max - img.height * r) / 2, img.width * r, img.height * r);
      } else {
        const r = Math.min(1, max / Math.max(img.width, img.height));
        c.width = Math.round(img.width * r);
        c.height = Math.round(img.height * r);
        ctx.drawImage(img, 0, 0, c.width, c.height);
      }
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => reject(new Error("Couldn't read that image"));
    img.src = URL.createObjectURL(file);
  });
}

export const MAX_VIDEO = 1.5 * 1024 * 1024;

export function readDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Couldn't read that file"));
    r.readAsDataURL(file);
  });
}

/** Text field for a media URL with an Upload button beside it. */
export function MediaInput({
  id,
  label,
  value,
  onChange,
  accept = "image/*",
  max = 1280,
  square = false,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (url: string, kind: "image" | "video") => void;
  accept?: string;
  max?: number;
  square?: boolean;
  hint?: string;
}) {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isData = value.startsWith("data:");

  async function pick(f: File | undefined) {
    if (!f) return;
    setError("");
    setBusy(true);
    try {
      if (f.type.startsWith("video/")) {
        if (f.size > MAX_VIDEO) throw new Error("Video is over 1.5 MB. Paste a link to it instead.");
        onChange(await readDataUrl(f), "video");
      } else if (f.type.startsWith("image/")) {
        onChange(await shrinkImage(f, max, square), "image");
      } else {
        throw new Error("That file type isn't supported");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  }

  return (
    <FieldRow label={label} hint={error || hint} htmlFor={id}>
      <div className="flex gap-2">
        <input
          id={id}
          className={inputCls}
          value={isData ? "" : value}
          placeholder={isData ? "Uploaded file" : "Paste a link or upload"}
          onChange={(e) => onChange(e.target.value, /\.(mp4|webm|mov)(\?|$)/i.test(e.target.value) ? "video" : "image")}
        />
        <button
          type="button"
          onClick={() => file.current?.click()}
          disabled={busy}
          className="ui-press inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ui-line bg-ui-panel px-3 text-sm font-medium text-ui-ink hover:bg-ui-sunken disabled:opacity-60"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          Upload
        </button>
        <input ref={file} type="file" accept={accept} className="sr-only" tabIndex={-1} onChange={(e) => pick(e.target.files?.[0])} />
      </div>
    </FieldRow>
  );
}

/* Small set of editor primitives on the --ui-* tokens. */

export const inputCls =
  "ed-input w-full rounded-lg border border-ui-line bg-ui-panel px-3 py-2.5 text-[16px] text-ui-ink lg:py-2 lg:text-sm placeholder:text-ui-muted/70 outline-none transition-[border-color,box-shadow] duration-150 focus:border-ui-ink/40 focus:ring-4 focus:ring-ui-ink/5";

export function FieldRow({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium text-ui-muted">
        {label}
      </label>
      {children}
      {hint && <p className="text-[11px] text-ui-muted">{hint}</p>}
    </div>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const { label, hint, id, ...rest } = props;
  const auto = useId();
  return (
    <FieldRow label={label} hint={hint} htmlFor={id ?? auto}>
      <input id={id ?? auto} className={inputCls} {...rest} />
    </FieldRow>
  );
}

/** Segmented control with a sliding pill (shared layout animation). */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  id,
  size = "md",
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode; title?: string }[];
  id: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="radiogroup" className="ui-seg relative flex rounded-xl bg-ui-sunken p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-lg font-medium transition-colors duration-150 ${
              size === "sm" ? "h-7 px-2.5 text-xs" : "h-10 px-3 text-sm lg:h-8"
            } ${active ? "text-ui-ink" : "text-ui-muted hover:text-ui-ink"}`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="ui-seg-thumb absolute inset-0 rounded-lg bg-ui-panel shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--ui-line)]"
                transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 py-1 text-sm"
    >
      <span>{label}</span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${checked ? "bg-ui-ink" : "bg-ui-line"}`}
      >
        <span
          className="absolute top-0.5 left-0.5 size-4 rounded-full bg-ui-panel shadow transition-transform duration-200"
          style={{ transform: checked ? "translateX(16px)" : "none", transitionTimingFunction: "var(--ease-out)" }}
        />
      </span>
    </button>
  );
}

export function PanelCard({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}
