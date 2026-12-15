// App switcher: a small bottom sheet for jumping between the three lab apps on a phone.
//
//   import { mountAppSwitcher } from "./app-switcher.js";
//   useEffect(() => mountAppSwitcher({ current: "solo", theme }), []);   // returns an unmount function
//
// `theme` (optional) adds an Appearance section: each app passes an adapter over its own theme system,
//   { looks: [{ id, label }], get: () => ({ look, mode }), set: ({ look?, mode? }) => void }
// The sheet stays open while you pick, so the change is visible behind it.
//
// `extra` (optional) adds the app's own lab controls as chip rows, re-read each time the sheet opens:
//   () => [{ title, before?, fit?, items: [{ label, on?, close?, onPick }] }]
// `before: true` puts a row above Look / Mode (e.g. "Play as"); `close: true` shuts the sheet after the pick.
//
// Opens on:
//   - a shake (needs HTTPS: browsers only send motion events to secure pages; iOS also asks
//     permission once, on the first tap anywhere)
//   - a three-finger tap (works everywhere, including plain http on the LAN)
//   - the ` key on a desktop
// Each app runs on its own port, so switching keeps the host you are on and swaps the port:
// http://192.168.1.189:3000 -> :3001; over the local HTTPS proxy (npm run https), :4000 -> :4001.
// Deployed (no port in the address), each app has its own Vercel site instead: `live` below.
//
// Plain DOM with its own scoped styles, so it looks the same whether or not the page has Vivid on.
// Each row shows the app's own logo (app-logos.js), not a letter or a platform label.

import { APP_LOGOS } from "./app-logos.js";

export const LAB_APPS = [
  { id: "solo", name: "Solo", note: "Native app", port: 3000, path: "/", live: "https://solo-dex.vercel.app" },
  { id: "sck", name: "SCK", note: "Creator bio · web", port: 3001, path: "/kit", live: "https://solo-dex-sck.vercel.app" },
  { id: "hyperlocal", name: "Hyperlocal", note: "Local · web", port: 3002, path: "/", live: "https://solo-dex-hyperlocal.vercel.app" },
];

const SHAKE_DELTA = 14;     // m/s² jump between readings that counts as one jolt
const SHAKE_HITS = 3;       // jolts needed...
const SHAKE_WINDOW = 900;   // ...within this many ms
const SHAKE_COOLDOWN = 1200;

