import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// every IPv4 this PC has right now (Wi-Fi, Ethernet, Tailscale), so a phone can load the dev server on
// whatever network you're on without editing this list. Hostnames only: no scheme, no port.
const lanHosts = Object.values(networkInterfaces()).flat()
  .filter((a) => a && a.family === "IPv4" && !a.internal).map((a) => a!.address);

const nextConfig: NextConfig = {
  // Live, SCK sits inside solo-dex.vercel.app at /sck (Solo's next.config forwards /sck/* here), so the Vercel
  // build gets that prefix. Local dev stays at the root of its own port (:3001).
  basePath: process.env.VERCEL ? "/sck" : undefined,
  // the same prefix for the few raw URLs Next doesn't prefix itself (history.replaceState, window.open)
  env: { NEXT_PUBLIC_BASE_PATH: process.env.VERCEL ? "/sck" : "" },
  cacheComponents: true,
  partialPrefetching: true,
  // no "N" badge: the comparison board frames these screens; compile/runtime errors still surface
  devIndicators: false,
  // Let other devices on the LAN load the dev server (HMR, dev assets).
  allowedDevOrigins: [...lanHosts, "192.168.1.189", "satish.tail6004d5.ts.net"],
  // Tailwind runs through postcss.config.mjs
};

export default nextConfig;
