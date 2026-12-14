"use client";
import { useId, useLayoutEffect, useRef, useState } from "react";
const cx = (...a) => a.filter(Boolean).join(" ");
const H = 54; // tab height
const S = 6; // side slant: the tab is this much narrower at the top on each side
const R = 16; // top corner radius
const F = 13; // flare: how far the open tab's foot curves out into the panel
/** x on the left side at height y (side runs from (0,H) up to (S,0)) */
const lx = (y) => S * (1 - y / H);
/** The tab outline: slanted sides, round top, optionally flared feet. `open` = no bottom edge (for the stroke). */
function tabPath(w, flare, open = false) {
    const p = [];
    if (flare) {
        // the filled shape runs 2px past the foot, under the panel's top edge, so no hairline shows at the join
        p.push(open ? `M ${-F} ${H}` : `M ${-F} ${H + 2} L ${-F} ${H}`, `C ${-F * 0.45} ${H} ${lx(H - F * 0.45)} ${H - F * 0.45} ${lx(H - F)} ${H - F}`);
    }
    else
        p.push(`M 0 ${H}`);
    p.push(`L ${lx(R)} ${R}`, `Q ${S} 0 ${S + R} 0`, `L ${w - S - R} 0`, `Q ${w - S} 0 ${w - lx(R)} ${R}`);
    if (flare) {
        p.push(`L ${w - lx(H - F)} ${H - F}`, `C ${w - lx(H - F * 0.45)} ${H - F * 0.45} ${w + F * 0.45} ${H} ${w + F} ${H}`);
    }
    else
        p.push(`L ${w} ${H}`);
    if (!open)
        p.push(flare ? `L ${w + F} ${H + 2} Z` : "Z");
    return p.join(" ");
}
/** Folder tabs after the Swiggy / Safari pattern: glass cards with slanted sides; the open one is filled with a
 *  glossy brand tint and flares at the foot into the tinted panel under it (`.ft-panel`), so tab + content read
 *  as one piece. Each tab carries a 3D icon that lifts and glows when it opens. */
export function FolderTabs({ value, onChange, tabs }) {
    const ref = useRef(null);
    const [w, setW] = useState(0);
    const uid = useId().replace(/:/g, "");
    useLayoutEffect(() => {
        const el = ref.current?.querySelector(".ft-tab");
        if (!el)
            return;
        const ro = new ResizeObserver(() => setW(el.offsetWidth));
        ro.observe(el);
        setW(el.offsetWidth);
        return () => ro.disconnect();
    }, []);
    return (<div ref={ref} role="tablist" className="ft">
      <svg width="0" height="0" className="vk-abs" aria-hidden>
        <defs>
          <linearGradient id={`ft-fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ft-stop-top"/>
            <stop offset="1" className="ft-stop-foot"/>
          </linearGradient>
          <linearGradient id={`ft-line-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ft-line-top"/>
            <stop offset=".75" className="ft-line-foot"/>
          </linearGradient>
          <linearGradient id={`ft-glass-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ft-glass-top"/>
            <stop offset="1" className="ft-glass-foot"/>
          </linearGradient>
        </defs>
      </svg>
      {tabs.map((t) => {
            const on = t.id === value;
            return (<button key={t.id} role="tab" aria-selected={on} onClick={() => onChange(t.id)} className={cx("ft-tab", on && "ft-on")} style={{ "--h": `${H}px` }}>
            {w > 0 && (<svg className="ft-shape" width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden>
                {/* glass card (closed) */}
                <g className="ft-idle">
                  <path d={tabPath(w, false)} fill={`url(#ft-glass-${uid})`}/>
                  <path d={tabPath(w, false, true)} fill="none" stroke={`url(#ft-line-${uid})`} strokeWidth="1"/>
                </g>
                {/* open: tinted fill flaring into the panel, glossy rim */}
                <g className="ft-live">
                  <path d={tabPath(w, true)} fill={`url(#ft-fill-${uid})`}/>
                  <path d={tabPath(w, true, true)} fill="none" stroke={`url(#ft-line-${uid})`} strokeWidth="1.2" className="ft-rim"/>
                </g>
              </svg>)}
            <span className="ft-glow" aria-hidden/>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={t.icon} alt="" width={30} height={30} className="ft-icon" draggable={false}/>
            <span className="ft-label">{t.label}</span>
          </button>);
        })}
    </div>);
}
