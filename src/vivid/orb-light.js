// Vivid orb light: one shared light for every .v-orb on the page.
//
//   import { orbLight } from "./orb-light.js";
//   orbLight.observe(el);   orbLight.unobserve(el);     // or orbLight.scan(root) for plain HTML
//   orbLight.enableTilt();  // call from a tap on iOS, which asks for motion permission
//
// The model: a light hangs above the screen (LIGHT_H px up, in viewport space). Each orb points its
// highlight at it and throws its caustic to the far side, so neighbouring orbs agree, like real glass
// under one lamp. Scrolling moves the orbs under the light; a finger or cursor carries the light;
// tilting the phone swings it. Pressing an orb blooms its core.
//
// Cost: one requestAnimationFrame loop for the whole page, and it only runs while something is
// changing (scroll, pointer, tilt, easing back), then stops. Per frame it reads the rects of on-screen
// orbs (IntersectionObserver keeps that list) and writes `transform` straight onto each orb's two
// light layers, skipping any orb whose numbers didn't visibly change. All reads come before writes,
// and no custom properties are touched, so there is no layout and only a small repaint per moving orb.

const LIGHT_H = 420;          // light's height above the screen, px: higher = calmer highlights
const REST = { x: 0.28, y: -0.18 }; // resting light, as a fraction of the viewport (above, left of centre)
const EASE = 0.18;            // per-frame approach toward the target (fast, no overshoot)
const TILT_PX = 9;            // light travel per degree of tilt

const live = new Set();       // orbs on screen
const all = new Set();
const parts = new WeakMap();  // orb -> { light, rim, p (press 0..1), pt (press target), last }
let io = null;
let raf = 0;
let reduced = false;

const light = { x: 0, y: 0 };  // smoothed light position (viewport px)
const target = { x: 0, y: 0 };
let pointer = null;            // { x, y } while a cursor or finger is driving the light
let tilt = { x: 0, y: 0 };
let spin = 0, lastScrollY = 0, lastScrollT = 0;

const vw = () => window.innerWidth;
const vh = () => window.innerHeight;

function restTarget() {
  target.x = REST.x * vw() + tilt.x;
  target.y = REST.y * vh() + tilt.y;
}

function kick() {
  if (!raf && live.size) raf = requestAnimationFrame(frame);
}

function frame() {
  raf = 0;
  if (pointer) { target.x = pointer.x; target.y = pointer.y; } else restTarget();

  const k = reduced ? 1 : EASE;
  light.x += (target.x - light.x) * k;
  light.y += (target.y - light.y) * k;
  spin *= 0.86;

  // read everything first
  const reads = [];
  for (const el of live) reads.push([el, el.getBoundingClientRect()]);

  // then write
  let pressing = false;
  for (const [el, r] of reads) {
    const o = parts.get(el);
    if (!o) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = light.x - cx, dy = light.y - cy;
    const d = Math.hypot(dx, dy) || 1;
    const lean = d / Math.hypot(d, LIGHT_H);     // 0 under the light, up to ~1 far away
    const a = (Math.atan2(dy, dx) * 180) / Math.PI;
    o.p += (o.pt - o.p) * (reduced ? 1 : 0.35);
    if (Math.abs(o.pt - o.p) > 0.01) pressing = true; else o.p = o.pt;
    // quantised so tiny changes (an orb far from a moving cursor) don't cost a write
    // the core leans toward the light but never sits dead centre, where the glyph is (min 0.5 of its travel)
    const reach = Math.max(0.5, lean) * 42;
    const tx = Math.round((dx / d) * reach) / 2, ty = Math.round((dy / d) * reach) / 2;
    const rot = Math.round(a + spin), rim = Math.round(a) + 90;
    const sc = Math.round((1 + o.p * 0.28) * 100) / 100;
    const key = `${tx},${ty},${rot},${rim},${sc}`;
    if (key === o.last) continue;
    o.last = key;
    o.light.style.transform = `translate(${tx}%, ${ty}%) rotate(${rot}deg) scale(${sc})`;
    o.rim.style.transform = `rotate(${rim}deg)`;
  }

  const moving = pressing || Math.abs(target.x - light.x) + Math.abs(target.y - light.y) > 0.5 || Math.abs(spin) > 0.2;
  if (moving) raf = requestAnimationFrame(frame);
}

