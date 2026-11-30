"use client";

import { useEffect, useRef, useState } from "react";
import { CoinFavicon, FLIP_MS, coinFrame } from "@/components/coin-favicon";

/** Block body colours: a = the face with the letters, b = the underside. The end cap stays lime. */
const TONES = [
  { name: "Original", a: "#000000", b: "#0b0b0b" },
  { name: "Graphite", a: "#1b1b1e", b: "#2c2c30" },
  { name: "Graphite, shaded", a: "#27272b", b: "#151517" },
  { name: "Ink blue", a: "#14171f", b: "#252a38" },
  { name: "Warm ash", a: "#1e1c1a", b: "#2f2c28" },
  { name: "Forest", a: "#101a10", b: "#1e2e19" },
  { name: "Slate", a: "#212327", b: "#33363c" },
];

export type LogoVariation = {
  slug: string;
  name: string;
  note: string;
  svg: string;
  /** The same logo with Creator Kit in Instrument Serif, when there is one. */
  svgSerif?: string;
  animatable?: boolean;
  /** Stage colour the logo is drawn for. */
  bg?: "dark" | "light" | "lime";
  group?: string;
};

// Per-element motion. Every animated piece carries --i (its order), so the
// stagger runs letter by letter. Transforms sit on paths, not on wrapper groups,
// so the arc and bolt transforms stay intact.
const CSS = `
.logo-page { min-height: 100dvh; background: #0e0e0e; color: #f2f2f2; padding: 24px 16px 48px; font-family: var(--f-inter), system-ui, sans-serif; }
.logo-head { max-width: 1100px; margin: 0 auto 24px; }
.logo-head h1 { font-size: 22px; font-weight: 600; margin: 0 0 6px; }
.logo-head p { margin: 0; color: #9a9a9a; font-size: 14px; line-height: 1.5; max-width: 62ch; }
.logo-grid { max-width: 1100px; margin: 0 auto; display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 500px), 1fr)); }
.logo-card { background: #161616; border: 1px solid #262626; border-radius: 16px; padding: 14px 14px 16px; display: flex; flex-direction: column; gap: 12px; }
.logo-meta { display: flex; align-items: baseline; gap: 10px; }
.logo-num { font-size: 12px; color: #7a7a7a; font-variant-numeric: tabular-nums; }
.logo-name { font-size: 15px; font-weight: 600; flex: 1; }
.logo-note { margin: 0; font-size: 13px; color: #9a9a9a; line-height: 1.45; }
.logo-stage { background: #0b0b0b; border-radius: 12px; min-height: 168px; display: grid; place-items: center; padding: 28px 20px; overflow: hidden; }
.logo-stage[data-bg="light"] { background: #ffffff; }
.logo-stage[data-bg="lime"] { background: #96FF43; }
.logo-section { max-width: 1100px; margin: 36px auto 14px; font-size: 13px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: #9a9a9a; }
.logo-section:first-of-type { margin-top: 8px; }
.logo-stage > svg { width: 100%; max-width: 440px; height: auto; display: block; overflow: visible; }
/* small marks are capped by height so a square icon does not fill the card */
.logo-stage[data-size="wordmark"] > svg { max-width: 260px; }
.logo-stage[data-size="mark"] > svg { max-width: 112px; }
.logo-actions { display: flex; gap: 8px; }
.logo-btn { appearance: none; border: 1px solid #2c2c2c; background: #1c1c1c; color: #f2f2f2; border-radius: 999px; padding: 6px 14px; font-size: 13px; cursor: pointer; text-decoration: none; }
.logo-btn:hover { background: #242424; }
.logo-btn:focus-visible { outline: 2px solid #96FF43; outline-offset: 2px; }

.logo-stage .plate { fill: var(--blk-a, #000); stroke: var(--blk-a, #000); }
.logo-stage .under { fill: var(--blk-b, #0b0b0b); }
.logo-tones { max-width: 1100px; margin: 0 auto 16px; display: flex; flex-wrap: wrap; gap: 8px; }
.logo-tone { appearance: none; display: inline-flex; align-items: center; gap: 8px; border: 1px solid #2c2c2c; background: #1c1c1c; color: #f2f2f2; border-radius: 999px; padding: 6px 12px 6px 8px; font-size: 13px; cursor: pointer; }
.logo-tone[aria-pressed="true"] { border-color: #96FF43; box-shadow: 0 0 0 3px rgb(150 255 67 / 0.14); }
.logo-tone i { display: inline-flex; width: 22px; height: 22px; border-radius: 999px; overflow: hidden; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.16); }
.logo-tone i b { flex: 1; }
.logo-stage .solo, .logo-stage .ch, .logo-stage .box, .logo-stage .bolt, .logo-stage .emblem { transform-box: fill-box; transform-origin: 50% 50%; }
.logo-stage.play .solo { animation: solo-in 0.7s cubic-bezier(0.5, 0, 0.15, 1.06) both; animation: solo-in 0.7s linear(0, 0.009, 0.034, 0.071, 0.117, 0.171, 0.229, 0.29, 0.353, 0.415, 0.477, 0.536, 0.593, 0.646, 0.696, 0.742, 0.785, 0.823, 0.858, 0.889, 0.916, 0.939, 0.96, 0.977, 0.992, 1.004, 1.014, 1.022, 1.028, 1.032, 1.035, 1.037, 1.038, 1.038, 1.038, 1.037, 1.035, 1.033, 1.031, 1.029, 1) both; animation-delay: calc(var(--i) * 70ms); }
.logo-stage.play .ch { animation: ch-in 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: calc(var(--i) * 34ms + 260ms); }
.logo-stage.play .box { animation: box-in 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: 180ms; }
.logo-stage.play .bolt { animation: bolt-in 0.7s cubic-bezier(0.34, 1.4, 0.64, 1) both; animation-delay: 620ms; }
.logo-stage.play .sh { animation: fade-in 0.6s ease-out both; animation-delay: 380ms; }
.logo-stage.play .emblem { animation: bolt-in 0.7s cubic-bezier(0.34, 1.4, 0.64, 1) both; animation-delay: 300ms; }
.logo-stage.play .cursor { animation: blink 1s steps(1) 1s infinite; }

/* 3D block lockups (11, 12): each block is one solid piece (plate, lime face and letters move together).
   CREATOR slides in from the lower right, KIT from the lower left, and both settle with a small overshoot. */
.logo-stage.play .b1 { animation: blk-right 1s cubic-bezier(0.5, 0, 0.15, 1.06) 280ms both; animation: blk-right 1s linear(0, 0.013, 0.048, 0.101, 0.167, 0.242, 0.322, 0.405, 0.488, 0.568, 0.645, 0.717, 0.783, 0.842, 0.895, 0.941, 0.98, 1.012, 1.038, 1.059, 1.074, 1.085, 1.091, 1.094, 1.095, 1.092, 1.088, 1.083, 1.076, 1.069, 1.061, 1.053, 1.045, 1.038, 1.031, 1.024, 1.018, 1.013, 1.008, 1.004, 1) 280ms both; }
.logo-stage.play .b2 { animation: blk-left 0.9s cubic-bezier(0.5, 0, 0.15, 1.06) 760ms both; animation: blk-left 0.9s linear(0, 0.013, 0.048, 0.101, 0.167, 0.242, 0.322, 0.405, 0.488, 0.568, 0.645, 0.717, 0.783, 0.842, 0.895, 0.941, 0.98, 1.012, 1.038, 1.059, 1.074, 1.085, 1.091, 1.094, 1.095, 1.092, 1.088, 1.083, 1.076, 1.069, 1.061, 1.053, 1.045, 1.038, 1.031, 1.024, 1.018, 1.013, 1.008, 1.004, 1) 760ms both; }
@keyframes blk-right { from { opacity: 0; translate: 150px 100px; } 35% { opacity: 1; } to { opacity: 1; translate: 0 0; } }
@keyframes blk-left { from { opacity: 0; translate: -130px 100px; } 35% { opacity: 1; } to { opacity: 1; translate: 0 0; } }

@keyframes solo-in { from { opacity: 0; transform: translateY(18px) scale(0.96); } to { opacity: 1; transform: none; } }
@keyframes ch-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes box-in { from { opacity: 0; transform: scaleX(0.6); } to { opacity: 1; transform: none; } }
@keyframes bolt-in { from { opacity: 0; transform: scale(0) rotate(-24deg); } to { opacity: 1; transform: none; } }
@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .logo-stage * { animation: none !important; }
}
`;

