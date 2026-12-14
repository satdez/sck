// Cuts a generated icon sheet into named transparent PNGs.
//
//   node scripts/icons/slice.mjs <sheet.png> <style> <sheet> [--tol 28] [--gap 0.03] [--size 512] [--holes a,b|all] [--out dir]
//   e.g. node scripts/icons/slice.mjs scripts/icons/in/gloss-a.png gloss a
//
// <style> and <sheet> come from manifest.json (styles: flat gloss clay neon jade spot candy pop lime brand3d brandspot · sheets: a b).
// Writes public/icons/<style>/<name>.png and a review sheet scripts/icons/out/<style>-<sheet>.png.
//
// How: the background is the median colour of the image border. A flood fill from the border marks every
// connected pixel within --tol of it as background (so light areas *inside* an icon survive). What's left is
// split into connected pieces; pieces close together merge into one icon (sparkles, steam), specks and the
// generator's corner watermark are dropped, then icons are read row by row, left to right, and named in that order.
import sharp from "sharp";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? Number(args[i + 1]) : d;
};
const [file, style, sheet] = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
// --holes takes a list of icon names (see the holes note below)
const manifest = JSON.parse(readFileSync(new URL("./manifest.json", import.meta.url), "utf8"));
if (!file || !manifest.styles[style] || !manifest.sheets[sheet]) {
  console.error(`usage: node scripts/icons/slice.mjs <sheet.png> <${Object.keys(manifest.styles).join("|")}> <${Object.keys(manifest.sheets).join("|")}> [--tol 28] [--size 512]`);
  process.exit(1);
}
const names = manifest.sheets[sheet];
const TOL = flag("tol", 28);
const SIZE = flag("size", 512);

const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const N = W * H;

/* background colour: per-channel median of the border pixels */
const border = [];
for (let x = 0; x < W; x++) border.push(x, (H - 1) * W + x);
for (let y = 0; y < H; y++) border.push(y * W, y * W + W - 1);
const med = (c) => {
  const v = border.map((i) => data[i * 4 + c]).sort((a, b) => a - b);
  return v[v.length >> 1];
};
const BG = [med(0), med(1), med(2)];
const dist = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const r = data[i * 4] - BG[0], g = data[i * 4 + 1] - BG[1], b = data[i * 4 + 2] - BG[2];
  dist[i] = Math.sqrt(r * r + g * g + b * b);
}

/* flood fill the background from the border */
const isBg = new Uint8Array(N);
const stack = new Int32Array(N);
let sp = 0;
for (const i of border) if (!isBg[i] && dist[i] < TOL) { isBg[i] = 1; stack[sp++] = i; }
while (sp) {
  const i = stack[--sp];
  const x = i % W;
  const nb = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W];
  for (const j of nb) if (j >= 0 && j < N && !isBg[j] && dist[j] < TOL) { isBg[j] = 1; stack[sp++] = j; }
}

/* holes: background-coloured areas enclosed by an icon (the inside of a chain link, a bag handle). Found here,
   punched later only for the icons named in --holes (or all of them with --holes all), because a white surface
   *on* an object (a page, an envelope) looks exactly like a hole. Candidates are listed after the run. */
const HOLE_TOL = Math.min(TOL, 12);
const holeOf = new Int32Array(N).fill(-1);
const holes = [];
for (let s0 = 0; s0 < N; s0++) {
  if (isBg[s0] || holeOf[s0] >= 0 || dist[s0] >= HOLE_TOL) continue;
  const h = { px: [], x0: W, y0: H, x1: 0, y1: 0 };
  holeOf[s0] = holes.length;
  stack[0] = s0;
  sp = 1;
  while (sp) {
    const i = stack[--sp];
    const x = i % W, y = (i / W) | 0;
    h.px.push(i);
    if (x < h.x0) h.x0 = x;
    if (x > h.x1) h.x1 = x;
    if (y < h.y0) h.y0 = y;
    if (y > h.y1) h.y1 = y;
    const nb = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W];
    for (const j of nb) if (j >= 0 && j < N && !isBg[j] && holeOf[j] < 0 && dist[j] < HOLE_TOL) { holeOf[j] = holes.length; stack[sp++] = j; }
  }
  holes.push(h);
}
const bigHoles = holes.filter((h) => h.px.length >= N * 0.00005);
const holeArg = args.includes("--holes") ? String(args[args.indexOf("--holes") + 1]) : "";
const punch = new Set(holeArg.split(",").filter(Boolean));

