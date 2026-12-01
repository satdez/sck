import type { Metadata, Viewport } from "next";
import { CoinFavicon } from "@/components/coin-favicon";
import { EditorLoader } from "./loader";

export const metadata: Metadata = { title: "Editor · sck.bio" };

// Android: the page shrinks to the space above the keyboard, so the keyboard bar and sheets sit right on it.
// (iOS ignores this; the phone editor follows visualViewport there.)
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function EditorPage() {
  return (
    <>
      <CoinFavicon />
      <EditorLoader />
    </>
  );
}
