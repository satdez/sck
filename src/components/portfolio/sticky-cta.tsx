"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** the page's own Reach out buttons: profile and booking card, plus the contact tile's mail link */
const INLINE_ASKS = '[data-ed-field="reach"], #work-with-me .p-btn';

/**
 * The floating ask on phones. It steps aside while one of the page's own Reach out buttons
 * is on screen, so the two never stack on top of each other.
 */
export function StickyCta({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  // re-run after every render: the editor adds and removes sections under us
  useEffect(() => {
    const bar = ref.current;
    const page = bar?.parentElement;
    if (!bar || !page) return;
    const asks = [...page.querySelectorAll(INLINE_ASKS)].filter((el) => !bar.contains(el));
    if (!asks.length) {
      const frame = requestAnimationFrame(() => setShow(true));
      return () => cancelAnimationFrame(frame);
    }
    const onScreen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) onScreen.add(e.target);
        else onScreen.delete(e.target);
      }
      setShow(onScreen.size === 0);
    });
    asks.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });

  return (
    <div
      ref={ref}
      inert={!show}
      className={`p-cta sticky z-20 flex gap-2 px-4 pt-2 transition-[opacity,transform] duration-200 ease-out @3xl:hidden ${show ? "" : "pointer-events-none translate-y-2 opacity-0"}`}
    >
      {children}
    </div>
  );
}