/* connected pieces of foreground (8-neighbour) */
const label = new Int32Array(N).fill(-1);
const pieces = [];
for (let s = 0; s < N; s++) {
  if (isBg[s] || label[s] >= 0) continue;
  const id = pieces.length;
  const p = { x0: W, y0: H, x1: 0, y1: 0, area: 0 };
  label[s] = id;
  stack[0] = s;
  sp = 1;
  while (sp) {
    const i = stack[--sp];
    const x = i % W, y = (i / W) | 0;
    p.area++;
    if (x < p.x0) p.x0 = x;
    if (x > p.x1) p.x1 = x;
    if (y < p.y0) p.y0 = y;
    if (y > p.y1) p.y1 = y;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (!isBg[j] && label[j] < 0) { label[j] = id; stack[sp++] = j; }
      }
  }
  pieces.push(p);
}

/* merge pieces that sit close together into one icon */
const GAP = Math.round(Math.min(W, H) * flag("gap", 0.03));
const groupOf = pieces.map((_, i) => i);
const find = (i) => (groupOf[i] === i ? i : (groupOf[i] = find(groupOf[i])));
// Gemini stamps a small sparkle in the bottom-right corner; drop it before merging so it can't join the last icon
const isMark = (p) => p.x0 > W * 0.9 && p.y0 > H * 0.9 && p.area < N * 0.002;
const marks = pieces.filter(isMark).length;
const real = pieces.map((p, i) => ({ ...p, i })).filter((p) => p.area > 12 && !isMark(p));
let merged = true;
const boxes = new Map(real.map((p) => [p.i, { ...p }]));
while (merged) {
  merged = false;
  const keys = [...boxes.keys()];
  outer: for (let a = 0; a < keys.length; a++)
    for (let b = a + 1; b < keys.length; b++) {
      const A = boxes.get(keys[a]), B = boxes.get(keys[b]);
      if (A.x0 - GAP <= B.x1 && B.x0 - GAP <= A.x1 && A.y0 - GAP <= B.y1 && B.y0 - GAP <= A.y1) {
        boxes.set(keys[a], { x0: Math.min(A.x0, B.x0), y0: Math.min(A.y0, B.y0), x1: Math.max(A.x1, B.x1), y1: Math.max(A.y1, B.y1), area: A.area + B.area, i: keys[a] });
        groupOf[find(keys[b])] = find(keys[a]);
        boxes.delete(keys[b]);
        merged = true;
        break outer;
      }
    }
}
let groups = [...boxes.values()];
const medArea = [...groups].sort((a, b) => a.area - b.area)[groups.length >> 1]?.area ?? 0;
const dropped = groups.filter((g) => g.area < medArea * 0.12);
groups = groups.filter((g) => g.area >= medArea * 0.12);

/* reading order: rows by vertical centre, then left to right */
const medH = [...groups].map((g) => g.y1 - g.y0).sort((a, b) => a - b)[groups.length >> 1] ?? 1;
groups.sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1));
const rows = [];
for (const g of groups) {
  const cy = (g.y0 + g.y1) / 2;
  const row = rows.at(-1);
  if (row && Math.abs(cy - row.cy) < medH * 0.5) { row.items.push(g); row.cy = row.items.reduce((n, x) => n + (x.y0 + x.y1) / 2, 0) / row.items.length; }
  else rows.push({ cy, items: [g] });
}
const ordered = rows.flatMap((r) => r.items.sort((a, b) => a.x0 - b.x0));

console.log(`background ${"#" + BG.map((c) => c.toString(16).padStart(2, "0")).join("")} · ${ordered.length} icons in ${rows.length} rows (${rows.map((r) => r.items.length).join("+")}) · dropped ${dropped.length} specks${marks ? ` and ${marks} corner watermark` : ""}`);
if (ordered.length !== names.length) console.warn(`! expected ${names.length} icons, found ${ordered.length}. Extra ones are saved as extra-N.png; check the review sheet, or re-run with a different --tol.`);

