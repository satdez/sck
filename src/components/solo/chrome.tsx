"use client";

import { useEffect } from "react";
import { toneById, toneTokens, UI_FONTS } from "../editor/prefs";
import { loadUiPrefs } from "../editor/use-ui-prefs";
import { paletteById, skinTokens } from "./skins";

const ATTRS = ["data-ui-skin", "data-ui-dark", "data-ui-button", "data-ui-density", "data-ui-motion", "data-ui-canvas", "data-ui-corner", "data-ui-art", "data-ui-objects", "data-ui-dbtn", "data-theme", "data-mode", "data-brand"] as const;

/**
 * Applies the editor's chrome preferences (tone, corners, font, button style, density,
 * motion) to the whole Solo app, so /kit, /inbox, /brand and /admin look and feel exactly
 * like /editor. Set on <html> so sheets rendered in portals pick them up too.
 * Set them on the Solo Preferences page (opened from the role dial); the editor reads the same saved prefs.
 */
export function ChromePrefs() {
  // phones: while a text field has focus the keyboard is up, so mark <html> and let CSS clear the chrome away
  useEffect(() => {
    const root = document.documentElement;
    const isField = (el: Element | null) => !!el && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && !["checkbox", "radio", "button", "submit", "range", "file"].includes((el as HTMLInputElement).type)));
    let t: ReturnType<typeof setTimeout>;
    const sync = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (isField(document.activeElement) && window.matchMedia("(pointer: coarse)").matches) root.setAttribute("data-kb", "");
        else root.removeAttribute("data-kb");
      }, 30);
    };
    document.addEventListener("focusin", sync);
    document.addEventListener("focusout", sync);
    // the keyboard only shrinks the *visual* viewport (dvh stays full height and the browser scrolls
    // the page up to reveal the field), so publish its real size and offset for the chat to pin to
    const vv = window.visualViewport;
    const track = () => {
      if (!vv) return;
      root.style.setProperty("--vvh", `${vv.height}px`);
      root.style.setProperty("--vvt", `${vv.offsetTop}px`);
    };
    track();
    vv?.addEventListener("resize", track);
    vv?.addEventListener("scroll", track);
    return () => {
      clearTimeout(t);
      document.removeEventListener("focusin", sync);
      document.removeEventListener("focusout", sync);
      vv?.removeEventListener("resize", track);
      vv?.removeEventListener("scroll", track);
      root.style.removeProperty("--vvh");
      root.style.removeProperty("--vvt");
      root.removeAttribute("data-kb");
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    let keys: string[] = [];

    const apply = () => {
      const p = loadUiPrefs();
      const dark = p.mode === "system" ? mq.matches : p.mode === "dark";
      const r = Number(p.corner);
      const vars: Record<string, string> = {
        ...toneTokens(toneById(p.tone), dark, p.accent),
        "--ui-r": `${r}px`,
        "--ui-r-s": `${Math.max(3, r - 4)}px`,
        "--ui-r-l": `${r + 6}px`,
        "--ui-font": UI_FONTS.find((f) => f.id === p.font)?.css ?? "",
        // the app theme's own tokens win over the tone's (bg, ink, radii, heading face…)
        ...skinTokens(p.skin, dark, p.palette, toneTokens(toneById(p.tone), dark, p.accent)),
      };
      keys.forEach((k) => root.style.removeProperty(k));
      keys = Object.keys(vars);
      keys.forEach((k) => root.style.setProperty(k, vars[k]));
      root.style.colorScheme = dark ? "dark" : "light";
      root.classList.add("ed");
      root.setAttribute("data-ui-skin", p.skin);
      // Vivid runs on vivid.css, which switches on with data-theme="vivid" + data-mode (+ data-brand for the hue)
      if (p.skin === "vivid") {
        root.setAttribute("data-theme", "vivid");
        root.setAttribute("data-mode", dark ? "dark" : "light");
        root.setAttribute("data-brand", paletteById(p.skin, p.palette).id);
      } else {
        root.removeAttribute("data-theme");
        root.removeAttribute("data-mode");
        root.removeAttribute("data-brand");
      }
      root.setAttribute("data-ui-dark", String(dark));
      root.setAttribute("data-ui-button", p.button);
      root.setAttribute("data-ui-dbtn", p.debitButton);
      root.setAttribute("data-ui-density", p.density);
      root.setAttribute("data-ui-motion", p.motion);
      root.setAttribute("data-ui-canvas", p.canvas);
      root.setAttribute("data-ui-corner", p.corner);
      root.setAttribute("data-ui-art", p.art);
      // 3D objects instead of line icons: Debit and Spring always (Spring with its own Glass set), others when picked in Preferences
      root.setAttribute("data-ui-objects", p.skin === "debit" || p.skin === "spring" || p.skin === "butter" || p.objIcons === "on" ? "on" : "off");
    };

    apply();
    const onStorage = (e: StorageEvent) => e.key?.startsWith("sck.ui") && apply();
    mq.addEventListener("change", apply);
    window.addEventListener("storage", onStorage);
    // same-tab changes from the Preferences page
    window.addEventListener("sck-ui-prefs", apply);
    return () => {
      mq.removeEventListener("change", apply);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("sck-ui-prefs", apply);
      keys.forEach((k) => root.style.removeProperty(k));
      root.style.colorScheme = "";
      root.classList.remove("ed");
      ATTRS.forEach((a) => root.removeAttribute(a));
    };
  }, []);
  return null;
}