function LogoCard({ v, tone, serif }: { v: LogoVariation; tone: (typeof TONES)[number]; serif: boolean }) {
  const useSerif = serif && !!v.svgSerif;
  const [run, setRun] = useState(0);
  const playing = run > 0;
  return (
    <article className="logo-card">
      <div className="logo-meta">
        <span className="logo-num">{v.slug.slice(0, 2)}</span>
        <h2 className="logo-name">{v.name}</h2>
      </div>
      <p className="logo-note">{v.note}</p>
      <div
        key={run}
        className={`logo-stage${playing ? " play" : ""}`}
        data-bg={v.bg ?? "dark"}
        data-size={v.group === "Mark: the o" ? "mark" : v.group === "Wordmark: solo" ? "wordmark" : undefined}
        style={{ ["--blk-a" as string]: tone.a, ["--blk-b" as string]: tone.b }}
        dangerouslySetInnerHTML={{ __html: useSerif ? v.svgSerif! : v.svg }}
      />
      <div className="logo-actions">
        {v.animatable !== false && (
          <button type="button" className="logo-btn" onClick={() => setRun((r) => r + 1)}>
            {playing ? "Replay" : "Play animation"}
          </button>
        )}
        <a className="logo-btn" href={`/logo/${v.slug}${useSerif ? "-serif" : ""}.svg`} download>
          Download SVG
        </a>
      </div>
    </article>
  );
}

