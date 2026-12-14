"use client";

import { Toaster } from "sonner";
import { SPRINGY, useSkin } from "./solo/skins";

/**
 * Toasts for the whole app. Swipe away in any direction; short-lived. On phones they clear the bottom tab bar.
 * Spring: they drop out of the top like the Dynamic Island, as a black capsule (styles in globals.css).
 */
export function AppToaster() {
  const skin = useSkin().id;
  const spring = SPRINGY.has(skin);
  // Vivid's floating dock is 56px tall, 14px off the bottom: toasts sit 12px above it, not touching it
  const bottom = skin === "vivid" ? "calc(82px + env(safe-area-inset-bottom))" : "calc(72px + env(safe-area-inset-bottom))";
  return (
    <Toaster
      position={spring ? "top-center" : "bottom-center"}
      theme="system"
      richColors={false}
      duration={3000}
      gap={8}
      swipeDirections={["left", "right", "bottom", "top"]}
      offset={spring ? { top: "14px" } : undefined}
      mobileOffset={spring ? { top: "calc(8px + env(safe-area-inset-top))", left: "12px", right: "12px" } : { bottom, left: skin === "vivid" ? "20px" : "16px", right: skin === "vivid" ? "20px" : "16px" }}
      toastOptions={{ className: "font-sans" }}
    />
  );
}
