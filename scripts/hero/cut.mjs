// Cuts a generated hero illustration (one group on a flat background) into a transparent, tightly cropped WebP.
//
//   node scripts/hero/cut.mjs <in.png> <out.webp> [--tol 26] [--height 720]
//   e.g. node scripts/hero/cut.mjs scripts/hero/in/flat.png public/hero-bio/flat.webp
//
// How: the background is the median colour of the image border. A flood fill from the border marks every connected
// pixel within --tol of it as background (light areas *inside* the art survive). Edge pixels next to the background get
// a soft alpha from their colour distance and are un-mixed from the grey, so there is no grey halo. Small pieces are
// dropped, and so is anything sitting only in the bottom-right corner (Gemini's sparkle watermark).
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? Number(args[i + 1]) : d;
};
const [file, out] = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!file || !out) {
  console.error("usage: node scripts/hero/cut.mjs <in.png> <out.webp> [--tol 26] [--height 720]");
  process.exit(1);
}
const TOL = flag("tol", 26);
const HEIGHT = flag("height", 720);

const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;

const border = [];
for (let x = 0; x < W; x++) border.push(x, (H - 1) * W + x);
for (let y = 0; y < H; y++) border.push(y * W, y * W + W - 1);
const med = (c) => border.map((i) => data[i * 3 + c]).sort((a, b) => a - b)[border.length >> 1];
const BG = [med(0), med(1), med(2)];
const dist = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const r = data[i * 3] - BG[0], g = data[i * 3 + 1] - BG[1], b = data[i * 3 + 2] - BG[2];
  dist[i] = Math.sqrt(r * r + g * g + b * b);
}

/* background: flood fill from the border */
const bg = new Uint8Array(N);
const stack = new Int32Array(N);
let sp = 0;
for (const i of border) if (!bg[i] && dist[i] < TOL) { bg[i] = 1; stack[sp++] = i; }
while (sp) {
  const i = stack[--sp], x = i % W;
  for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
    if (j < 0 || j >= N || bg[j] || dist[j] >= TOL) continue;
    bg[j] = 1;
    stack[sp++] = j;
  }
}

/* connected pieces of art: drop specks and the corner watermark */
const label = new Int32Array(N).fill(-1);
const pieces = [];
for (let s = 0; s < N; s++) {
  if (bg[s] || label[s] >= 0) continue;
  const id = pieces.length;
  let n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
  label[s] = id;
  stack[sp++] = s;
  while (sp) {
    const i = stack[--sp], x = i % W, y = (i / W) | 0;
    n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
      if (j < 0 || j >= N || bg[j] || label[j] >= 0) continue;
      label[j] = id;
      stack[sp++] = j;
    }
  }
  pieces.push({ n, x0, y0, x1, y1 });
}
const keep = pieces.map((p) => p.n > N * (flag("speck", 0.0004)) && !(p.x0 > W * 0.84 && p.y0 > H * 0.84));
console.log(`${path.basename(file)}: bg rgb(${BG}) · ${pieces.length} pieces, kept ${keep.filter(Boolean).length}`);

/* alpha: solid inside, soft along the edge (pixels touching background), un-mixed from the background colour */
const outBuf = Buffer.alloc(N * 4);
let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
for (let i = 0; i < N; i++) {
  if (bg[i] || !keep[label[i]]) continue;
  const x = i % W, y = (i / W) | 0;
  let edge = false;
  for (let dy = -2; dy <= 2 && !edge; dy++)
    for (let dx = -2; dx <= 2; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || bg[ny * W + nx]) { edge = true; break; }
    }
  const a = edge ? Math.min(1, Math.max(0, (dist[i] - TOL * 0.5) / (TOL * 2))) : 1;
  if (a <= 0) continue;
  for (let c = 0; c < 3; c++) {
    const v = (data[i * 3 + c] - BG[c] * (1 - a)) / a;
    outBuf[i * 4 + c] = Math.max(0, Math.min(255, Math.round(v)));
  }
  outBuf[i * 4 + 3] = Math.round(a * 255);
  if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
}

/* --narrow <w/h>: for art standing on a wide ground mound (spot sets). The crop is framed on what stands above the
   mound (the top 80% of the art), widened to the given aspect at most, and the mound fades out at the crop's sides
   instead of ending in a hard edge. Keeps the art tall enough to rise out of the card like the others. */
const NARROW = flag("narrow", 0);
if (NARROW) {
  const h = by1 - by0 + 1, yCut = by0 + Math.round(h * 0.8);
  let ux0 = W, ux1 = 0;
  for (let y = by0; y < yCut; y++)
    for (let x = bx0; x <= bx1; x++) if (outBuf[(y * W + x) * 4 + 3] > 24) { if (x < ux0) ux0 = x; if (x > ux1) ux1 = x; }
  const want = Math.min(bx1 - bx0 + 1, Math.max(Math.round((ux1 - ux0 + 1) * 1.06), Math.round(NARROW * h)));
  const mid = (ux0 + ux1) / 2;
  const nx0 = Math.max(bx0, Math.min(bx1 + 1 - want, Math.round(mid - want / 2)));
  const nx1 = nx0 + want - 1;
  const fade = Math.round(want * 0.12);
  for (let y = by0; y <= by1; y++)
    for (let x = nx0; x <= nx1; x++) {
      const k = Math.min(1, (x - nx0) / fade, (nx1 - x) / fade);
      if (k < 1) outBuf[(y * W + x) * 4 + 3] = Math.round(outBuf[(y * W + x) * 4 + 3] * Math.max(0, k));
    }
  console.log(`  narrowed ${bx1 - bx0 + 1} → ${want}px wide`);
  bx0 = nx0;
  bx1 = nx1;
}

mkdirSync(path.dirname(out), { recursive: true });
await sharp(outBuf, { raw: { width: W, height: H, channels: 4 } })
  .extract({ left: bx0, top: by0, width: bx1 - bx0 + 1, height: by1 - by0 + 1 })
  .resize({ height: HEIGHT, withoutEnlargement: true })
  .webp({ quality: 86, alphaQuality: 90, effort: 6 })
  .toFile(out);
console.log(`  → ${out} (${bx1 - bx0 + 1}×${by1 - by0 + 1} cropped)`);
