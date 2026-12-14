"use client";
import { useId } from "react";
// the Solo bolt coin (same path as coin-o.tsx), centred at 60,31 in a 36-unit box
const D = "M60.0011 13C69.942 13.0004 77.9999 21.0599 78 31.0007C77.9996 40.9413 69.9418 48.9995 60.0011 49C50.0599 49 42.0004 40.9415 42 31.0007C42.0001 21.0595 50.0597 13 60.0011 13ZM66.2782 20.6373C66.6134 20.0646 65.9242 19.5089 65.4442 19.8921L52.4058 30.3053C51.9865 30.6185 52.1476 31.2051 52.5843 31.3221L58.339 32.864L53.7238 41.3556C53.3868 41.9288 54.0776 42.4849 54.5579 42.1002L67.6259 31.6638C67.983 31.3774 67.8683 30.7967 67.4178 30.6744L61.6699 29.122L66.2782 20.6373Z";
const SLICES = 9; // rim slices between the two faces: the coin's thickness when it turns edge-on
const BOLT = D.slice(D.indexOf("M66.2782"));
/** The Solo coin in gold, built as a real 3D coin: a front face, a back face and a stack of rim slices between
    them. It flips in place now and then (no jump), in step with the amount's glint, and a light band slides across
    the face as it turns. Sized in em. */
export function GoldCoin({ still = false }) {
    const u = useId().replace(/:/g, "");
    // a face: a solid gold disc with the bolt struck INTO it (recessed: darker, lit from the far side, with a bright
    // lip on its lower-right edges), not cut through. The glint crosses the whole face.
    const face = (back) => (<svg viewBox="42 13 36 36" className={`gold-layer ${back ? "gold-back" : "gold-front"}`}>
      <circle cx="60" cy="31" r="18" fill={`url(#gf-${u})`}/>
      <circle cx="60" cy="31" r="15.6" fill="none" stroke="#fff8dc" strokeOpacity=".35" strokeWidth=".5"/>
      <path d={BOLT} fill="#fff1c0" opacity=".85" transform="translate(.55 .65)"/>
      <path d={BOLT} fill={`url(#gb-${u})`}/>
      <circle cx="60" cy="31" r="18" fill={`url(#gs-${u})`}/>
      <g clipPath={`url(#gc-${u})`}>
        <rect className="gold-glint" x="14" y="-20" width="92" height="100" fill={`url(#gl-${u})`}/>
      </g>
    </svg>);
    return (<span className={`gold-coin ${still ? "gold-still" : ""}`} aria-hidden>
      {/* shared gradients */}
      <svg width="0" height="0" className="vk-abs">
        <defs>
          <linearGradient id={`gf-${u}`} gradientUnits="userSpaceOnUse" x1="42" y1="13" x2="78" y2="49">
            <stop stopColor="#fff3c4"/>
            <stop offset=".45" stopColor="#f4cd55"/>
            <stop offset="1" stopColor="#c8901f"/>
          </linearGradient>
          <radialGradient id={`gs-${u}`} gradientUnits="userSpaceOnUse" cx="50.6" cy="21.6" r="18.7">
            <stop stopColor="#fff" stopOpacity=".45"/>
            <stop offset="1" stopColor="#fff" stopOpacity="0"/>
          </radialGradient>
          <linearGradient id={`gr-${u}`} gradientUnits="userSpaceOnUse" x1="0" y1="13" x2="0" y2="49">
            <stop stopColor="#a06a12"/>
            <stop offset=".22" stopColor="#f7dc84"/>
            <stop offset=".5" stopColor="#8a5a0e"/>
            <stop offset=".82" stopColor="#5e3c06"/>
            <stop offset="1" stopColor="#9a6a14"/>
          </linearGradient>
          <linearGradient id={`gl-${u}`} gradientUnits="userSpaceOnUse" x1="42" y1="31" x2="78" y2="31" gradientTransform="rotate(28 60 31)">
            <stop offset=".34" stopColor="#fff" stopOpacity="0"/>
            <stop offset=".47" stopColor="#fff" stopOpacity=".6"/>
            <stop offset=".5" stopColor="#fff" stopOpacity=".95"/>
            <stop offset=".53" stopColor="#fff" stopOpacity=".6"/>
            <stop offset=".66" stopColor="#fff" stopOpacity="0"/>
          </linearGradient>
          {/* the recess: dark where the light can't reach (top left), warming toward the lit lower right */}
          <linearGradient id={`gb-${u}`} gradientUnits="userSpaceOnUse" x1="52" y1="19" x2="68" y2="43">
            <stop stopColor="#7a4e0a"/>
            <stop offset=".55" stopColor="#a8761a"/>
            <stop offset="1" stopColor="#d9a734"/>
          </linearGradient>
          <clipPath id={`gc-${u}`}>
            <circle cx="60" cy="31" r="18"/>
          </clipPath>
        </defs>
      </svg>
      <span className="gold-coin-spin">
        {/* the edge: slices of the disc stacked through the coin's thickness */}
        {Array.from({ length: SLICES }, (_, k) => (<svg key={k} viewBox="42 13 36 36" className="gold-layer" style={{ transform: `translateZ(calc(var(--t) * ${(0.5 - (k + 1) / (SLICES + 1)).toFixed(3)}))` }}>
            <circle cx="60" cy="31" r="17.3" fill="none" stroke={`url(#gr-${u})`} strokeWidth="1.4"/>
          </svg>))}
        {face(false)}
        {face(true)}
      </span>
    </span>);
}
