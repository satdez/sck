import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Styles · Solo" };

export default function StylesLayout({ children }: { children: ReactNode }) {
  return children;
}
