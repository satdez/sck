// Cuts a Gemini sheet of glass orbs (or squircle tiles) on black into named transparent PNGs.
//
//   node scripts/icons/cut-orbs.mjs <sheet.png> <style> <sheet> [--grid 4x4] [--shape circle|squircle] [--size 512] [--out dir]
//   e.g. node scripts/icons/cut-orbs.mjs scripts/icons/in/orb-a.png orb a
//
// Glass has dark rims that a colour key would eat, so this doesn't key out the background. Each grid cell is
// cropped, the orb's bounding box is found (pixels brighter than the black background), and a clean
// anti-aliased circle (or superellipse) mask is cut at that box. Names come from manifest.json sheets, in reading order.
// Writes <out>/<name>.png (default public/icons/<style>/) and a review sheet at scripts/icons/out/<style>-<sheet>.png.
import sharp from "sharp";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  if (i < 0) return d;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const GRID = opt("grid", "4x4").split("x").map(Number);
const SHAPE = opt("shape", "circle");
const SIZE = Number(opt("size", 512));
const OUTOPT = opt("out", null);
const [file, style, sheet] = args;
const manifest = JSON.parse(readFileSync(new URL("./manifest.json", import.meta.url), "utf8"));
const names = manifest.sheets[sheet];
if (!file || !style || !names) {
  console.error(`usage: node scripts/icons/cut-orbs.mjs <sheet.png> <style> <${Object.keys(manifest.sheets).join("|")}> [--grid 4x4] [--shape circle|squircle]`);
  process.exit(1);
}
const [C, R] = GRID;
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const OUT = OUTOPT ? path.resolve(OUTOPT) : path.join(ROOT, "public", "icons", style);
mkdirSync(OUT, { recursive: true });
mkdirSync(path.join(ROOT, "scripts", "icons", "out"), { recursive: true });

const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const lum = (x, y) => {
  const i = (y * W + x) * 3;
  return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
};
// background level: median luminance of the image border
const b = [];
for (let x = 0; x < W; x += 2) b.push(lum(x, 0), lum(x, H - 1));
for (let y = 0; y < H; y += 2) b.push(lum(0, y), lum(W - 1, y));
b.sort((p, q) => p - q);
const T = b[b.length >> 1] + Number(opt("tol", 6));

function mask(n, s) {
  // anti-aliased circle (n = 2) or superellipse (n = 5, iOS-like squircle), s x s, 4x supersampled
  const m = Buffer.alloc(s * s);
  const r = s / 2;
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      let hit = 0;
      for (let sy = 0; sy < 4; sy++)
        for (let sx = 0; sx < 4; sx++) {
          const u = Math.abs((x + (sx + 0.5) / 4 - r) / r), v = Math.abs((y + (sy + 0.5) / 4 - r) / r);
          if (Math.pow(u, n) + Math.pow(v, n) <= 1) hit++;
        }
      m[y * s + x] = Math.round((hit / 16) * 255);
    }
  return m;
}
const M = mask(SHAPE === "squircle" ? 5 : 2, SIZE);

const tiles = [];
for (let r = 0; r < R; r++)
  for (let c = 0; c < C; c++) {
    const k = r * C + c;
    if (k >= names.length) break;
    const x0 = Math.round((c * W) / C), x1 = Math.round(((c + 1) * W) / C);
    const y0 = Math.round((r * H) / R), y1 = Math.round(((r + 1) * H) / R);
    // row/column brightness profiles: the orb spans where enough pixels in a row/column are lit
    const rows = [], cols = [];
    for (let y = y0; y < y1; y++) { let n = 0; for (let x = x0; x < x1; x++) if (lum(x, y) > T) n++; rows.push(n); }
    for (let x = x0; x < x1; x++) { let n = 0; for (let y = y0; y < y1; y++) if (lum(x, y) > T) n++; cols.push(n); }
    const span = (a, min) => { let s = a.findIndex((v) => v >= min), e = a.length - 1 - [...a].reverse().findIndex((v) => v >= min); return [s, e]; };
    const minRun = Math.max(3, Math.round((x1 - x0) * 0.04));
    let [ry0, ry1] = span(rows, minRun), [cx0, cx1] = span(cols, minRun);
    if (ry0 < 0 || cx0 < 0) { console.warn(`! ${names[k]}: nothing found in cell ${r + 1},${c + 1}`); continue; }
    // square box centred on the found extent
    const cx = x0 + (cx0 + cx1) / 2, cy = y0 + (ry0 + ry1) / 2;
    const d = Math.max(cx1 - cx0, ry1 - ry0) + 2;
    const left = Math.max(0, Math.round(cx - d / 2)), top = Math.max(0, Math.round(cy - d / 2));
    const side = Math.min(Math.round(d), W - left, H - top);
    const rgb = await sharp(file).removeAlpha().extract({ left, top, width: side, height: side }).resize(SIZE, SIZE).raw().toBuffer();
    const rgba = Buffer.alloc(SIZE * SIZE * 4);
    for (let i = 0; i < SIZE * SIZE; i++) {
      rgba[i * 4] = rgb[i * 3]; rgba[i * 4 + 1] = rgb[i * 3 + 1]; rgba[i * 4 + 2] = rgb[i * 3 + 2]; rgba[i * 4 + 3] = M[i];
    }
    const png = await sharp(rgba, { raw: { width: SIZE, height: SIZE, channels: 4 } }).png().toBuffer();
    await sharp(png).toFile(path.join(OUT, `${names[k]}.png`));
    tiles.push({ input: await sharp(png).resize(160, 160).toBuffer(), left: (k % C) * 180 + 10, top: Math.floor(k / C) * 180 + 10 });
    console.log(`✓ ${names[k]}`);
  }
await sharp({ create: { width: C * 180, height: R * 180, channels: 4, background: "#808080" } })
  .composite(tiles).png().toFile(path.join(ROOT, "scripts", "icons", "out", `${style}-${sheet}.png`));
console.log(`→ ${OUT}  (review: scripts/icons/out/${style}-${sheet}.png)`);
