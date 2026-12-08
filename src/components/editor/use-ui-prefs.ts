"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import {
  DEFAULT_PREFS,
  normalizePrefs,
  prefsFromSearch,
  prefsKey,
  isStyleFrame,
  prefsToSearch,
  toneById,
  toneTokens,
  UI_FONTS,
  type UiPrefs,
} from "./prefs";
import { skinById, skinTokens } from "../solo/skins";

const FONT_MIGRATED = "sck.ui.font-inter";
const DEBIT_MIGRATED = "sck.ui.skin-debit";
/**
 * Bump this when a theme's default object set changes: every device that saved prefs before then is moved onto its
 * theme's current set once, on its next visit (2026-12-08: Clay became Debit's set). Picking afterwards sticks.
 */
const OBJECTS_DEFAULTS = { key: "sck.ui.objects-defaults", version: "2026-12-08-clay" };

function subscribeDark(cb: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

export function loadUiPrefs(): UiPrefs {
  let stored: Partial<UiPrefs> | null = null;
  try {
    stored = JSON.parse(localStorage.getItem(prefsKey()) ?? "null");
  } catch {
    /* storage blocked */
  }
  if (isStyleFrame()) return normalizePrefs(stored ?? {});
  // One-time migration: Geist used to be the default and got saved with everything else.
  // Inter (with Gilroy headings) is the default now; keep Geist only for the Vercel desk (koyla tone).
  try {
    if (stored?.font === "geist" && stored.tone !== "koyla" && !localStorage.getItem(FONT_MIGRATED)) {
      stored = { ...stored, font: "inter" };
      localStorage.setItem(prefsKey(), JSON.stringify(stored)); // persist now: dev StrictMode calls load() twice
    }
    localStorage.setItem(FONT_MIGRATED, "1");
  } catch {
    /* storage blocked */
  }
  // One-time migration: Debit, with Lucide icons and Clay objects, became the default. Everyone who saved
  // something else moves to it once (with Debit's own palette); picking in Preferences afterwards sticks.
  try {
    if (!localStorage.getItem(DEBIT_MIGRATED)) {
      if (stored) {
        stored = { ...stored, skin: "debit", palette: "", icons: "lucide", objects: "clay" };
        localStorage.setItem(prefsKey(), JSON.stringify(stored));
      }
      localStorage.setItem(DEBIT_MIGRATED, "1");
    }
  } catch {
    /* storage blocked */
  }
  try {
    if (localStorage.getItem(OBJECTS_DEFAULTS.key) !== OBJECTS_DEFAULTS.version) {
      if (stored) {
        const objects = skinById(normalizePrefs(stored).skin).prefs.objects;
        if (objects) {
          stored = { ...stored, objects };
          localStorage.setItem(prefsKey(), JSON.stringify(stored));
          // parts that read storage themselves (useObjects) repaint once this render is done
          queueMicrotask(() => window.dispatchEvent(new Event("sck-ui-prefs")));
        }
      }
      localStorage.setItem(OBJECTS_DEFAULTS.key, OBJECTS_DEFAULTS.version);
    }
  } catch {
    /* storage blocked */
  }
  // a shared mix link wins over what's saved, so teammates see exactly the same setup
  const fromLink = prefsFromSearch(window.location.search);
  return normalizePrefs({ ...stored, ...fromLink });
}

export function useUiPrefs() {
  const [prefs, setState] = useState<UiPrefs>(loadUiPrefs);
  const systemDark = useSyncExternalStore(subscribeDark, getDark, () => false);
  const dark = prefs.mode === "system" ? systemDark : prefs.mode === "dark";

  useEffect(() => {
    try {
      const json = JSON.stringify(prefs);
      // only when it changed: a page that loaded earlier must never write its old look back over a newer one
      if (localStorage.getItem(prefsKey()) !== json) localStorage.setItem(prefsKey(), json);
    } catch {
      /* storage blocked: prefs last for this visit only */
    }
  }, [prefs]);

  // follow Preferences live: another tab (storage event) or this tab (sck-ui-prefs, sent by the Preferences page)
  useEffect(() => {
    const reload = () => {
      let next: UiPrefs;
      try {
        next = normalizePrefs(JSON.parse(localStorage.getItem(prefsKey()) ?? "null") ?? {});
      } catch {
        return;
      }
      setState((p) => (JSON.stringify(p) === JSON.stringify(next) ? p : next));
    };
    const onStorage = (e: StorageEvent) => e.key === prefsKey() && reload();
    window.addEventListener("storage", onStorage);
    window.addEventListener("sck-ui-prefs", reload);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("sck-ui-prefs", reload);
    };
  }, []);

  const set = useCallback(<K extends keyof UiPrefs>(k: K, v: UiPrefs[K]) => setState((p) => ({ ...p, [k]: v })), []);
  const patch = useCallback((v: Partial<UiPrefs>) => setState((p) => ({ ...p, ...v })), []);
  const reset = useCallback(() => setState(DEFAULT_PREFS), []);

  const shareUrl = useCallback(() => {
    const u = new URL(window.location.href);
    [...u.searchParams.keys()].filter((k) => k.startsWith("ui.")).forEach((k) => u.searchParams.delete(k));
    const q = prefsToSearch(prefs);
    return `${u.origin}${u.pathname}${q ? `?${q}` : ""}`;
  }, [prefs]);

  const rootProps = useMemo(() => {
    const r = Number(prefs.corner);
    const style = {
      ...toneTokens(toneById(prefs.tone), dark, prefs.accent),
      "--ui-r": `${r}px`,
      "--ui-r-s": `${Math.max(3, r - 4)}px`,
      "--ui-r-l": `${r + 6}px`,
      "--ui-font": UI_FONTS.find((f) => f.id === prefs.font)?.css,
      // the app theme's tokens (bg, ink, radii, heading/display faces), same as ChromePrefs applies in the Solo app
      ...skinTokens(prefs.skin, dark, prefs.palette, toneTokens(toneById(prefs.tone), dark, prefs.accent)),
      colorScheme: dark ? "dark" : "light",
    } as CSSProperties;
    return {
      style,
      "data-ui-skin": prefs.skin,
      "data-ui-dark": dark ? "true" : "false",
      "data-ui-button": prefs.button,
      "data-ui-dbtn": prefs.debitButton,
      "data-ui-density": prefs.density,
      "data-ui-motion": prefs.motion,
      "data-ui-canvas": prefs.canvas,
      "data-ui-corner": prefs.corner,
      "data-ui-objects": prefs.skin === "debit" || prefs.skin === "spring" || prefs.skin === "butter" || prefs.objIcons === "on" ? "on" : "off",
    };
  }, [prefs, dark]);

  return { prefs, set, patch, reset, dark, rootProps, shareUrl };
}

export type UiPrefsApi = ReturnType<typeof useUiPrefs>;
