"use client";

import { useEffect, useRef, useState } from "react";
import { CoinFavicon, FLIP_MS, coinFrame } from "@/components/coin-favicon";
import { VerifiedSeal, type SealKind } from "@/components/solo/verified-seal";
import { ANIMS, ANIM_CSS, type Anim, type LogoTab } from "./anims";

const TABS: { id: LogoTab | "all"; label: string }[] = [
  { id: "solo", label: "Solo" },
  { id: "solo-ck", label: "Solo CK" },
  { id: "ck", label: "CK" },
  { id: "all", label: "All" },
];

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
  tab?: LogoTab;
};

const SEALS: { kind: SealKind; name: string; note: string }[] = [
  { kind: "rosette", name: "Rosette", note: "Scalloped seal, the shape people already read as verified. Clearest at 16px." },
  { kind: "coin", name: "Minted coin", note: "Reeded rim and raised ring, like Solo's coin mark. Feels earned, reads as money-safe." },
  { kind: "crest", name: "Crest", note: "A struck shield. Says protected and trusted; strongest beside escrow and payouts." },
];

/** One badge direction: big, on the brand avatar like the profile, and inline beside the name. */
function SealCard({ kind, name, note, n }: { kind: SealKind; name: string; note: string; n: number }) {
  const demo = (bg: "dark" | "light") => (
    <div className="seal-stage" data-bg={bg}>
      <VerifiedSeal kind={kind} size={64} />
      <span className="seal-avatar">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/demo/brands/boat.png`} alt="" />
        <VerifiedSeal kind={kind} size={28} />
      </span>
      <span>
        <span className="seal-name">
          boAt <VerifiedSeal kind={kind} size={18} />
        </span>
        <small style={{ display: "block", fontSize: 12, opacity: 0.6 }}>Audio · D2C</small>
      </span>
    </div>
  );
  return (
    <article className="logo-card">
      <div className="logo-meta">
        <span className="logo-num">{String(n).padStart(2, "0")}</span>
        <h2 className="logo-name">{name}</h2>
      </div>
      {demo("dark")}
      {demo("light")}
      <p className="logo-note">{note}</p>
    </article>
  );
}

// Per-element motion. Every animated piece carries --i (its order), so the
// stagger runs letter by letter. Transforms sit on paths, not on wrapper groups,
// so the arc and bolt transforms stay intact.
const CSS = `
.logo-page { min-height: 100dvh; background: #0e0e0e; color: #f2f2f2; padding: 24px 16px 48px; font-family: var(--f-inter), system-ui, sans-serif; }
.logo-head { max-width: 1100px; margin: 0 auto 16px; }
.logo-head h1 { font-size: 22px; font-weight: 600; margin: 0 0 6px; }
.logo-head p { margin: 0; color: #9a9a9a; font-size: 14px; line-height: 1.5; max-width: 62ch; }
.logo-grid { max-width: 1100px; margin: 0 auto; display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); }
.logo-card { background: #161616; border: 1px solid #262626; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
.logo-meta { display: flex; align-items: center; gap: 10px; padding-left: 4px; }
.logo-num { font-size: 12px; color: #7a7a7a; font-variant-numeric: tabular-nums; }
.logo-name { font-size: 14px; font-weight: 500; flex: 1; margin: 0; }
.logo-meta .logo-btn { padding: 4px 12px; font-size: 12px; }
.logo-btn[aria-pressed="true"] { border-color: rgb(150 255 67 / 0.5); color: #96FF43; background: rgb(150 255 67 / 0.08); }
.logo-btn:disabled { cursor: default; }
.logo-bar-actions { display: flex; gap: 8px; margin-bottom: 16px; }
.logo-note { margin: 0; font-size: 13px; color: #9a9a9a; line-height: 1.45; }
.logo-stage { background: #0b0b0b; border-radius: 12px; min-height: 168px; display: grid; place-items: center; padding: 28px 20px; overflow: hidden; }
.logo-stage[data-bg="light"] { background: #ffffff; }
.logo-stage[data-bg="lime"] { background: #96FF43; }
.seal-stage { border-radius: 12px; padding: 22px 16px; display: flex; align-items: center; justify-content: space-around; gap: 16px; flex-wrap: wrap; }
.seal-stage[data-bg="dark"] { background: #0b0b0b; color: #f2f2f2; }
.seal-stage[data-bg="light"] { background: #f6f4f0; color: #141414; }
.seal-avatar { position: relative; width: 72px; height: 72px; border-radius: 22px; background: #fff; display: grid; place-items: center; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08); }
.seal-avatar img { width: 72%; height: 72%; object-fit: contain; }
.seal-avatar > svg { position: absolute; right: -8px; bottom: -8px; }
.seal-name { display: inline-flex; align-items: center; gap: 6px; font-size: 20px; font-weight: 600; }
.seal-name small { display: block; font-size: 12px; font-weight: 400; opacity: 0.6; }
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

.logo-tabs { margin: 0 0 16px; display: flex; gap: 4px; padding: 4px; background: #161616; border: 1px solid #262626; border-radius: 999px; width: fit-content; max-width: 100%; overflow-x: auto; }
.logo-tab { appearance: none; border: 0; background: transparent; color: #9a9a9a; border-radius: 999px; padding: 7px 14px; font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap; display: inline-flex; gap: 6px; align-items: baseline; }
.logo-tab:hover { color: #f2f2f2; }
.logo-tab[aria-selected="true"] { background: #f2f2f2; color: #0e0e0e; }
.logo-tab small { font-size: 11px; opacity: 0.6; font-variant-numeric: tabular-nums; }
.logo-tab:focus-visible { outline: 2px solid #96FF43; outline-offset: 2px; }
.logo-bar { max-width: 1100px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 16px; }
.logo-bar > .logo-btn { margin-bottom: 16px; }
.logo-loop { font-size: 11px; color: #96FF43; border: 1px solid rgb(150 255 67 / 0.35); border-radius: 999px; padding: 1px 8px; }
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

type CardProps = { v: LogoVariation; tone: (typeof TONES)[number]; serif: boolean; playAll: number; loopAll: boolean; anim?: Anim };

/** Pause between the end of one play and the start of the next while looping. */
const LOOP_GAP = 900;

/** Play + Loop buttons for a card header. */
function PlayControls({ onPlay, loop, onLoop, loopAll }: { onPlay: () => void; loop: boolean; onLoop: () => void; loopAll: boolean }) {
  return (
    <>
      <button type="button" className="logo-btn" onClick={onPlay}>
        Play
      </button>
      <button type="button" className="logo-btn" aria-pressed={loop || loopAll} disabled={loopAll} onClick={onLoop} title={loopAll ? "Loop all is on" : undefined}>
        Loop
      </button>
    </>
  );
}

function LogoCard({ v, tone, serif, playAll, loopAll, anim }: CardProps) {
  const useSerif = serif && !!v.svgSerif && !anim?.svg;
  const [own, setRun] = useState(1); // autoplay on mount
  const [loopOwn, setLoop] = useState(false);
  const looping = loopAll || loopOwn;
  const stage = useRef<HTMLDivElement>(null);
  // "Play all" bumps playAll, which replays every card on screen
  const run = own + playAll;
  const playing = run > 0;
  const html = anim?.svg ?? (useSerif ? v.svgSerif! : v.svg);
  const size = anim?.svg || v.group === "Wordmark: solo" ? "wordmark" : v.group === "Mark: the o" ? "mark" : undefined;

  // Looping: wait for this play's finite animations to end, pause, then replay.
  // Cards whose animations already repeat forever are left alone.
  useEffect(() => {
    const el = stage.current;
    if (!looping || !el) return;
    const finite = el.getAnimations({ subtree: true }).filter((a) => a.effect?.getTiming().iterations !== Infinity);
    if (!finite.length) return;
    let t = 0;
    let off = false;
    Promise.all(finite.map((a) => a.finished))
      .then(() => {
        if (!off) t = window.setTimeout(() => setRun((r) => r + 1), LOOP_GAP);
      })
      .catch(() => {}); // cancelled by a replay
    return () => {
      off = true;
      clearTimeout(t);
    };
  }, [looping, run, html]);

  return (
    <article className="logo-card">
      <div className="logo-meta">
        <h2 className="logo-name">{anim?.name ?? v.name}</h2>
        {v.animatable !== false && (
          <PlayControls onPlay={() => setRun((r) => r + 1)} loop={loopOwn} onLoop={() => setLoop((l) => !l)} loopAll={loopAll} />
        )}
      </div>
      <div
        ref={stage}
        key={run}
        className={`logo-stage${playing ? " play" : ""}`}
        data-bg={anim ? "dark" : (v.bg ?? "dark")}
        data-anim={anim?.id}
        data-size={size}
        style={{ ["--blk-a" as string]: tone.a, ["--blk-b" as string]: tone.b }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </article>
  );
}

const COIN_FRAMES = 48;

/** The tab icon's coin flip, big enough to judge, plus the 32px and 16px sizes a tab really shows. */
function CoinCard({ playAll, loopAll }: { playAll: number; loopAll: boolean }) {
  const [own, setRun] = useState(1); // autoplay on mount
  const [loopOwn, setLoop] = useState(false);
  const looping = loopAll || loopOwn;
  const run = own + playAll;
  useEffect(() => {
    if (!looping) return;
    const t = window.setTimeout(() => setRun((r) => r + 1), FLIP_MS + LOOP_GAP);
    return () => clearTimeout(t);
  }, [looping, run]);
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
        <h2 className="logo-name">Favicon flip</h2>
        <PlayControls onPlay={() => setRun((r) => r + 1)} loop={loopOwn} onLoop={() => setLoop((l) => !l)} loopAll={loopAll} />
      </div>
      <div className="logo-stage" style={{ placeItems: "center" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 28 }}>
          {[160, 32, 16].map((px, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={px} ref={(el) => void (imgs.current[i] = el)} alt="" width={px} height={px} draggable={false} />
          ))}
        </div>
      </div>
    </article>
  );
}

export function LogoGrid({ variations }: { variations: LogoVariation[] }) {
  const [toneIx, setToneIx] = useState(1); // Graphite: the home logo
  const [serif, setSerif] = useState(true); // Creator Kit in Instrument Serif
  const [tab, setTab] = useState<LogoTab | "all">("solo");
  const [playAll, setPlayAll] = useState(0);
  const [loopAll, setLoopAll] = useState(false);
  const tabOf = (v: LogoVariation) => v.tab ?? "solo-ck";
  const inTab = (t: LogoTab) => tab === "all" || t === tab;
  const bySlug = new Map(variations.map((v) => [v.slug, v]));
  const anims = ANIMS.filter((a) => inTab(a.tab) && bySlug.has(a.base));
  const count = (t: LogoTab | "all") =>
    t === "all" ? variations.length + ANIMS.length : variations.filter((v) => tabOf(v) === t).length + ANIMS.filter((a) => a.tab === t).length;
  const showCoin = tab === "solo" || tab === "all";

  // Keep manifest order; each group starts where its first variation appears.
  const byGroup = new Map<string, LogoVariation[]>();
  for (const v of variations) {
    if (!inTab(tabOf(v))) continue;
    const g = v.group ?? "Shortlist";
    byGroup.set(g, [...(byGroup.get(g) ?? []), v]);
  }
  const groups = [...byGroup];
  const card = { tone: TONES[toneIx], serif, playAll, loopAll };
  return (
    <main className="logo-page">
      <CoinFavicon />
      <style>{CSS + ANIM_CSS}</style>
      <header className="logo-head">
        <h1>Solo logo exploration</h1>
      </header>
      <div className="logo-bar">
        <div className="logo-tabs" role="tablist" aria-label="Which logo">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              className="logo-tab"
              aria-selected={tab === t.id}
              onClick={() => {
                setTab(t.id);
                setPlayAll(0);
              }}
            >
              {t.label}
              <small>{count(t.id)}</small>
            </button>
          ))}
        </div>
        <div className="logo-bar-actions">
          <button type="button" className="logo-btn" onClick={() => setPlayAll((n) => n + 1)}>
            Play all
          </button>
          <button type="button" className="logo-btn" aria-pressed={loopAll} onClick={() => setLoopAll((l) => !l)}>
            Loop all
          </button>
        </div>
      </div>
      {/* serif and block colour only change the Creator Kit drawings */}
      {tab !== "solo" && (
        <>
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
        </>
      )}
      <div key={tab} role="tabpanel">
        {(anims.length > 0 || showCoin) && (
          <section aria-labelledby="g-anim">
            <h2 id="g-anim" className="logo-section">
              Animations
            </h2>
            <div className="logo-grid">
              {anims.map((a) => (
                <LogoCard key={a.id} v={bySlug.get(a.base)!} anim={a} {...card} />
              ))}
              {showCoin && <CoinCard playAll={playAll} loopAll={loopAll} />}
            </div>
          </section>
        )}
        {groups.map(([group, list], gi) => (
          <section key={group} aria-labelledby={`g-${gi}`}>
            <h2 id={`g-${gi}`} className="logo-section">
              {group}
            </h2>
            <div className="logo-grid">
              {list.map((v) => (
                <LogoCard key={v.slug} v={v} {...card} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <section aria-labelledby="g-seal">
        <h2 id="g-seal" className="logo-section">
          Verified badge
        </h2>
        <div className="logo-grid">
          {SEALS.map((x, i) => (
            <SealCard key={x.kind} {...x} n={i + 1} />
          ))}
        </div>
      </section>
    </main>
  );
}
