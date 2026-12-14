"use client";
import { useLayoutEffect, useRef, useState } from "react";
const GAP = 20; // the edge's lower run sits this far above the content below: the same as the screen-side margin (px-5)
const STEP_MAX = 36; // deepest the step can be; sizes how far the sheet overlaps the stage
const RL = 22; // corner radius at the left screen edge (the tab's outer corner)
const CARD_R = 22; // Vivid card radius (cards use it with corner-shape: superellipse(1.4), see vivid/shape.css)
// the right corner wraps the first card: concentric, so its radius is the card's plus the gap between them
const RR = CARD_R + GAP;
const SE_K = 1.4; // the same superellipse as the cards (CSS superellipse(k): |x|^n + |y|^n = 1, n = 2^k)
/** a superellipse quarter as line segments, from (x0,y0) to (x1,y1) around the corner point (cx,cy) */
function corner(cx, cy, x0, y0, x1, y1, steps = 24) {
    const n = 2 ** SE_K;
    let d = "";
    for (let i = 1; i <= steps; i++) {
        const a = (i / steps) * (Math.PI / 2);
        // u runs 0→1 along the first edge's direction, v along the second's; both hug (cx,cy) by the superellipse
        const u = 1 - Math.cos(a) ** (2 / n);
        const v = 1 - Math.sin(a) ** (2 / n);
        // start at (x0,y0) = corner moved along edge A; end at (x1,y1) = corner moved along edge B
        const x = cx + (x0 - cx) * v + (x1 - cx) * u;
        const y = cy + (y0 - cy) * v + (y1 - cy) * u;
        d += ` L${x.toFixed(2)},${y.toFixed(2)}`;
    }
    return d;
}
/**
 * The top edge of the content sheet, with a folder tab rising over the section title (Vivid .v-sheet-edge).
 * It overlaps the stage above by `overlap` px so the edge cuts into the aura's fading tail; the fill is the page
 * colour, the stroke a 1px glossy hairline. The path is measured from the title, so any title fits.
 */
// overlap: how far the sheet pulls up over the stage. The stage needs at least STEP + R of its own colour below the tab's
// top, or the page shows through right of the tab.
export const SHEET_TAB_OVERLAP = STEP_MAX + RR + 2;
/** aside: sits on the stage right of the tab, above the edge's lower run (e.g. the stage's micro menu) */
export function SheetTab({ children, aside, overlap = SHEET_TAB_OVERLAP }) {
    const box = useRef(null);
    const title = useRef(null);
    const [size, setSize] = useState(null);
    useLayoutEffect(() => {
        const measure = () => {
            if (!box.current || !title.current)
                return;
            const step = Math.min(STEP_MAX, Math.max(8, box.current.offsetHeight - GAP - 1));
            setSize({ w: box.current.offsetWidth, t: title.current.offsetLeft + title.current.offsetWidth + 14, step });
        };
        measure();
        const ro = new ResizeObserver(measure);
        if (box.current)
            ro.observe(box.current);
        if (title.current)
            ro.observe(title.current);
        return () => ro.disconnect();
    }, []);
    const h = (size?.step ?? STEP_MAX) + RR + 2;
    let edge = "";
    if (size) {
        const { w, t, step: STEP } = size;
        // up from the left edge into the tab, across the title, an S-curve down, across, and down at the right edge
        const top = 1, low = STEP + 1, l = 0.5, r = w - 0.5;
        edge =
            `M${l},${top + RL}` + corner(l, top, l, top + RL, l + RL, top) +
                ` L${t},${top} C${t + 30},${top} ${t + 18},${low} ${t + 52},${low} L${r - RR},${low}` +
                corner(r, low, r - RR, low, r, low + RR);
    }
    return (<div ref={box} className="v-sheet-edge vk-rel" style={{ marginTop: -overlap }}>
      {size && (<svg className="vk-edge-svg" width={size.w} height={h + 40} aria-hidden>
          <defs>
            <linearGradient id="v-edge-gloss" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="var(--v-edge)" stopOpacity="0.05"/>
              <stop offset="0.12" stopColor="var(--v-edge)" stopOpacity="0.55"/>
              <stop offset="0.45" stopColor="var(--v-edge)" stopOpacity="0.18"/>
              <stop offset="0.8" stopColor="var(--v-edge)" stopOpacity="0.32"/>
              <stop offset="1" stopColor="var(--v-edge)" stopOpacity="0.05"/>
            </linearGradient>
          </defs>
          {/* the sheet: page colour under the edge, so it cuts the aura's tail */}
          <path d={`${edge} L${size.w},${h + 40} L0,${h + 40} Z`} fill="var(--v-sheet)"/>
          {/* gloss: a soft wide pass under a crisp 1px line */}
          <path d={edge} fill="none" stroke="url(#v-edge-gloss)" strokeWidth="3" opacity=".35" style={{ filter: "blur(1.5px)" }}/>
          <path d={edge} fill="none" stroke="url(#v-edge-gloss)" strokeWidth="1"/>
        </svg>)}
      {aside && size && (<div className="vk-edge-aside" style={{ top: 0, height: size.step + 1, left: size.t + 52 }}>
          <div className="vk-ml-auto">{aside}</div>
        </div>)}
      <div className="vk-edge-title">
        <div ref={title} className="vk-inline-block">
          {children}
        </div>
      </div>
    </div>);
}
