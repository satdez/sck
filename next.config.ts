import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Let other devices on the LAN load the dev server (HMR, dev assets).
  // Matched on hostname only: no scheme, no port. Update if the PC's IP changes.
  allowedDevOrigins: ["192.168.1.189", "100.75.164.106"],
  // Tailwind runs through postcss.config.mjs
};

export default nextConfig;
