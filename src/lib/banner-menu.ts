"use client";
import { BANNERS, getBanner, setBanner } from "./sck-banner";

/**
 * Banner experiment, laptop: right-click anywhere for the banner list (Shift + right-click gives the browser's menu).
 * Same as the shake sheet's "Banner". Temporary, like lib/sck-banner.ts. Solo has the same menu (apps/solo/src/lib/banner.ts).
 */
export function mountBannerMenu() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  let menu: HTMLDivElement | null = null;
  const close = () => { menu?.remove(); menu = null; };
  const open = (e: MouseEvent) => {
    if (e.shiftKey) return;
    e.preventDefault();
    close();
    menu = document.createElement("div");
    menu.className = "bn-menu";
    menu.setAttribute("role", "menu");
    const now = getBanner();
    const p = document.createElement("p");
    p.textContent = "Banner";
    menu.append(p);
    for (const b of BANNERS) {
      const btn = document.createElement("button");
      btn.setAttribute("role", "menuitemradio");
      btn.setAttribute("aria-checked", String(b.id === now));
      btn.textContent = b.label;
      if (b.id === now) { const t = document.createElement("b"); t.textContent = "✓"; btn.append(t); }
      btn.onclick = () => { setBanner(b.id); close(); };
      menu.append(btn);
    }
    document.body.append(menu);
    const r = menu.getBoundingClientRect();
    menu.style.left = `${Math.min(e.clientX, innerWidth - r.width - 8)}px`;
    menu.style.top = `${Math.min(e.clientY, innerHeight - r.height - 8)}px`;
  };
  const away = (e: Event) => { if (menu && !menu.contains(e.target as Node)) close(); };
  const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
  window.addEventListener("contextmenu", open);
  window.addEventListener("pointerdown", away, true);
  window.addEventListener("keydown", esc);
  window.addEventListener("blur", close);
  return () => { close(); window.removeEventListener("contextmenu", open); window.removeEventListener("pointerdown", away, true); window.removeEventListener("keydown", esc); window.removeEventListener("blur", close); };
}
