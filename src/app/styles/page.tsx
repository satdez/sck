"use client";

import dynamic from "next/dynamic";

/** /styles: every app theme as a live phone, side by side. Browser-only: it reads and seeds saved prefs. */
const StylesBoard = dynamic(() => import("./styles-board"), { ssr: false });

export default function StylesPage() {
  return <StylesBoard />;
}
