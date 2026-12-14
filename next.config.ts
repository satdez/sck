import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// every IPv4 this PC has right now (Wi-Fi, Ethernet, Tailscale), so a phone can load the dev server on
// whatever network you're on without editing this list. Hostnames only: no scheme, no port.
const lanHosts = Object.values(networkInterfaces()).flat()
  .filter((a) => a && a.family === "IPv4" && !a.internal).map((a) => a!.address);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // no "N" badge: the comparison board frames these screens; compile/runtime errors still surface
  devIndicators: false,
  // Let other devices on the LAN load the dev server (HMR, dev assets).
  allowedDevOrigins: [...lanHosts, "192.168.1.189", "satish.tail6004d5.ts.net"],
  // Tailwind runs through postcss.config.mjs
};

export default nextConfig;
