"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { ArrowsOut, ArrowsIn, Pause, Play, ArrowCounterClockwise } from "@phosphor-icons/react";
import { CoinFavicon } from "@/components/coin-favicon";
import { Burst } from "@/components/solo/art/burst";
import { GlassBurst, Glitch, Impact, MoltenDrop, NeonScript, Primitives, Spotlight, Watchers } from "./pieces";
import "./assets.css";

const StarBurst = () => (
  <div className="al-svg" style={{ background: "radial-gradient(120% 90% at 50% 45%, #1c1830, #07070b)" }}>
    <Burst />
  </div>
);

const PIECES: { name: string; Art: ComponentType }[] = [
  { name: "Spotlight", Art: Spotlight },
  { name: "Impact", Art: Impact },
  { name: "Neon script", Art: NeonScript },
  { name: "Glitch bars", Art: Glitch },
  { name: "Molten drop", Art: MoltenDrop },
  { name: "Watchers", Art: Watchers },
  { name: "Glass primitives", Art: Primitives },
  { name: "Glass burst", Art: GlassBurst },
  { name: "Starburst", Art: StarBurst },
];

const FORMATS = [
  { label: "16:9", ar: "16 / 9" },
  { label: "3:1", ar: "3 / 1" },
  { label: "1:1", ar: "1 / 1" },
  { label: "9:16", ar: "9 / 16" },
];

const SPEEDS = [0.25, 0.5, 1, 2];

function Card({ n, name, Art, ar }: { n: number; name: string; Art: ComponentType; ar: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [rate, setRate] = useState(1);
  const [paused, setPaused] = useState(false);
  const [wide, setWide] = useState(false);

  // CSS animations are Web Animations too, so speed is one playbackRate per animation in the stage.
  useEffect(() => {
    stage.current?.getAnimations({ subtree: true }).forEach((a) => a.updatePlaybackRate(rate));
  }, [rate, run]);

  // Pointer as -1..1 from the stage centre; pieces read --mx / --my (eyes follow, primitives parallax).
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    e.currentTarget.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const onLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--mx", "0");
    e.currentTarget.style.setProperty("--my", "0");
  };

  return (
    <article className="al-card" data-wide={wide}>
      <div
        ref={stage}
        key={run}
        className="al-stage"
        data-paused={paused}
        style={{ ["--ar" as string]: ar }}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <Art />
      </div>
      <div className="al-bar">
        <h2 className="al-name">
          <span className="al-num">{String(n).padStart(2, "0")}</span>
          {name}
        </h2>
        <div className="al-seg" role="group" aria-label={`${name} speed`}>
          {SPEEDS.map((s) => (
            <button key={s} type="button" aria-pressed={rate === s} onClick={() => setRate(s)}>
              {s}×
            </button>
          ))}
        </div>
        <button type="button" className="al-btn al-icon" aria-label={paused ? "Play" : "Pause"} onClick={() => setPaused((p) => !p)}>
          {paused ? <Play weight="fill" /> : <Pause weight="fill" />}
        </button>
        <button
          type="button"
          className="al-btn al-icon"
          aria-label="Replay"
          onClick={() => {
            setPaused(false);
            setRun((r) => r + 1);
          }}
        >
          <ArrowCounterClockwise weight="bold" />
        </button>
        <button type="button" className="al-btn al-icon" aria-label={wide ? "Shrink" : "Expand"} onClick={() => setWide((w) => !w)}>
          {wide ? <ArrowsIn weight="bold" /> : <ArrowsOut weight="bold" />}
        </button>
      </div>
    </article>
  );
}

export function AssetLab() {
  const [fmt, setFmt] = useState(0);
  return (
    <main className="al-page">
      <CoinFavicon />
      <header className="al-head">
        <h1>Banner assets</h1>
        <div className="al-seg" role="group" aria-label="Format">
          {FORMATS.map((f, i) => (
            <button key={f.label} type="button" aria-pressed={fmt === i} onClick={() => setFmt(i)}>
              {f.label}
            </button>
          ))}
        </div>
      </header>
      <div className="al-grid">
        {PIECES.map((p, i) => (
          <Card key={p.name} n={i + 1} name={p.name} Art={p.Art} ar={FORMATS[fmt].ar} />
        ))}
      </div>
    </main>
  );
}
