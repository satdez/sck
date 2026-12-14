"use client";
import { useEffect, useId, useRef } from "react";
const COIN_MS = 1300; // apps/solo/src/lib/coin-motion.ts
// The bolt circle from the Solo mark. Same artwork and motion as the bolt "o" in the logo (see .coin in globals.css).
export const COIN_D = "M60.0011 13C69.942 13.0004 77.9999 21.0599 78 31.0007C77.9996 40.9413 69.9418 48.9995 60.0011 49C50.0599 49 42.0004 40.9415 42 31.0007C42.0001 21.0595 50.0597 13 60.0011 13ZM66.2782 20.6373C66.6134 20.0646 65.9242 19.5089 65.4442 19.8921L52.4058 30.3053C51.9865 30.6185 52.1476 31.2051 52.5843 31.3221L58.339 32.864L53.7238 41.3556C53.3868 41.9288 54.0776 42.4849 54.5579 42.1002L67.6259 31.6638C67.983 31.3774 67.8683 30.7967 67.4178 30.6744L61.6699 29.122L66.2782 20.6373Z";
/** An inline "o" that is the Solo bolt coin: is tossed shortly after load, again every 4 to 5 seconds, and on hover or tap. Sized in em so it sits in the type. */
export function CoinO({ hoverOnly = false, repeat = true, tapOnly = false }) {
    const el = useRef(null);
    // unique gradient ids per coin: with fixed ids, a second logo (e.g. inside a display:none sidebar) owns the
    // gradients, and `url(#id)` then paints nothing in the visible one
    const uid = useId().replace(/:/g, "");
    const face = `coinOFace-${uid}`;
    const rim = `coinORim-${uid}`;
    const sheen = `coinOSheen-${uid}`;
    const goldFace = `coinOGoldFace-${uid}`;
    const goldRim = `coinOGoldRim-${uid}`;
    const replay = useRef(() => { });
    useEffect(() => {
        const node = el.current;
        if (!node)
            return;
        let timer = 0;
        let last = 0;
        // restart the toss: same keyframes, so drop the class, force a reflow, add it back
        const toss = () => {
            last = performance.now();
            node.classList.remove("hov", "cg");
            void node.offsetWidth;
            node.classList.add("hov", "cg"); // .hov = no start delay
        };
        // every 4 to 5 seconds, a little irregular so it never feels like a metronome. Quiet while the tab is hidden.
        const schedule = () => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                if (!document.hidden)
                    toss();
                schedule();
            }, 4000 + Math.random() * 1000);
        };
        // tap-only (Home header): no load toss, no timer; a tap on the whole logo tosses it
        if (tapOnly) {
            const target = node.closest("[data-coin-host]") ?? node;
            const onTap = () => {
                if (performance.now() - last < COIN_MS)
                    return;
                toss();
            };
            target.addEventListener("click", onTap);
            return () => target.removeEventListener("click", onTap);
        }
        // hover-only (app bar): no load toss, no timer; hovering anywhere on the logo link tosses it
        if (hoverOnly) {
            const target = node.closest("a") ?? node;
            const onEnter = () => {
                if (performance.now() - last < COIN_MS)
                    return;
                toss();
            };
            target.addEventListener("pointerenter", onEnter);
            return () => target.removeEventListener("pointerenter", onEnter);
        }
        replay.current = () => {
            if (performance.now() - last < COIN_MS)
                return; // let the current toss finish
            toss();
            if (repeat)
                schedule(); // and push the next automatic one out
        };
        // the first toss is the load animation (CSS, 700ms delay); the next one follows 4-5s after it ends
        last = performance.now() + 700;
        if (repeat)
            timer = window.setTimeout(schedule, 700 + COIN_MS);
        return () => window.clearTimeout(timer);
    }, [hoverOnly, repeat, tapOnly]);
    return (<span ref={el} aria-hidden className={hoverOnly || tapOnly ? "hl coin-o" : "hl play cg coin-o"} onPointerEnter={tapOnly ? undefined : () => replay.current()} onClick={tapOnly ? undefined : () => replay.current()}>
      {/* the original lime stops; only a palette (solo/skins.ts) overrides them via --coin-* */}
      <svg viewBox="42 13 36 36" className="vk-svg-fill" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={face} gradientUnits="userSpaceOnUse" x1="42" y1="13" x2="78" y2="49">
            <stop style={{ stopColor: "var(--coin-face-0, #C4FF85)" }}/>
            <stop offset="0.5" style={{ stopColor: "var(--coin-face-1, #96FF43)" }}/>
            <stop offset="1" style={{ stopColor: "var(--coin-face-2, #74D82A)" }}/>
          </linearGradient>
          <linearGradient id={rim} gradientUnits="userSpaceOnUse" x1="0" y1="13" x2="0" y2="49">
            <stop style={{ stopColor: "var(--coin-rim-0, #6FBE2A)" }}/>
            <stop offset="0.22" style={{ stopColor: "var(--coin-rim-1, #C2FB7A)" }}/>
            <stop offset="0.5" style={{ stopColor: "var(--coin-rim-2, #4F9A1C)" }}/>
            <stop offset="0.82" style={{ stopColor: "var(--coin-rim-3, #37710F)" }}/>
            <stop offset="1" style={{ stopColor: "var(--coin-rim-4, #5EA224)" }}/>
          </linearGradient>
          <radialGradient id={sheen} gradientUnits="userSpaceOnUse" cx="50.6" cy="21.6" r="18.7">
            <stop stopColor="#fff" stopOpacity="0.38"/>
            <stop offset="1" stopColor="#fff" stopOpacity="0"/>
          </radialGradient>
          {/* mid-air it turns to gold for a moment (.coin-gold in globals.css), then back */}
          <linearGradient id={goldFace} gradientUnits="userSpaceOnUse" x1="42" y1="13" x2="78" y2="49">
            <stop stopColor="#fff1b8"/>
            <stop offset="0.45" stopColor="#f2c94c"/>
            <stop offset="1" stopColor="#b9821b"/>
          </linearGradient>
          <linearGradient id={goldRim} gradientUnits="userSpaceOnUse" x1="0" y1="13" x2="0" y2="49">
            <stop stopColor="#a06a12"/>
            <stop offset="0.22" stopColor="#f7dc84"/>
            <stop offset="0.5" stopColor="#8a5a0e"/>
            <stop offset="0.82" stopColor="#5e3c06"/>
            <stop offset="1" stopColor="#9a6a14"/>
          </linearGradient>
        </defs>
        <g className="coin">
          {[-2, -1, 0, 1, 2].map((k) => (<path key={k} className="coin-rim" style={{ ["--k"]: k }} d={COIN_D} fill={`url(#${rim})`} fillRule="evenodd" clipRule="evenodd"/>))}
          <path className="coin-face" d={COIN_D} fill={`url(#${face})`} fillRule="evenodd" clipRule="evenodd"/>
          <path className="coin-face coin-sheen" d={COIN_D} fill={`url(#${sheen})`} fillRule="evenodd" clipRule="evenodd"/>
          {/* the gold twin: same slices, same transforms, cross-faded in only while the coin is in the air */}
          <g className="coin-gold">
            {[-2, -1, 0, 1, 2].map((k) => (<path key={k} className="coin-rim" style={{ ["--k"]: k }} d={COIN_D} fill={`url(#${goldRim})`} fillRule="evenodd" clipRule="evenodd"/>))}
            <path className="coin-face" d={COIN_D} fill={`url(#${goldFace})`} fillRule="evenodd" clipRule="evenodd"/>
            <path className="coin-face" d={COIN_D} fill={`url(#${sheen})`} fillRule="evenodd" clipRule="evenodd"/>
          </g>
        </g>
      </svg>
    </span>);
}