/* ---------- inputs ---------- */
function onScroll() {
  const now = performance.now(), y = window.scrollY;
  const dt = Math.max(16, now - lastScrollT);
  // flicking the page swirls the refraction a little; it settles within ~300ms
  if (!reduced) spin = Math.max(-40, Math.min(40, spin + ((y - lastScrollY) / dt) * 6));
  lastScrollY = y; lastScrollT = now;
  kick();
}
function onPointer(e) {
  if (reduced) return;
  if (e.pointerType === "mouse" || e.buttons || e.type === "pointerdown") pointer = { x: e.clientX, y: e.clientY };
  kick();
}
function onPointerEnd(e) {
  if (e.pointerType !== "mouse" || e.type === "pointerleave") pointer = null;
  kick();
}
function onOrient(e) {
  if (reduced || e.gamma == null) return;
  // gamma: left/right tilt, beta: front/back (held upright is ~60deg)
  tilt = { x: e.gamma * TILT_PX, y: ((e.beta ?? 60) - 60) * TILT_PX };
  kick();
}
function onResize() { kick(); }

/* press: the orb gives a little (CSS) and its core blooms (frame loop) */
function press(e) {
  const el = e.currentTarget, o = parts.get(el);
  if (!o) return;
  el.classList.add("is-pressed");
  o.pt = 1;
  kick();
  const up = () => {
    el.classList.remove("is-pressed");
    o.pt = 0;
    kick();
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
  };
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
}

let started = false;
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  reduced = mq.matches;
  mq.addEventListener?.("change", (e) => { reduced = e.matches; kick(); });
  restTarget();
  light.x = target.x; light.y = target.y;
  lastScrollY = scrollY; lastScrollT = performance.now();

  io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      en.target.classList.toggle("is-live", en.isIntersecting);
      if (en.isIntersecting) live.add(en.target); else live.delete(en.target);
    }
    kick();
  }, { rootMargin: "80px" });

  const opts = { passive: true };
  // capture: also hears scrolling inside nested containers (sheets, phone frames)
  addEventListener("scroll", onScroll, { passive: true, capture: true });
  addEventListener("pointermove", onPointer, opts);
  addEventListener("pointerdown", onPointer, opts);
  addEventListener("pointerup", onPointerEnd, opts);
  addEventListener("pointercancel", onPointerEnd, opts);
  document.documentElement.addEventListener("pointerleave", onPointerEnd, opts);
  addEventListener("resize", onResize, opts);
  addEventListener("deviceorientation", onOrient, opts);
}

export const orbLight = {
  observe(el) {
    if (!el || all.has(el)) return;
    const light = el.querySelector(":scope > .v-orb__light"), rim = el.querySelector(":scope > .v-orb__rim");
    if (!light || !rim) return;
    start();
    all.add(el);
    parts.set(el, { light, rim, p: 0, pt: 0, last: "" });
    io.observe(el);
    el.addEventListener("pointerdown", press);
  },
  unobserve(el) {
    if (!el || !all.has(el)) return;
    all.delete(el); live.delete(el); parts.delete(el);
    io?.unobserve(el);
    el.removeEventListener("pointerdown", press);
  },
  scan(root = document) {
    root.querySelectorAll(".v-orb").forEach((el) => orbLight.observe(el));
  },
  /** iOS needs a tap before it will share motion. Returns true if tilt is on. */
  async enableTilt() {
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === "function") {
      try { return (await D.requestPermission()) === "granted"; } catch { return false; }
    }
    return !!D;
  },
};