// Closed, the sheet is also visibility:hidden (after its slide-out), so neither its shadow nor a mobile toolbar
// resize while scrolling can let it peek up from the bottom edge.
const CSS = `
.sx-root{position:fixed;inset:0;z-index:2147483000;pointer-events:none;font-family:var(--font-gilroy,"Gilroy"),system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.sx-scrim{position:absolute;inset:0;background:rgb(0 0 0/.45);opacity:0;transition:opacity 280ms cubic-bezier(.23,1,.32,1);touch-action:none}
.sx-sheet{position:absolute;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:440px;margin:0 auto;
  background:#151516;color:#f5f5f3;border:1px solid rgb(255 255 255/.08);border-radius:28px;padding:8px 8px 10px;
  box-shadow:0 20px 60px rgb(0 0 0/.5);max-height:calc(100dvh - 24px - env(safe-area-inset-top) - env(safe-area-inset-bottom));overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;transform:translateY(calc(100% + 24px));visibility:hidden;transition:transform 300ms cubic-bezier(.32,.72,0,1),visibility 0s linear 300ms;touch-action:pan-y}
.sx-root[data-open] {pointer-events:auto}
.sx-root[data-open] .sx-scrim{opacity:1}
.sx-root[data-open] .sx-sheet{transform:translateY(var(--sx-drag,0px));visibility:visible;transition:transform 420ms cubic-bezier(.32,.72,0,1),visibility 0s}
.sx-root[data-dragging] .sx-sheet{transition:none}
.sx-grab{position:sticky;top:-8px;z-index:1;height:26px;margin:-8px -8px 0;touch-action:none;cursor:grab;background:linear-gradient(#151516 70%,transparent)}
.sx-grab::after{content:"";position:absolute;left:50%;top:10px;width:36px;height:5px;margin-left:-18px;border-radius:3px;background:rgb(255 255 255/.18)}
.sx-title{font-size:13px;font-weight:600;color:#a1a1a6;padding:0 14px 8px;letter-spacing:.01em}
.sx-list{display:grid;gap:4px;margin:0;padding:0;list-style:none}
.sx-item{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border:0;border-radius:20px;background:transparent;color:inherit;
  font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform 180ms cubic-bezier(.23,1,.32,1),background-color 180ms}
.sx-item:hover{background:rgb(255 255 255/.04)}
.sx-item:active{transform:scale(.97);background:rgb(255 255 255/.06);transition-duration:120ms}
.sx-item:focus-visible{outline:2px solid #f5f5f3;outline-offset:-2px}
.sx-item[aria-current="true"]{background:#1f1f21}
.sx-mono{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#1f1f21;border:1px solid rgb(255 255 255/.07);font-size:15px;font-weight:600}
.sx-item[aria-current="true"] .sx-mono{background:#f5f5f3;color:#0a0a0b;border-color:transparent}
.sx-list{grid-template-columns:repeat(3,1fr);gap:8px}.sx-list .sx-item{position:relative;flex-direction:column;justify-content:center;gap:0;height:88px;min-height:0;padding:0 8px;border-radius:20px;background:rgb(255 255 255/.03);border:1px solid rgb(255 255 255/.06)}.sx-list .sx-item[aria-current="true"]{background:#1f1f21;border-color:rgb(255 255 255/.16)}.sx-logo{display:flex;align-items:center;justify-content:center;width:100%;height:44px}.sx-logo svg,.sx-logo img{display:block;width:auto;height:auto;max-width:100%;max-height:100%}.sx-logo-solo svg{height:21px}.sx-logo-sck img{width:100%;max-width:62px;height:auto}.sx-logo-hyperlocal img{height:25px}.sx-list .sx-tag{position:absolute;left:50%;bottom:7px;transform:translateX(-50%);margin:0;font-size:10px;padding:2px 8px}.sx-list .sx-item:not([aria-current]) .sx-logo{opacity:.82}
.sx-text{flex:1;min-width:0;display:grid;gap:2px}
.sx-name{font-size:16px;font-weight:600;line-height:1.2}
.sx-note{font-size:13px;color:#a1a1a6;line-height:1.2}
.sx-tag{font-size:12px;font-weight:600;color:#a1a1a6}
.sx-sec{display:grid;gap:8px;padding:12px 6px 2px;margin-top:8px;border-top:1px solid rgb(255 255 255/.07)}
.sx-sec .sx-title{padding:0 8px}
.sx-row{display:flex;gap:6px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;touch-action:pan-x pan-y;padding:0 2px 2px;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 24px),transparent)}
.sx-row::-webkit-scrollbar{display:none}
.sx-row.sx-fit{-webkit-mask-image:none}
.sx-row.sx-fit .sx-chip{flex:1}
.sx-chip{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:40px;padding:0 16px;border-radius:999px;border:1px solid rgb(255 255 255/.08);
  background:transparent;color:#a1a1a6;font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent;
  transition:transform 180ms cubic-bezier(.23,1,.32,1),background-color 180ms,color 180ms,border-color 180ms}
.sx-chip:active{transform:scale(.97);transition-duration:120ms}
.sx-chip:focus-visible{outline:2px solid #f5f5f3;outline-offset:2px}
.sx-chip[aria-pressed="true"]{background:#f5f5f3;color:#0a0a0b;border-color:transparent}
.sx-chip svg{width:15px;height:15px}
.sx-hint{font-size:12px;color:#6e6e74;text-align:center;padding:10px 14px 2px}
@media (prefers-reduced-motion:reduce){.sx-sheet,.sx-root[data-open] .sx-sheet{transition:none}.sx-item:active,.sx-chip:active{transform:none}}
`;

// Keeps the same offset from the dev ports, so http :3000-3002 and the Tailscale HTTPS
// mirror on :4000-4002 (tailscale serve --https=4000 -> localhost:3000, ...) both switch correctly.
function urlFor(app, current, apps) {
  const { protocol, hostname, port } = window.location;
  // on a deployed site (no port) go to the other app's own live address
  if (!port && app.live) return app.live.replace(/\/$/, "") + app.path;
  const here = apps.find((a) => a.id === current);
  const offset = here && port ? Number(port) - here.port : 0;
  return `${protocol}//${hostname}:${app.port + offset}${app.path}`;
}

/** The URL of another lab app from inside `current` (same host, its port), e.g. a Solo banner that opens Hyperlocal. */
export function labAppUrl(id, current = "solo", apps = LAB_APPS) {
  const app = apps.find((a) => a.id === id);
  return app ? urlFor(app, current, apps) : "/";
}

const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg>';

