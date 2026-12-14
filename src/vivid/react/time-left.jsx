"use client";
import { useLayoutEffect, useRef, useState } from "react";
/** Time left as a pie (like Linear's cycle icon): a ring, and a filled wedge for the share of the run still left.
    The wedge starts at 12 o'clock and shrinks clockwise as days pass. Draws in currentColor. */
export function TimeLeftPie({ left, total, size = 16 }) {
    const f = Math.max(0, Math.min(1, left / total));
    const r = 4.6; // wedge radius inside a 7-radius ring, on a 16 grid
    const a = f * 2 * Math.PI;
    const x = 8 + r * Math.sin(a);
    const y = 8 - r * Math.cos(a);
    const wedge = f >= 0.999 ? null : `M8 8 L8 ${8 - r} A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)} Z`;
    return (<svg width={size} height={size} viewBox="0 0 16 16" aria-hidden className="vk-noshrink">
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.6"/>
      {wedge ? <path d={wedge} fill="currentColor"/> : <circle cx="8" cy="8" r={r} fill="currentColor"/>}
    </svg>);
}
/** The days-left pill: its own outline is the timeline. A track runs round the pill's edge, and a stroke over it
    covers the share of the run still left, starting at the top centre and running clockwise (it shortens as days pass). */
export function TimeLeftPill({ left, total, className }) {
    const ref = useRef(null);
    const [box, setBox] = useState(null);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const measure = () => setBox({ w: el.offsetWidth, h: el.offsetHeight });
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    const f = Math.max(0, Math.min(1, left / total));
    let d = "";
    if (box) {
        const i = 1.75; // inset so the stroke sits inside the pill's edge
        const w = box.w - 2 * i, h = box.h - 2 * i, r = h / 2, x0 = i, y0 = i;
        const cx = x0 + w / 2;
        // top centre → right → round the right end → bottom → round the left end → back to top centre
        d = `M${cx},${y0} H${x0 + w - r} A${r},${r} 0 0 1 ${x0 + w - r},${y0 + h} H${x0 + r} A${r},${r} 0 0 1 ${x0 + r},${y0} H${cx}`;
    }
    return (<span ref={ref} className={`vk-rel ${className ?? ""}`}>
      {box && (<svg className="vk-overlay" width={box.w} height={box.h} aria-hidden>
          <path d={d} fill="none" className="tl-track" strokeWidth="2.5"/>
          <path d={d} fill="none" className="tl-left" strokeWidth="2.5" strokeLinecap="round" pathLength={1} strokeDasharray={`${f} 1`}/>
        </svg>)}
      <TimeLeftPie left={left} total={total}/>
      <span className="vk-rel">
        {left} {left === 1 ? "day" : "days"} left
      </span>
    </span>);
}
