"use client";
import { useId } from "react";

/** Home stage asset: the Solo coin held at a tilt in 3D space, drifting slowly so the light slides across its face,
    with glossy hairline ripples spreading out behind it like rings on water. Reduced motion holds everything still. */
const RINGS = 5;
const RIM = 7; // rim slices stacked behind the face: the coin's thickness
// the bolt coin from the Solo mark (same path as coin-o.tsx), centred at 60,31 in a 36-unit box
const D = "M60.0011 13C69.942 13.0004 77.9999 21.0599 78 31.0007C77.9996 40.9413 69.9418 48.9995 60.0011 49C50.0599 49 42.0004 40.9415 42 31.0007C42.0001 21.0595 50.0597 13 60.0011 13ZM66.2782 20.6373C66.6134 20.0646 65.9242 19.5089 65.4442 19.8921L52.4058 30.3053C51.9865 30.6185 52.1476 31.2051 52.5843 31.3221L58.339 32.864L53.7238 41.3556C53.3868 41.9288 54.0776 42.4849 54.5579 42.1002L67.6259 31.6638C67.983 31.3774 67.8683 30.7967 67.4178 30.6744L61.6699 29.122L66.2782 20.6373Z";
export function StageCoin() {
    const u = useId().replace(/:/g, "");
    return (<div className="stage-coin vk-fill-box" aria-hidden>
      <svg className="stage-ripples" viewBox="-260 -260 520 520" width="520" height="520">
        <defs>
          {/* lit from the top left, like the sheet edge: bright arc, dim far side */}
          <linearGradient id={`rg-${u}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".42"/>
            <stop offset=".45" stopColor="#fff" stopOpacity=".1"/>
            <stop offset=".8" stopColor="#fff" stopOpacity=".03"/>
            <stop offset="1" stopColor="#fff" stopOpacity=".16"/>
          </linearGradient>
          <filter id={`rb-${u}`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.5"/>
          </filter>
        </defs>
        {Array.from({ length: RINGS }, (_, i) => (<g key={i} className="stage-ripple" style={{ animationDelay: `${(-i * 14) / RINGS}s`, ["--r"]: i }}>
            <circle r="250" fill="none" stroke={`url(#rg-${u})`} strokeWidth="4" opacity=".18" filter={`url(#rb-${u})`}/>
            <circle r="250" fill="none" stroke={`url(#rg-${u})`} strokeWidth="1" vectorEffect="non-scaling-stroke"/>
          </g>))}
      </svg>

      {/* the coin: exactly on the ripples' centre */}
      <div className="stage-coin-3d">
        <div className="stage-coin-body">
          {Array.from({ length: RIM }, (_, k) => (<svg key={k} className="stage-coin-layer" style={{ transform: `translateZ(${-(k + 1)}px)` }} viewBox="42 13 36 36">
              <path d={D} fill={k === RIM - 1 ? "#2c5a0c" : "#4f9a1c"} fillRule="evenodd"/>
            </svg>))}
          <svg className="stage-coin-layer" viewBox="42 13 36 36">
            <defs>
              <linearGradient id={`cf-${u}`} gradientUnits="userSpaceOnUse" x1="42" y1="13" x2="78" y2="49">
                <stop stopColor="#c4ff85"/>
                <stop offset=".5" stopColor="#96ff43"/>
                <stop offset="1" stopColor="#74d82a"/>
              </linearGradient>
              {/* the light: a soft diagonal band that slides across the face as the coin turns */}
              <linearGradient id={`cs-${u}`} gradientUnits="userSpaceOnUse" x1="42" y1="31" x2="78" y2="31" gradientTransform="rotate(28 60 31)">
                <stop offset="0" stopColor="#fff" stopOpacity="0"/>
                <stop offset=".34" stopColor="#fff" stopOpacity="0"/>
                <stop offset=".47" stopColor="#fff" stopOpacity=".55"/>
                <stop offset=".5" stopColor="#fff" stopOpacity=".9"/>
                <stop offset=".53" stopColor="#fff" stopOpacity=".55"/>
                <stop offset=".66" stopColor="#fff" stopOpacity="0"/>
                <stop offset="1" stopColor="#fff" stopOpacity="0"/>
              </linearGradient>
              <clipPath id={`cc-${u}`}>
                <path d={D} fillRule="evenodd" clipRule="evenodd"/>
              </clipPath>
            </defs>
            <path d={D} fill={`url(#cf-${u})`} fillRule="evenodd"/>
            <g clipPath={`url(#cc-${u})`}>
              <rect className="stage-coin-sheen" x="14" y="-20" width="92" height="100" fill={`url(#cs-${u})`}/>
            </g>
          </svg>
        </div>
      </div>
    </div>);
}
