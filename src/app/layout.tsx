import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { AppToaster } from "@/components/app-toaster";
import { AppSwitcher } from "@/components/app-switcher";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "sck.bio: your creator portfolio",
  description: "Build a portfolio brands trust. Get a link like you.sck.bio for your bio.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full">
        {children}
        <AppToaster />
        {/* reads the URL (usePathname), so it streams in after prerender instead of blocking routes like /[slug]/shop */}
        <Suspense fallback={null}>
          <AppSwitcher />
        </Suspense>
      </body>
    </html>
  );
}
