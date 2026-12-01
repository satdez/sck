"use client";

import { useEffect, useRef, type ComponentProps } from "react";

/** A div that gets `data-in` the first time it is well inside the window, so its CSS entrance plays once (never on a loop). */
export function InView({ threshold = 0.35, ...props }: ComponentProps<"div"> & { threshold?: number }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        node.dataset.in = "";
        io.disconnect();
      },
      { threshold },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [threshold]);
  return <div ref={el} {...props} />;
}
