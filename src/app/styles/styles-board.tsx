"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Link2, Monitor, RotateCw, Unlink2 } from "lucide-react";
import { SKINS } from "@/components/solo/skins";
import { CoinO } from "@/components/coin-o";
import { normalizePrefs, STYLE_FRAME, UI_PREFS_KEY, type UiPrefs } from "@/components/editor/prefs";
import { fontCss, loadTweaks, PhoneMenu, saveTweaks, type Tweaks } from "./phone-menu";

/**
 * /styles: every app theme as a live phone, side by side (desktop).
 * Each phone is the real app in a frame named "solo-style:<skin>", which gives it its own saved prefs
 * (see prefsKey in editor/prefs.ts). Opening the page starts each frame on your current setup with that theme
 * picked, exactly as picking it in Preferences would. Move together: navigating in any phone takes the rest along.
 */

// iPhone 17: the bezel image (450 × 920) with its 402 × 874 screen at (24, 23); the status bar takes the top 54
const DW = 450, DH = 920, SX = 24, SY = 23, SW = 402, SH = 874, SR = 56, SB = 54;
// the page around the phones wears Invite's dark palette (solo/skins.ts › invite › dark)
const C = { bg: "#131517", panel: "#1c1e20", sunken: "#25272a", line: "#2c2e31", ink: "#ffffff", muted: "#939597" };
// inside each phone: no scrollbars, and no floating buttons (the role dial; the top bar switches roles here,
// and Next's dev-tools badge)
const FRAME_CSS = "*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important}.role-dial,nextjs-portal{display:none!important}";
const SCREENS = [
  ["/kit", "Home"],
  ["/kit/payouts", "Payouts"],
  ["/kit/deals", "Deals"],
  ["/kit/dm", "DM"],
  ["/kit/store", "Store"],
  ["/kit/profile", "Profile"],
  ["/inbox", "Inbox"],
  ["/brand", "Brand"],
  ["/admin", "Admin"],
] as const;
const PER_ROW = [2, 3, 4, 8] as const;
const MIN_WIDTH = 1024; // narrower than this (phones, small windows): the desktop-only note instead of the board
const VIEW_KEY = "sck.styles.view";

type View = { linked: boolean; perRow: number; hidden: string[]; bg: string };
const DEFAULT_VIEW: View = { linked: true, perRow: 4, hidden: [], bg: "#fdfdfc" };
// the page behind the phones: the grass photo, or a flat colour (any hex, from the picker)
const BG_SWATCHES = ["#fdfdfc", "#f2f2f4", "#e9e7e1", "#1c1e20", "#131517", "#000000"];
const GRASS = "linear-gradient(rgba(0,0,0,.72), rgba(0,0,0,.72)), url(/styles/grass-bg.webp)";
/** a flat background light enough that the captions above the phones go dark */
const lightBg = (bg: string) => {
  const m = /^#([0-9a-f]{6})$/i.exec(bg);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150;
};

/** each theme's frame starts on the app's saved setup with that theme picked (as Preferences › Theme does),
    then the phone's own tweaks from its ⋯ menu on top */
function seed(tweaks: Tweaks, only?: string) {
  let main = {};
  try {
    main = JSON.parse(localStorage.getItem(UI_PREFS_KEY) ?? "null") ?? {};
  } catch {
    /* storage blocked */
  }
  for (const s of SKINS) {
    if (only && s.id !== only) continue;
    try {
      localStorage.setItem(`${UI_PREFS_KEY}@${s.id}`, JSON.stringify(normalizePrefs({ ...main, ...s.prefs, skin: s.id, palette: "", ...tweaks[s.id] })));
    } catch {
      /* storage blocked */
    }
  }
}