/* punch the holes asked for, and list the candidates */
const holeReport = [];
for (const h of bigHoles) {
  const cx = (h.x0 + h.x1) / 2, cy = (h.y0 + h.y1) / 2;
  const k = ordered.findIndex((g) => cx >= g.x0 && cx <= g.x1 && cy >= g.y0 && cy <= g.y1);
  if (k < 0) continue;
  const name = names[k] ?? `extra-${k - names.length + 1}`;
  holeReport.push(name);
  if (punch.has("all") || punch.has(name)) for (const i of h.px) isBg[i] = 1;
}
if (holeReport.length) {
  const count = holeReport.reduce((m, n) => ((m[n] = (m[n] ?? 0) + 1), m), {});
  console.log(`enclosed background-coloured areas: ${Object.entries(count).map(([n, c]) => `${n}(${c})`).join(", ")}${punch.size ? ` · punched: ${[...punch].join(",")}` : " · punch real holes with --holes name1,name2"}`);
}

/* cut each icon: background → transparent, a feathered edge with the background colour removed from it */
// --out <dir> writes somewhere else (another app's public/icons/<style>)
const outArg = args.includes("--out") ? String(args[args.indexOf("--out") + 1]) : "";
const outDir = outArg ? path.resolve(outArg) : path.resolve("public/icons", style);
const reviewDir = path.resolve("scripts/icons/out");
mkdirSync(outDir, { recursive: true });
mkdirSync(reviewDir, { recursive: true });
const TOL2 = TOL * 2.6;
const PAD = Math.round(GAP * 0.6);
const tiles = [];

for (const [k, g] of ordered.entries()) {
  const name = names[k] ?? `extra-${k - names.length + 1}`;
  const root = find(g.i);
  const x0 = Math.max(0, g.x0 - PAD), y0 = Math.max(0, g.y0 - PAD);
  const x1 = Math.min(W - 1, g.x1 + PAD), y1 = Math.min(H - 1, g.y1 + PAD);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y0 + y) * W + (x0 + x);
      const o = (y * w + x) * 4;
      const mine = !isBg[i] && label[i] >= 0 && find(label[i]) === root;
      if (!mine) continue; // background, a neighbour's bits, or a dropped speck
      let a = 1;
      const gx = x0 + x;
      const edge = (gx > 0 && isBg[i - 1]) || (gx < W - 1 && isBg[i + 1]) || isBg[i - W] || isBg[i + W];
      if (edge && dist[i] < TOL2) a = Math.max(0.15, (dist[i] - TOL) / (TOL2 - TOL));
      for (let c = 0; c < 3; c++) out[o + c] = Math.max(0, Math.min(255, Math.round((data[i * 4 + c] - BG[c] * (1 - a)) / a)));
      out[o + 3] = Math.round(a * 255);
    }
  const inner = Math.round(SIZE * 0.88);
  const icon = await sharp(out, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 1 }).resize(inner, inner, { fit: "inside" }).png().toBuffer();
  const meta = await sharp(icon).metadata();
  const png = await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: icon, left: Math.round((SIZE - meta.width) / 2), top: Math.round((SIZE - meta.height) / 2) }])
    .png({ compressionLevel: 9 })
    .toBuffer();
  await sharp(png).toFile(path.join(outDir, `${name}.png`));
  tiles.push({ name, png });
}

/* review sheet: every cutout on a checkerboard with its name, so leaks and wrong names are easy to spot */
const T = 220, COLS = 4;
const R = Math.ceil(tiles.length / COLS);
const checker = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${T}"><defs><pattern id="c" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#fff"/><rect width="10" height="10" fill="#e6e6e6"/><rect x="10" y="10" width="10" height="10" fill="#e6e6e6"/></pattern></defs><rect width="${T}" height="${T}" fill="url(#c)"/></svg>`,
);
const comps = [];
for (const [k, t] of tiles.entries()) {
  const left = (k % COLS) * T, top = Math.floor(k / COLS) * T;
  comps.push({ input: checker, left, top });
  comps.push({ input: await sharp(t.png).resize(T - 50, T - 50).toBuffer(), left: left + 25, top: top + 6 });
  comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="24"><text x="${T / 2}" y="17" font-family="Arial" font-size="14" text-anchor="middle" fill="#111">${t.name}</text></svg>`), left, top: top + T - 26 });
}
const review = path.join(reviewDir, `${style}-${sheet}.png`);
await sharp({ create: { width: COLS * T, height: R * T, channels: 4, background: "#ffffff" } }).composite(comps).png().toFile(review);
console.log(`saved ${tiles.length} icons to ${path.relative(process.cwd(), outDir)} · review: ${path.relative(process.cwd(), review)}`);
