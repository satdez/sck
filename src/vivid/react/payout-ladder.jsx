"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { MilestoneIcon } from "./milestone-icons";
const cx = (...a) => a.filter(Boolean).join(" ");
const num = (n) => Math.round(n).toLocaleString("en-IN");
const short = (n) => (n >= 1e5 ? `${+(n / 1e5).toFixed(1)}L` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}k` : `${n}`);
/** Milestones as one vertical ladder of payouts: goal on the left, your running total on the right.
 *  One continuous rail runs through the nodes and fills to where you actually are, partway between steps.
 *  App-agnostic (DESIGN.md 4.2):
 *    steps:   [{ views, label?, reward }] in order; views 0 = the approval step (gets the post icon)
 *    current: views so far (null before the post is live)   earned: ₹ already yours (optional)
 *    max:     the top payout (shown once every step is reached)   note: the line under "Earned so far" */
export function PayoutLadder({ steps, current = null, earned = 0, max, note = "paid within 7 days of the campaign ending" }) {
    const live = current !== null && current !== undefined;
    const reached = live ? steps.filter((m) => current >= m.views).length : 0;
    const next = steps[reached];
    const label = (m) => m.label ?? short(m.views);
    const goal = (m) => (m.views === 0 ? "Post approved" : `${label(m)} views`);
    const toGo = next && next.views > 0 && live ? next.views - current : 0;
    const prevViews = reached > 0 ? steps[reached - 1].views : 0;
    const frac = next && next.views > 0 && live
        ? Math.max(0, Math.min(1, (Math.log1p(current) - Math.log1p(prevViews)) / (Math.log1p(next.views) - Math.log1p(prevViews))))
        : 0;
    const list = useRef(null);
    const [rail, setRail] = useState(null);
    useLayoutEffect(() => {
        const el = list.current;
        if (!el) return;
        const measure = () => {
            const box = el.getBoundingClientRect();
            const ys = [...el.querySelectorAll(".pl-node")].map((n) => { const r = n.getBoundingClientRect(); return r.top - box.top + r.height / 2; });
            if (ys.length < 2) return;
            const top = ys[0], len = ys[ys.length - 1] - top;
            let end = top;
            if (reached >= ys.length) end = ys[ys.length - 1];
            else if (reached > 0) end = ys[reached - 1] + (ys[reached] - ys[reached - 1]) * frac;
            setRail({ top, len, fill: end - top });
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, [reached, frac]);
    return (<div className="pl-wrap">
      <div className="pl-ladder-next">
        <div className="pl-kicker">{next ? "Next payout" : "All milestones reached"}</div>
        <div className="pl-next-row">
          <span className="v-display pl-next-amt tnum">₹{num(next ? next.reward : (max ?? steps[steps.length - 1]?.reward ?? 0))}</span>
          {next && (<span className="pl-muted">
              {next.views === 0 ? "when your post is approved" : `at ${label(next)} views${toGo > 0 ? ` · ${short(toGo)} to go` : ""}`}
            </span>)}
        </div>
        {live && earned > 0 && (<div className="pl-earned">
            Earned so far <b className="tnum">₹{num(earned)}</b> · {note}
          </div>)}
      </div>
      <ol ref={list} className="pl-ladder">
        {rail && (<>
            <span aria-hidden className="pl-rail" style={{ top: rail.top, height: rail.len }}/>
            <span aria-hidden className="pl-fill" style={{ top: rail.top, height: rail.fill }}/>
            {reached > 0 && reached < steps.length && frac > 0 && (<span aria-hidden className="pl-head" style={{ top: rail.top + rail.fill }}/>)}
          </>)}
        {steps.map((m, i) => {
            const state = i < reached ? "done" : i === reached ? "next" : "later";
            return (<li key={`${m.views}-${i}`} className={cx("pl-row", `pl-${state}`)} style={{ animationDelay: `${i * 45}ms` }}>
              <span className="pl-node" aria-hidden>
                {state === "done" ? <Check size={16} strokeWidth={3}/> : <MilestoneIcon views={m.views} size={16}/>}
              </span>
              <span className="pl-txt">
                <span className="pl-goal">{goal(m)}</span>
                {state === "next" && m.views > 0 && toGo > 0 && (<span className="pl-togo tnum">{num(toGo)} views to go</span>)}
              </span>
              <span className="pl-amt tnum">₹{num(m.reward)}</span>
            </li>);
        })}
      </ol>
    </div>);
}