type FrameWin = Window & { next?: { router?: { push: (href: string) => void } } };
const pathOf = (w: Window | null | undefined) => {
  try {
    return w ? w.location.pathname + w.location.search : null;
  } catch {
    return null;
  }
};
/** whether a computed CSS colour is dark (rgb, color(srgb …), oklch/oklab and lab all show up) */
function isDark(c: string) {
  const n = (c.match(/-?[\d.]+%?/g) ?? []).map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v)));
  if (/^(oklch|oklab)/.test(c)) return (n[0] > 1 ? n[0] / 100 : n[0]) < 0.62;
  if (/^(lch|lab)/.test(c)) return n[0] < 55;
  const [r, g, b] = /^color\(/.test(c) ? n.map((v) => v * 255) : n;
  return 0.299 * r + 0.587 * g + 0.114 * b < 140;
}
const clear = (c: string) => !c || c === "transparent" || /rgba\(.*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
/** the first painted background under a point of the frame's page */
function bgAt(doc: Document, x: number, y: number) {
  const view = doc.defaultView!;
  for (let el = doc.elementFromPoint(x, y); el; el = el.parentElement) {
    const c = view.getComputedStyle(el).backgroundColor;
    if (!clear(c)) return c;
  }
  const c = view.getComputedStyle(doc.documentElement).backgroundColor;
  return clear(c) ? view.getComputedStyle(doc.body).backgroundColor : c;
}
type Chrome = { top: string; topDark: boolean; botDark: boolean; ready: boolean };
/** a phone's page counts as loaded once it has shown its own theme for this many checks in a row (~0.6s) */
const SETTLE = 2;

// client-side navigation when the app's router is up, a plain load otherwise
const send = (w: FrameWin | null | undefined, path: string) => {
  if (!w) return;
  try {
    if (w.next?.router) w.next.router.push(path);
    else w.location.assign(path);
  } catch {
    /* frame not ready */
  }
};

export default function StylesBoard() {
  // client-only (page.tsx loads this with ssr: false), so saved state can be read on the first render
  const [tweaks, setTweaks] = useState<Tweaks>(loadTweaks);
  const tweaksRef = useRef(tweaks);
  const [ready] = useState(() => {
    seed(loadTweaks());
    return true;
  });
  const [gen, setGen] = useState(0); // bump to reload every frame
  const [view, setViewState] = useState<View>(() => {
    try {
      return { ...DEFAULT_VIEW, ...JSON.parse(localStorage.getItem(VIEW_KEY) ?? "null") };
    } catch {
      return DEFAULT_VIEW;
    }
  });
  const [width, setWidth] = useState(() => document.documentElement.clientWidth);
  const [path, setPath] = useState<string>("/kit");
  const [chrome, setChromeState] = useState<Record<string, Chrome>>({}); // status bar colour + loaded, per phone, read from its page
  const chromeRef = useRef(chrome);
  const setChrome = (f: (c: Record<string, Chrome>) => Record<string, Chrome>) =>
    setChromeState((c) => (chromeRef.current = f(c)));
  const [start, setStart] = useState("/kit"); // what a frame loads first; changes only on Reload all, so frames never reload by themselves
  // kept per iframe element and never cleared in the ref callback: React calls an inline ref with null on every render
  const loaded = useRef(new WeakSet<HTMLIFrameElement>());
  const steady = useRef(new WeakMap<HTMLIFrameElement, { doc: Document; n: number }>()); // consecutive checks each page has shown its own theme
  const frames = useRef(new Map<string, HTMLIFrameElement>());
  const shared = useRef("/kit"); // where linked phones are
  const seen = useRef(new WeakMap<HTMLIFrameElement, string>()); // each frame's path at the last check
  const linked = useRef(view.linked);
  useEffect(() => {
    linked.current = view.linked;
  }, [view.linked]);

  const setView = (p: Partial<View>) =>
    setViewState((v) => {
      const n = { ...v, ...p };
      try {
        localStorage.setItem(VIEW_KEY, JSON.stringify(n));
      } catch {
        /* storage blocked */
      }
      return n;
    });

  useEffect(() => {
    const fit = () => setWidth(document.documentElement.clientWidth);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // Move together: a phone whose path changed on its own (a tap) takes the others there.
  // Phones we sent are moving toward the shared path, so they never count as a new move.
  useEffect(() => {
    const t = setInterval(() => {
      let moved: string | null = null;
      const next: Record<string, Chrome> = {};
      frames.current.forEach((f, id) => {
        const p = pathOf(f.contentWindow);
        if (!p) return;
        // hide the page's scrollbars, and paint the status bar the colour of the page's top edge
        try {
          const doc = f.contentDocument;
          if (doc?.body) {
            if (!doc.getElementById("styles-frame-css")) {
              const st = doc.createElement("style");
              st.id = "styles-frame-css";
              st.textContent = FRAME_CSS;
              doc.head.appendChild(st);
            }
            // a font picked in the phone's ⋯ menu wins over the theme's own faces
            const css = fontCss(tweaksRef.current[id]?.font);
            let fs = doc.getElementById("styles-frame-font");
            if (!fs) {
              fs = doc.createElement("style");
              fs.id = "styles-frame-font";
              doc.head.appendChild(fs);
            }
            if (fs.textContent !== css) fs.textContent = css;
            const top = bgAt(doc, SW / 2, 2);
            // a fresh document (first load, or a full reload inside the phone) starts the count again
            const own = doc.readyState === "complete" && doc.documentElement.getAttribute("data-ui-skin") === id;
            const st = steady.current.get(f);
            const n = own ? (st?.doc === doc ? st.n + 1 : 1) : 0;
            steady.current.set(f, { doc, n });
            next[id] = { top, topDark: isDark(top), botDark: isDark(bgAt(doc, SW / 2, SH - SB - 4)), ready: n >= SETTLE };
          } else {
            const c = chromeRef.current[id];
            if (c?.ready) next[id] = { ...c, ready: false };
          }
        } catch {
          /* frame between pages */
        }
        const before = seen.current.get(f);
        seen.current.set(f, p);
        if (before !== undefined && before !== p && p !== shared.current) moved = p;
      });
      setChrome((c) => (JSON.stringify(c) === JSON.stringify({ ...c, ...next }) ? c : { ...c, ...next }));
      if (!moved) return;
      shared.current = moved;
      setPath(moved);
      if (!linked.current) return;
      frames.current.forEach((f) => pathOf(f.contentWindow) !== moved && send(f.contentWindow, moved!));
    }, 300);
    return () => clearInterval(t);
  }, []);

  // a ⋯ menu change: save it, rewrite that phone's prefs, and tell the phone to repaint (as the Preferences page does)
  const tweak = (id: string, p: Partial<UiPrefs> | null) => {
    const next = { ...tweaksRef.current };
    if (p) next[id] = { ...next[id], ...p };
    else delete next[id];
    tweaksRef.current = next;
    setTweaks(next);
    saveTweaks(next);
    seed(next, id);
    try {
      frames.current.get(id)?.contentWindow?.dispatchEvent(new Event("sck-ui-prefs"));
    } catch {
      /* frame between pages */
    }
  };

  const goAll = (p: string) => {
    shared.current = p;
    setPath(p);
    frames.current.forEach((f) => send(f.contentWindow, p));
  };

  const shown = SKINS.filter((s) => !view.hidden.includes(s.id));
  const cols = Math.min(view.perRow, Math.max(1, shown.length));
  const PAD = 32, GAP = 28;
  const scale = Math.min(1, (width - PAD * 2 - GAP * (cols - 1)) / (cols * DW));
  const toggle = (id: string) => {
    const off = view.hidden.includes(id);
    if (!off && shown.length === 1) return; // keep at least one
    setView({ hidden: off ? view.hidden.filter((x) => x !== id) : [...view.hidden, id] });
  };
  const screenLabel = SCREENS.find(([p]) => path === p || path.split("?")[0] === p)?.[1];

  // eight live phones side by side is a desktop job: on a phone or narrow window, say so and load no frames
  if (width < MIN_WIDTH) return <DesktopOnly />;

  // a view saved (or held by Fast Refresh) before Background existed has no bg: give it the default
  const bg = typeof view.bg === "string" ? view.bg.toLowerCase() : DEFAULT_VIEW.bg;
  const grass = !/^#[0-9a-f]{6}$/i.test(bg);
  const pageBg = grass ? C.bg : bg;
  const light = !grass && lightBg(bg);
  const capInk = light ? "#131517" : C.ink;
  const capMuted = light ? "#6f7174" : C.muted;

  return (
    <div className="relative isolate min-h-screen font-sans" style={{ color: C.ink }}>
      {/* the grass, held still behind everything, under a black veil so the phones stay the brightest thing; or a flat colour */}
      <div
        aria-hidden
        className="fixed inset-0 -z-10 bg-cover bg-center transition-colors duration-300"
        style={{ backgroundColor: pageBg, backgroundImage: grass ? GRASS : "none" }}
      />
      <style>{`html,body{background:${pageBg};scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}nextjs-portal{display:none!important}.coin-loader .coin{animation:coin 1300ms linear 0ms infinite!important}.coin-loader .coin-gold{animation:coin-gold 1300ms linear 0ms infinite!important}`}</style>
      <header className="sticky top-0 z-30 flex h-11 items-center gap-4 border-b px-5 backdrop-blur-xl" style={{ background: "rgba(19,21,23,.72)", borderColor: "rgba(255,255,255,.08)" }}>
        <nav aria-label="Screen" className="flex gap-0.5">
          {SCREENS.map(([p, l]) => (
            <button
              key={p}
              onClick={() => goAll(p)}
              className={`h-7 rounded-full px-2.5 text-[12.5px] font-medium transition-colors ${screenLabel === l ? "bg-white text-[#131517]" : "text-[#939597] hover:bg-white/10 hover:text-white"}`}
            >
              {l}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <Dropdown
            label={
              <>
                Themes <span className="text-[#939597]">{shown.length}/{SKINS.length}</span>
              </>
            }
          >
            {SKINS.map((s) => {
              const on = !view.hidden.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggle(s.id)}
                  aria-pressed={on}
                  className="flex h-8 w-full items-center gap-2.5 rounded-lg px-2 text-left text-[12.5px] font-medium transition-colors hover:bg-[#25272a]"
                >
                  <span className={on ? "text-white" : "text-[#939597]"}>{s.name}</span>
                  <span className="ml-auto text-[11.5px] text-[#939597]">{s.prefs.mode === "light" ? "Light" : "Dark"}</span>
                  <Check className={`size-3.5 ${on ? "text-white" : "opacity-0"}`} />
                </button>
              );
            })}
          </Dropdown>
          <Dropdown label="View">
            <div className="flex flex-col gap-3 p-1">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold tracking-[0.08em] text-[#939597] uppercase">Phones move</span>
                <Seg>
                  <SegBtn on={view.linked} onClick={() => setView({ linked: true })}>
                    <Link2 className="size-3.5" /> Together
                  </SegBtn>
                  <SegBtn on={!view.linked} onClick={() => setView({ linked: false })}>
                    <Unlink2 className="size-3.5" /> Free
                  </SegBtn>
                </Seg>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold tracking-[0.08em] text-[#939597] uppercase">Per row</span>
                <Seg>
                  {PER_ROW.map((n) => (
                    <SegBtn key={n} on={view.perRow === n} onClick={() => setView({ perRow: n })}>
                      {n}
                    </SegBtn>
                  ))}
                </Seg>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold tracking-[0.08em] text-[#939597] uppercase">Background</span>
                <div className="flex items-center gap-1.5">
                  <Swatch on={grass} label="Grass" onClick={() => setView({ bg: "grass" })} style={{ backgroundImage: "url(/styles/grass-bg.webp)", backgroundSize: "cover" }} />
                  {BG_SWATCHES.map((c) => (
                    <Swatch key={c} on={bg === c} label={c} onClick={() => setView({ bg: c })} style={{ background: c }} />
                  ))}
                  {/* any other colour */}
                  <label
                    title="Pick any colour"
                    className={`relative size-6 cursor-pointer rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,.18)] ${!grass && !BG_SWATCHES.includes(bg) ? "ring-2 ring-white ring-offset-2 ring-offset-[#1c1e20]" : ""}`}
                    style={{ background: !grass && !BG_SWATCHES.includes(bg) ? bg : "conic-gradient(#ff5f57, #febc2e, #28c840, #2fa8ff, #b46cff, #ff5f57)" }}
                  >
                    <input type="color" value={grass ? "#fdfdfc" : bg} onChange={(e) => setView({ bg: e.target.value })} className="absolute inset-0 size-full cursor-pointer opacity-0" />
                  </label>
                </div>
              </div>
            </div>
          </Dropdown>
          <button
            onClick={() => {
              seed(tweaksRef.current);
              shared.current = path;
              setStart(path);
              seen.current = new WeakMap();
              steady.current = new WeakMap();
              setChrome(() => ({}));
              loaded.current = new WeakSet();
              setGen((g) => g + 1);
            }}
            aria-label="Reload all"
            title="Reload every phone with your current Preferences"
            className="grid size-7 place-items-center rounded-full text-[#939597] transition-colors hover:bg-[#25272a] hover:text-white"
          >
            <RotateCw className="size-3.5" />
          </button>
        </div>
      </header>

      <main
        className="grid justify-center px-8 py-8"
        style={{ gridTemplateColumns: `repeat(${cols}, max-content)`, columnGap: GAP, rowGap: 36 }}
      >
        {ready &&
          shown.map((s) => (
            <figure key={s.id} className="flex flex-col items-center gap-3">
              {/* a frosted pill: the theme's name and mode, then its ⋯ menu and reload */}
              <figcaption
                className="flex h-8 items-center gap-0.5 rounded-full py-1 pr-1 pl-3 text-[12.5px] backdrop-blur-xl transition-colors"
                style={{
                  color: capInk,
                  background: light ? "rgba(255,255,255,.72)" : "rgba(28,30,32,.62)",
                  boxShadow: light
                    ? "inset 0 0 0 1px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04), 0 8px 24px -12px rgba(0,0,0,.18)"
                    : "inset 0 0 0 1px rgba(255,255,255,.08), inset 0 1px 0 rgba(255,255,255,.06), 0 8px 24px -12px rgba(0,0,0,.6)",
                }}
              >
                <b className="font-semibold tracking-[-0.01em]">{s.name}</b>
                <span className="ml-1.5" style={{ color: capMuted }}>{s.prefs.mode === "light" ? "Light" : "Dark"}</span>
                <i aria-hidden className="mx-1.5 h-3.5 w-px" style={{ background: light ? "rgba(0,0,0,.1)" : "rgba(255,255,255,.1)" }} />
                <PhoneMenu id={s.id} name={s.name} light={light} tweaked={!!tweaks[s.id]} onChange={(p) => tweak(s.id, p)} onReset={() => tweak(s.id, null)} />
                <button
                  aria-label={`Reload ${s.name}`}
                  onClick={() => {
                    const f = frames.current.get(s.id);
                    if (f?.contentWindow) f.contentWindow.location.reload();
                  }}
                  className={`grid size-6 place-items-center rounded-full transition-colors ${light ? "text-[#6f7174] hover:bg-black/5 hover:text-[#131517]" : "text-[#939597] hover:bg-white/10 hover:text-white"}`}
                >
                  <RotateCw className="size-3" />
                </button>
              </figcaption>
              <div style={{ width: DW * scale, height: DH * scale }}>
                <div className="relative origin-top-left" style={{ width: DW, height: DH, transform: `scale(${scale})` }}>
                  <div
                    className="absolute overflow-hidden transition-colors duration-300"
                    style={{ left: SX, top: SY, width: SW, height: SH, borderRadius: SR, background: chrome[s.id]?.ready ? chrome[s.id].top : loaderBg(s.prefs.mode), isolation: "isolate" }}
                  >
                    <StatusBar light={chrome[s.id]?.ready ? !chrome[s.id].topDark : s.prefs.mode === "light"} />
                    <Loader name={s.name} light={s.prefs.mode === "light"} show={!chrome[s.id]?.ready} />
                    <iframe
                      key={gen}
                      name={STYLE_FRAME + s.id}
                      title={`${s.name} theme`}
                      src={start}
                      onLoad={(e) => {
                        // a phone shown again later starts where the others are
                        const el = e.currentTarget;
                        if (loaded.current.has(el)) return;
                        loaded.current.add(el);
                        if (linked.current && pathOf(el.contentWindow) !== shared.current) send(el.contentWindow, shared.current);
                      }}
                      ref={(el) => {
                        if (el) frames.current.set(s.id, el);
                        else frames.current.delete(s.id);
                      }}
                      className="absolute left-0 block"
                      style={{ top: SB, width: SW, height: SH - SB, border: 0, colorScheme: "normal" }}
                    />
                    <i
                      aria-hidden
                      className="pointer-events-none absolute bottom-2 left-1/2 z-10 h-[5px] w-[136px] -translate-x-1/2 rounded-full transition-colors duration-300"
                      style={{ background: (chrome[s.id]?.botDark ?? s.prefs.mode !== "light") ? "rgba(255,255,255,.85)" : "rgba(0,0,0,.85)" }}
                    />
                  </div>
                  <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/styles/bezel-iphone17.png`} alt="" draggable={false} className="pointer-events-none absolute inset-0 z-20 size-full select-none" />
                </div>
              </div>
            </figure>
          ))}
      </main>
    </div>
  );
}

function DesktopOnly() {
  return (
    <div className="relative isolate grid min-h-svh place-items-center px-6 font-sans" style={{ color: C.ink }}>
      <div
        aria-hidden
        className="fixed inset-0 -z-10 bg-cover bg-center"
        style={{ backgroundColor: C.bg, backgroundImage: "linear-gradient(rgba(0,0,0,.72), rgba(0,0,0,.72)), url(/styles/grass-bg.webp)" }}
      />
      <style>{`html,body{background:${C.bg}}nextjs-portal{display:none!important}`}</style>
      <div className="flex max-w-[320px] flex-col items-center gap-4 rounded-3xl bg-[#1c1e20]/90 p-6 text-center shadow-[inset_0_0_0_1px_#2c2e31] backdrop-blur-xl">
        <span className="grid size-12 place-items-center rounded-2xl bg-[#25272a]">
          <Monitor className="size-6" />
        </span>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[17px] font-semibold">Open this on a desktop</h1>
          <p className="text-[13.5px] leading-snug" style={{ color: C.muted }}>
            Styles shows every theme as a live phone, side by side. It needs a wider screen.
          </p>
        </div>
        <a href="/kit" className="flex h-9 items-center rounded-full bg-white px-4 text-[13px] font-semibold text-[#131517]">
          Open the app
        </a>
      </div>
    </div>
  );
}

function Swatch({ on, label, onClick, style }: { on: boolean; label: string; onClick: () => void; style: React.CSSProperties }) {
  return (
    <button
      aria-label={label}
      title={label}
      aria-pressed={on}
      onClick={onClick}
      className={`size-6 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,.18)] transition-shadow ${on ? "ring-2 ring-white ring-offset-2 ring-offset-[#1c1e20]" : ""}`}
      style={style}
    />
  );
}

/** a header button that opens a small panel below it; closes on a click outside or Escape */
function Dropdown({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`flex h-7 items-center gap-1 rounded-full pr-2 pl-3 text-[12.5px] font-medium transition-colors hover:bg-[#25272a] ${open ? "bg-[#25272a]" : ""}`}
      >
        {label}
        <ChevronDown className={`size-3.5 text-[#939597] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-9 right-0 z-40 flex min-w-[200px] flex-col rounded-2xl bg-[#1c1e20] p-1.5 shadow-[inset_0_0_0_1px_#2c2e31,0_24px_60px_-12px_rgba(0,0,0,.7)]">
          {children}
        </div>
      )}
    </div>
  );
}

function Seg({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {label && <span className="text-[12px] text-[#939597]">{label}</span>}
      <div className="flex rounded-full bg-[#1c1e20] p-0.5 shadow-[inset_0_0_0_1px_#2c2e31]">{children}</div>
    </div>
  );
}

function SegBtn({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium transition-colors ${on ? "bg-white text-[#131517]" : "text-[#939597] hover:text-white"}`}
    >
      {children}
    </button>
  );
}

/** iOS status bar over each phone: 9:41, signal, wifi, battery (white icons, inverted on light pages) */
const loaderBg = (mode?: string) => (mode === "light" ? "#f2f2f4" : "#0b0b0c");

/** covers a phone until its page shows its own theme (the server's first paint is always the default look) */
function Loader({ name, light, show }: { name: string; light: boolean; show: boolean }) {
  return (
    <div
      aria-hidden={!show}
      className={`absolute inset-x-0 bottom-0 z-[5] flex flex-col items-center justify-center gap-3 transition-opacity duration-300 ease-out ${show ? "opacity-100" : "pointer-events-none opacity-0"}`}
      style={{ top: 0, background: loaderBg(light ? "light" : "dark"), color: light ? "#131517" : "#ffffff" }}
    >
      {/* the Solo bolt coin, tossed over and over (the logo's toss, looped by .coin-loader) */}
      <span className="coin-loader block size-14 [&_.coin-o]:!m-0 [&_.coin-o]:!block [&_.coin-o]:!size-full">{show && <CoinO repeat={false} />}</span>
      <span className="text-[13px] font-medium opacity-50">Loading {name}</span>
    </div>
  );
}

function StatusBar({ light }: { light: boolean }) {
  const f = { filter: light ? "invert(1)" : "none" };
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between pt-1.5 pr-8 pl-[50px]" style={{ height: SB }}>
      <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/styles/time.svg`} width={35} height={20} alt="9:41" style={f} />
      <span className="flex items-center gap-[7px]">
        <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/styles/signal.svg`} width={20} height={14} alt="" style={f} />
        <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/styles/wifi.svg`} width={20} height={12} alt="" style={f} />
        <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/styles/battery.svg`} width={28} height={14} alt="" style={f} />
      </span>
    </div>
  );
}