const COIN_FRAMES = 48;

/** The tab icon's coin flip, big enough to judge, plus the 32px and 16px sizes a tab really shows. */
function CoinCard() {
  const [run, setRun] = useState(0);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const frames = useRef<string[]>([]);
  const show = (i: number) => frames.current[i] && imgs.current.forEach((el) => el && (el.src = frames.current[i]));

  useEffect(() => {
    frames.current = Array.from({ length: COIN_FRAMES }, (_, i) => coinFrame(i / (COIN_FRAMES - 1), 256));
    show(0);
  }, []);

  useEffect(() => {
    if (!run) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min((now - t0) / FLIP_MS, 1);
      show(Math.round(t * (COIN_FRAMES - 1)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  return (
    <article className="logo-card">
      <div className="logo-meta">
        <span className="logo-num">Tab</span>
        <h2 className="logo-name">Favicon: coin flip</h2>
      </div>
      <p className="logo-note">
        The bolt flips like a 3D coin in the browser tab: once after load, then every few seconds. Shown here large, then at the
        32px and 16px a tab really uses.
      </p>
      <div className="logo-stage" style={{ placeItems: "center" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 28 }}>
          {[160, 32, 16].map((px, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={px} ref={(el) => void (imgs.current[i] = el)} alt="" width={px} height={px} draggable={false} />
          ))}
        </div>
      </div>
      <div className="logo-actions">
        <button type="button" className="logo-btn" onClick={() => setRun((r) => r + 1)}>
          {run ? "Replay" : "Play animation"}
        </button>
      </div>
    </article>
  );
}

export function LogoGrid({ variations }: { variations: LogoVariation[] }) {
  const [toneIx, setToneIx] = useState(1); // Graphite: the home logo
  const [serif, setSerif] = useState(true); // Creator Kit in Instrument Serif
  // Keep manifest order; each group starts where its first variation appears.
  const byGroup = new Map<string, LogoVariation[]>();
  for (const v of variations) {
    const g = v.group ?? "Shortlist";
    byGroup.set(g, [...(byGroup.get(g) ?? []), v]);
  }
  const groups = [...byGroup];
  return (
    <main className="logo-page">
      <CoinFavicon />
      <style>{CSS}</style>
      <header className="logo-head">
        <h1>Solo logo exploration</h1>
        <p>
          The shortlist for the Creator Kit lockup, then the wordmark, the mark and app icons, and one-colour black and white versions of each. Every letter is its own path so each one can animate; press Play on a card to see it.
        </p>
      </header>
      <div className="logo-tones" role="group" aria-label="Typeface for Creator Kit">
        {[
          { label: "Creator Kit: Serif", on: true, font: "var(--f-serif), serif" },
          { label: "Creator Kit: Sans", on: false, font: "inherit" },
        ].map((o) => (
          <button key={o.label} type="button" className="logo-tone" aria-pressed={serif === o.on} onClick={() => setSerif(o.on)} style={{ paddingLeft: 12 }}>
            <span style={{ fontFamily: o.font, fontSize: 15 }}>Aa</span>
            {o.label}
          </button>
        ))}
      </div>
      <div className="logo-tones" role="group" aria-label="Block colour for the 3D logos">
        {TONES.map((t, i) => (
          <button key={t.name} type="button" className="logo-tone" aria-pressed={i === toneIx} onClick={() => setToneIx(i)}>
            <i aria-hidden>
              <b style={{ background: t.a }} />
              <b style={{ background: t.b }} />
            </i>
            {t.name}
          </button>
        ))}
      </div>
      {groups.map(([group, list], gi) => (
        <section key={group} aria-labelledby={`g-${gi}`}>
          <h2 id={`g-${gi}`} className="logo-section">
            {group}
          </h2>
          <div className="logo-grid">
            {list.map((v) => (
              <LogoCard key={v.slug} v={v} tone={TONES[toneIx]} serif={serif} />
            ))}
            {gi === 0 && <CoinCard />}
          </div>
        </section>
      ))}
    </main>
  );
}
