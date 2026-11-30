import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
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
        {/* swipe away in any direction; short-lived; on phones it clears the bottom tab bar */}
        <Toaster
          position="bottom-center"
          theme="system"
          richColors={false}
          duration={3000}
          swipeDirections={["left", "right", "bottom", "top"]}
          mobileOffset={{ bottom: "calc(72px + env(safe-area-inset-bottom))", left: "16px", right: "16px" }}
          toastOptions={{ className: "font-sans" }}
        />
      </body>
    </html>
  );
}
