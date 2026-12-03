"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Drawer } from "vaul";
import { SPRING } from "@/lib/spring";
import { SPRINGY, useSkin } from "./skins";

/** Bottom sheet on phones, centred-bottom panel on desktop. One pattern for every Solo form. */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  // Spring: an inset sheet (8pt off the screen edges, all corners round) that resizes on a spring as its content
  // changes, so a step that adds a field grows the sheet instead of jumping
  const spring = SPRINGY.has(useSkin().id);
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} repositionInputs={false}>
      <Drawer.Portal>
        <Drawer.Overlay className={`fixed inset-0 z-50 ${spring ? "spring-scrim" : "bg-black/45"}`} />
        <Drawer.Content
          className={`app fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] flex-col bg-ui-panel text-ui-ink outline-none ${wide ? "max-w-xl" : "max-w-md"} ${
            spring ? "spring-sheet" : "rounded-t-[28px]"
          }`}
        >
          <div className={`mx-auto mt-3 h-1.5 w-10 shrink-0 rounded-full ${spring ? "bg-ui-muted/40" : "bg-ui-line"}`} />
          <div className="px-6 pt-4 pb-3">
            <Drawer.Title className="font-heading text-xl font-semibold tracking-tight">{title}</Drawer.Title>
            {description ? <Drawer.Description className="mt-1 text-sm text-pretty text-ui-muted">{description}</Drawer.Description> : <Drawer.Description className="sr-only">{title}</Drawer.Description>}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-1 pb-4" data-vaul-no-drag>
            {spring ? <FitHeight>{children}</FitHeight> : children}
          </div>
          {footer && <div className={`px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] ${spring ? "" : "border-t border-ui-line"}`}>{footer}</div>}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

/** Animates its own height to its content's, on a spring. The first measure is instant (the sheet's own entrance moves it). */
export function FitHeight({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const [{ h, anim }, setFit] = useState<{ h: number | "auto"; anim: boolean }>({ h: "auto", anim: false });
  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const v = e.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight;
      setFit((s) => ({ h: v, anim: s.h !== "auto" }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <motion.div initial={false} animate={{ height: h }} transition={anim ? SPRING.smooth : { duration: 0 }} className="overflow-clip [overflow-clip-margin:6px]">
      <div ref={inner}>{children}</div>
    </motion.div>
  );
}

/** Same field as the editor (inputCls in editor/ui.tsx), so density preferences apply too. */
export const fieldCls =
  "ed-input w-full rounded-lg border border-ui-line bg-ui-panel px-3 py-2.5 text-[16px] text-ui-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-ui-muted/70 focus:border-ui-ink/40 focus:ring-4 focus:ring-ui-ink/5 lg:py-2 lg:text-sm";

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-ui-muted">{label}</span>
      {children}
      {hint && <span className="text-[11.5px] text-ui-muted">{hint}</span>}
    </label>
  );
}
