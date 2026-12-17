"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { readSolo, resetDemo, setRole } from "@/lib/solo/store";
import type { Role } from "@/lib/solo/types";
import { mountAppSwitcher } from "@/vivid/app-switcher.js";
import { normalizePrefs, prefsKey } from "@/components/editor/prefs";
import { LOOKS, SKINS, setUiMode, skinById } from "@/components/solo/skins";
import { BANNERS, getBanner, setBanner } from "@/lib/sck-banner";
import { mountBannerMenu } from "@/lib/banner-menu";

// Shake (HTTPS), three-finger tap or the ` key opens a sheet to jump between the lab apps
// and to pick SCK's theme (the same list as Preferences › Theme) and light / dark.
// It also carries the role dial's controls (play as Creator / Brand / Solo admin, Preferences, Reset demo),
// so on phones the floating dial is hidden (globals.css, "phones: lab controls live in the sheet").

/** Same as picking a theme in Preferences: the theme brings its own prefs (mode, type, corners, icons). */
function setSkin(id: string) {
  const s = skinById(id);
  try {
    const stored = normalizePrefs(JSON.parse(localStorage.getItem(prefsKey()) ?? "null") ?? {});
    localStorage.setItem(prefsKey(), JSON.stringify({ ...stored, ...s.prefs, skin: s.id, palette: "" }));
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event("sck-ui-prefs"));
}

/** A ?skin= / ?mode= link outranks what's saved, so drop it before saving a new pick (or the pick wouldn't show). */
function dropLinkPrefs() {
  const u = new URL(location.href);
  if (!u.searchParams.has("skin") && !u.searchParams.has("mode")) return;
  u.searchParams.delete("skin");
  u.searchParams.delete("mode");
  history.replaceState(history.state, "", u);
}

const ROLES: { role: Role; label: string }[] = [
  { role: "creator", label: "Creator" },
  { role: "brand", label: "Brand" },
  { role: "admin", label: "Admin" },
];
// same rules as the role dial (components/solo/role-switch.tsx)
const roleFor = (path: string): Role => (path.startsWith("/brand") ? "brand" : path.startsWith("/admin") ? "admin" : "creator");
const homeFor = (role: Role) => (role === "brand" ? "/brand" : role === "admin" ? "/admin" : readSolo().open.creator ? "/inbox" : "/kit");

export function AppSwitcher() {
  const router = useRouter();
  const path = usePathname();
  const nav = useRef({ router, path });
  nav.current = { router, path };
  useEffect(
    () =>
      mountAppSwitcher({
        current: "sck",
        theme: {
          looks: LOOKS,
          get: () => {
            const d = document.documentElement.dataset;
            return { look: d.uiSkin ?? SKINS[0].id, mode: d.uiDark === "true" ? "dark" : "light" };
          },
          set: ({ look, mode }) => {
            dropLinkPrefs();
            if (look) setSkin(look);
            if (mode) setUiMode(mode as "light" | "dark");
          },
        },
        extra: () => {
          const { router, path } = nav.current;
          const role = roleFor(path);
          return [
            {
              title: "Play as",
              before: true,
              items: ROLES.map((r) => ({
                label: r.label,
                on: r.role === role,
                close: true,
                onPick: () => {
                  if (r.role === role) return;
                  setRole(r.role);
                  router.push(homeFor(r.role));
                },
              })),
            },
            // temporary, while we pick the Home banner (lib/sck-banner.ts): switches it live behind the open sheet
            {
              title: "Banner",
              items: BANNERS.map((b) => ({ label: b.label, on: b.id === getBanner(), onPick: () => setBanner(b.id) })),
            },
            {
              title: "Tools",
              items: [
                { label: "Preferences", close: true, onPick: () => router.push("/preferences") },
                {
                  label: "Reset demo",
                  close: true,
                  onPick: () => {
                    resetDemo();
                    router.push("/kit");
                  },
                },
              ],
            },
          ];
        },
      }),
    [],
  );
  useEffect(() => mountBannerMenu(), []);
  return null;
}
