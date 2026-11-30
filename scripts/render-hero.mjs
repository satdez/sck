// Renders the landing page's phone images from the live /hero-render page.
// Usage (dev server running on :3000):  node scripts/render-hero.mjs
// Needs Chrome or Edge installed. Writes public/hero/phone-{left,center,right}.webp (2x, 760×1440, transparent).
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";

const browsers = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];
const browser = browsers.find((b) => existsSync(b));
if (!browser) throw new Error("No Chrome/Edge found");

const url = process.env.HERO_URL ?? "http://localhost:3000/hero-render?bg=none";

// The avatar/banner host sometimes refuses headless Chrome, so render from local copies.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const sample = readFileSync("src/lib/sample.ts", "utf8");
const pick = (re) => sample.match(re)?.[1];
const assets = {
  "avatar.jpg": pick(/avatar:\s*"([^"]+)"/),
  "banner.jpg": pick(/banner:[\s\S]*?url:\s*"([^"]+)"/),
};
const localDir = path.resolve("public/_render");
mkdirSync(localDir, { recursive: true });
for (const [name, src] of Object.entries(assets)) {
  if (!src) throw new Error(`couldn't find ${name} url in sample.ts`);
  if (src.startsWith("/")) {
    // already a local public/ asset
    writeFileSync(path.join(localDir, name), readFileSync(path.join("public", src)));
    continue;
  }
  const res = await fetch(src);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  writeFileSync(path.join(localDir, name), Buffer.from(await res.arrayBuffer()));
}
const dir = mkdtempSync(path.join(tmpdir(), "hero-"));
// one image per phone, so the landing can move each on its own (parallax). Side phones are fanned in CSS.
const PHONES = { left: "golden", center: "afterglow", right: "acid" };
mkdirSync(path.resolve("public/hero"), { recursive: true });
for (const [slot, preset] of Object.entries(PHONES)) {
  const png = path.join(dir, `${slot}.png`);
  execFileSync(
    browser,
    [
      "--headless=new",
      "--hide-scrollbars",
      "--default-background-color=00000000", // transparent: the landing sky shows through
      "--disable-gpu",
      `--user-data-dir=${path.join(dir, "profile")}`,
      "--window-size=380,720",
      "--force-device-scale-factor=2",
      "--virtual-time-budget=25000", // let fonts and remote images load
      "--run-all-compositor-stages-before-draw",
      `--screenshot=${png}`,
      `${url}&phone=${preset}`,
    ],
    { stdio: "inherit" },
  );
  const out = path.resolve(`public/hero/phone-${slot}.webp`);
  const info = await sharp(png).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(out);
  console.log(`wrote ${out} (${info.width}×${info.height}, ${Math.round(info.size / 1024)} KB)`);
}
rmSync(dir, { recursive: true, force: true });
rmSync(localDir, { recursive: true, force: true });