/**
 * @typedef {{ id: string, label: string }} LookOption
 * @typedef {{ looks: LookOption[], get: () => { look: string, mode: string }, set: (p: { look?: string, mode?: string }) => void }} ThemeAdapter
 * @typedef {{ label: string, on?: boolean, close?: boolean, onPick: () => void }} ExtraItem
 * @typedef {{ title: string, before?: boolean, fit?: boolean, items: ExtraItem[] }} ExtraSection
 * @param {{ current?: string, apps?: typeof LAB_APPS, theme?: ThemeAdapter, extra?: () => ExtraSection[] }} [opts]
 */
export function mountAppSwitcher({ current, apps = LAB_APPS, theme, extra } = {}) {
  // skip inside iframes (the /board frames each app) and if already mounted
  if (typeof window === "undefined" || window.self !== window.top || document.querySelector(".sx-root")) return () => {};

  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.className = "sx-root";
  root.innerHTML = `
    <div class="sx-scrim"></div>
    <div class="sx-sheet" role="dialog" aria-modal="true" aria-label="Switch app" inert>
      <div class="sx-grab"></div>
      <div class="sx-title">Switch app</div>
      <ul class="sx-list"></ul>
      <div class="sx-appearance"></div>
      <div class="sx-hint"></div>
    </div>`;
  const sheet = root.querySelector(".sx-sheet");
  const list = root.querySelector(".sx-list");
  for (const app of apps) {
    const li = document.createElement("li");
    const isCurrent = app.id === current;
    li.innerHTML = `<button class="sx-item" type="button" ${isCurrent ? 'aria-current="true"' : ""}>
      ${APP_LOGOS[app.id]
        ? `<span class="sx-logo sx-logo-${app.id}" role="img" aria-label="${app.name}">${APP_LOGOS[app.id]}</span>`
        : `<span class="sx-mono" aria-hidden="true">${app.name[0]}</span><span class="sx-text"><span class="sx-name">${app.name}</span><span class="sx-note">${app.note}</span></span>`}
      ${isCurrent ? '<span class="sx-tag">Open</span>' : ""}</button>`;
    li.firstElementChild.addEventListener("click", () => {
      if (isCurrent) return close();
      window.location.href = urlFor(app, current, apps);
    });
    list.appendChild(li);
  }
  // Appearance: the app's looks (Classic / Vivid, or SCK's themes) and light / dark
  const appearance = root.querySelector(".sx-appearance");
  function chip(label, on, onPick, icon = "", closes = false) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "sx-chip";
    if (on !== null) b.setAttribute("aria-pressed", String(on));
    b.innerHTML = `${icon}<span></span>`;
    b.lastElementChild.textContent = label;
    b.addEventListener("click", () => {
      if (navigator.vibrate) navigator.vibrate(8);
      if (closes) close();
      onPick();
      // the app re-renders on its own schedule; read the result back once it has
      setTimeout(renderAppearance, 60);
    });
    return b;
  }
  function section(title, fit) {
    const sec = document.createElement("div");
    sec.className = "sx-sec";
    sec.innerHTML = `<div class="sx-title"></div><div class="sx-row${fit ? " sx-fit" : ""}" role="group"></div>`;
    sec.firstElementChild.textContent = title;
    sec.lastElementChild.setAttribute("aria-label", title);
    appearance.appendChild(sec);
    return sec.lastElementChild;
  }
  function extraRows(before) {
    let secs = [];
    try { secs = extra ? extra() : []; } catch { secs = []; }
    for (const sec of secs) {
      if (!!sec.before !== before) continue;
      const row = section(sec.title, sec.fit ?? sec.items.length <= 3);
      for (const it of sec.items) row.appendChild(chip(it.label, it.on === undefined ? null : it.on, it.onPick, "", !!it.close));
    }
  }
  function renderAppearance() {
    const keepScroll = appearance.querySelector(".sx-look")?.scrollLeft ?? 0;
    appearance.textContent = "";
    extraRows(true);
    let now = null;
    try { now = theme ? theme.get() : null; } catch { now = null; }
    if (!theme || !now) return extraRows(false);
    const looks = section("Look", theme.looks.length <= 3);
    looks.classList.add("sx-look");
    for (const l of theme.looks) looks.appendChild(chip(l.label, l.id === now.look, () => theme.set({ look: l.id })));
    looks.scrollLeft = keepScroll;
    if (keepScroll === 0) looks.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: "center", block: "nearest" });
    const modes = section("Mode", true);
    modes.appendChild(chip("Light", now.mode === "light", () => theme.set({ mode: "light" }), SUN));
    modes.appendChild(chip("Dark", now.mode === "dark", () => theme.set({ mode: "dark" }), MOON));
    extraRows(false);
  }

  const hint = root.querySelector(".sx-hint");
  hint.textContent = window.isSecureContext ? "Shake or three-finger tap to open" : "Three-finger tap to open (shake needs HTTPS)";
  document.body.appendChild(root);

  let isOpen = false;
  let lastFocus = null;
  const html = document.documentElement;
  let saved = null;
  function lockScroll(on) {
    if (on && !saved) {
      saved = { overflow: html.style.overflow, overscroll: html.style.overscrollBehavior };
      html.style.overflow = "hidden";
      html.style.overscrollBehavior = "none";
    } else if (!on && saved) {
      html.style.overflow = saved.overflow;
      html.style.overscrollBehavior = saved.overscroll;
      saved = null;
    }
  }
  function open() {
    if (isOpen) return;
    isOpen = true;
    lastFocus = document.activeElement;
    sheet.removeAttribute("inert");
    root.style.setProperty("--sx-drag", "0px");
    renderAppearance();
    // the page behind must not scroll while the sheet is up (a swipe on the sheet used to scroll the app under it)
    lockScroll(true);
    root.setAttribute("data-open", "");
    if (navigator.vibrate) navigator.vibrate(12);
    (list.querySelector('[aria-current="true"]') || list.querySelector("button"))?.focus({ preventScroll: true });
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    root.removeAttribute("data-open");
    lockScroll(false);
    sheet.setAttribute("inert", "");
    lastFocus?.focus?.({ preventScroll: true });
  }
  root.querySelector(".sx-scrim").addEventListener("click", close);

  // drag the sheet down to dismiss
  let dragY = null;
  sheet.addEventListener("pointerdown", (e) => {
    // drag from the handle only: the rest of the sheet scrolls when it's taller than the screen
    if (!e.target.closest(".sx-grab")) return;
    dragY = e.clientY;
    root.setAttribute("data-dragging", "");
    sheet.setPointerCapture(e.pointerId);
  });
  sheet.addEventListener("pointermove", (e) => {
    if (dragY === null) return;
    root.style.setProperty("--sx-drag", `${Math.max(0, e.clientY - dragY)}px`);
  });
  const endDrag = (e) => {
    if (dragY === null) return;
    const d = e.clientY - dragY;
    dragY = null;
    root.removeAttribute("data-dragging");
    if (d > 80) close();
    else root.style.setProperty("--sx-drag", "0px");
  };
  sheet.addEventListener("pointerup", endDrag);
  sheet.addEventListener("pointercancel", endDrag);

  // shake
  let last = null, hits = 0, windowStart = 0, cooldownUntil = 0;
  function onMotion(e) {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x == null) return;
    const mag = Math.hypot(a.x, a.y, a.z);
    const now = performance.now();
    if (last !== null && Math.abs(mag - last) > SHAKE_DELTA && now > cooldownUntil) {
      if (now - windowStart > SHAKE_WINDOW) { windowStart = now; hits = 0; }
      if (++hits >= SHAKE_HITS) {
        hits = 0;
        cooldownUntil = now + SHAKE_COOLDOWN;
        isOpen ? close() : open();
      }
    }
    last = mag;
  }
  let listening = false;
  function listenMotion() {
    if (listening) return;
    listening = true;
    window.addEventListener("devicemotion", onMotion);
  }
  const DME = window.DeviceMotionEvent;
  const needsPermission = DME && typeof DME.requestPermission === "function";
  function askOnce() {
    window.removeEventListener("touchend", askOnce, true);
    DME.requestPermission().then((r) => { if (r === "granted") listenMotion(); }).catch(() => {});
  }
  if (window.isSecureContext && DME) {
    if (needsPermission) window.addEventListener("touchend", askOnce, true);
    else listenMotion();
  }

  // three-finger tap
  function onTouchStart(e) {
    if (e.touches.length === 3) { e.preventDefault(); isOpen ? close() : open(); }
  }
  window.addEventListener("touchstart", onTouchStart, { passive: false });

  // keyboard: ` toggles, Esc closes
  function onKey(e) {
    const t = e.target;
    const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (e.key === "Escape" && isOpen) close();
    else if (e.key === "`" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); isOpen ? close() : open(); }
  }
  window.addEventListener("keydown", onKey);

  return () => {
    window.removeEventListener("devicemotion", onMotion);
    window.removeEventListener("touchend", askOnce, true);
    window.removeEventListener("touchstart", onTouchStart);
    window.removeEventListener("keydown", onKey);
    root.remove();
    style.remove();
  };
}
