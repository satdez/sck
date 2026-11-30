"use client";

import { useId } from "react";

/**
 * Verified-brand seals in metallic gold. Three directions, same API, so the winner can
 * replace VerifiedBadge on the brand profile, chat header and lists.
 *  rosette   scalloped 12-point seal (the shape people already read as "verified")
 *  coin      a minted coin: reeded rim, raised ring, embossed tick
 *  crest     a shield, split light and shade like a struck metal badge
 * Gold is a fixed material, not a theme colour, so it reads the same in light and dark.
 */
export type SealKind = "rosette" | "coin" | "crest";

/** Shared gold: a vertical sweep with a bright band, plus a darker edge tone. */
function Gold({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stopColor="#fff4c2" />
        <stop offset="0.22" stopColor="#f3cf6a" />
        <stop offset="0.48" stopColor="#c98f22" />
        <stop offset="0.62" stopColor="#f6d77c" />
        <stop offset="1" stopColor="#9a6512" />
      </linearGradient>
      <linearGradient id={`${id}-e`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#6e430a" />
        <stop offset="1" stopColor="#b47b1c" />
      </linearGradient>
      <linearGradient id={`${id}-d`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8a560e" />
        <stop offset="1" stopColor="#c48a22" />
      </linearGradient>
      <radialGradient id={`${id}-s`} cx="0.32" cy="0.22" r="0.55">
        <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** 12 rounded scallops around (24,24). */
function rosettePath(r1: number, r2: number) {
  const n = 12;
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const r = i % 2 ? r2 : r1;
    pts.push(`${(24 + r * Math.cos(a)).toFixed(2)} ${(24 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}
const ROSETTE_OUT = rosettePath(23, 19.6);
const ROSETTE_IN = rosettePath(20.6, 17.4);
const TICK = "M16.2 24.4l5.3 5.3 10.6-10.8";

export function VerifiedSeal({ kind = "rosette", size = 20, title = "Verified brand" }: { kind?: SealKind; size?: number; title?: string }) {
  const id = useId().replace(/:/g, "");
  const tickW = size < 22 ? 5.2 : 4.2;

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={title} className="shrink-0" style={{ filter: "drop-shadow(0 1px 1.5px rgb(60 35 0 / 0.35))" }}>
      <title>{title}</title>
      <Gold id={id} />

      {kind === "rosette" && (
        <>
          <path d={ROSETTE_OUT} fill={`url(#${id}-e)`} strokeLinejoin="round" stroke={`url(#${id}-e)`} strokeWidth="2.4" />
          <path d={ROSETTE_IN} fill={`url(#${id}-g)`} strokeLinejoin="round" stroke={`url(#${id}-g)`} strokeWidth="2.4" />
          <path d={ROSETTE_IN} fill={`url(#${id}-s)`} />
          {/* recessed centre in deeper gold, so the white tick stands out; light lip along its bottom edge */}
          <circle cx="24" cy="24.6" r="13.2" fill="#ffeaa6" fillOpacity="0.7" />
          <circle cx="24" cy="24" r="13.2" fill={`url(#${id}-d)`} />
        </>
      )}

      {kind === "coin" && (
        <>
          <circle cx="24" cy="24" r="22.5" fill={`url(#${id}-e)`} />
          {/* reeded rim */}
          {Array.from({ length: 36 }, (_, i) => (
            <line key={i} x1="24" y1="2.4" x2="24" y2="5.6" stroke="#f7dc8a" strokeOpacity="0.55" strokeWidth="1.1" transform={`rotate(${i * 10} 24 24)`} />
          ))}
          <circle cx="24" cy="24" r="18" fill={`url(#${id}-g)`} />
          <circle cx="24" cy="24" r="15.2" fill="none" stroke="#8a560e" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="24" cy="24" r="18" fill={`url(#${id}-s)`} />
        </>
      )}

      {kind === "crest" && (
        <>
          <path d="M24 2.5 42 8.8v13.4c0 11.3-7.6 19.6-18 23.3C13.6 41.8 6 33.5 6 22.2V8.8Z" fill={`url(#${id}-e)`} />
          <path d="M24 6.2 38.6 11.3v10.9c0 9.3-6.1 16.3-14.6 19.6C15.5 38.5 9.4 31.5 9.4 22.2V11.3Z" fill={`url(#${id}-g)`} />
          {/* struck facet: the right half sits a shade darker */}
          <path d="M24 6.2 38.6 11.3v10.9c0 9.3-6.1 16.3-14.6 19.6Z" fill="#7a4b0c" fillOpacity="0.16" />
          <path d="M24 6.2 38.6 11.3v10.9c0 9.3-6.1 16.3-14.6 19.6C15.5 38.5 9.4 31.5 9.4 22.2V11.3Z" fill={`url(#${id}-s)`} />
        </>
      )}

      {/* embossed tick: a dark cut under a light ridge */}
      <path d={TICK} transform="translate(0 1)" fill="none" stroke="#3d2400" strokeOpacity="0.7" strokeWidth={tickW} strokeLinecap="round" strokeLinejoin="round" />
      <path d={TICK} fill="none" stroke="#fffaf0" strokeWidth={tickW} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
