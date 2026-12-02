// Erases Gemini's sparkle watermark from a sheet when it overlaps an icon (slice.mjs drops it on its own
// when it stands apart). It is the only neutral mid-grey in the bottom-right corner, so those pixels, grown a little,
// are painted with the background colour.
//
//   node scripts/icons/unmark.mjs <in.png> <out.png> [grow px, default 4]
import sharp from "sharp";

const [file, outFile] = process.argv.slice(2);
const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const px = (x, y) => (y * W + x) * 3;

// background: median of the top border row
const row = [...Array(W).keys()].map((x) => px(x, 0));
const med = (c) => row.map((i) => data[i + c]).sort((a, b) => a - b)[row.length >> 1];
const BG = [med(0), med(1), med(2)];

const x0 = Math.round(W * 0.85), y0 = Math.round(H * 0.85);
const mask = new Uint8Array(W * H);
let n = 0;
for (let y = y0; y < H; y++)
  for (let x = x0; x < W; x++) {
    const i = px(x, y);
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const grey = Math.max(r, g, b) - Math.min(r, g, b) < 16;
    const v = (r + g + b) / 3;
    const off = Math.abs(v - (BG[0] + BG[1] + BG[2]) / 3) > 25;
    if (grey && off && v > 60 && v < 205) { mask[y * W + x] = 1; n++; }
  }
// grow by 4 px to take the anti-aliased rim
const R = Number(process.argv[4] ?? 4);
const grown = new Uint8Array(W * H);
for (let y = y0; y < H; y++)
  for (let x = x0; x < W; x++)
    if (mask[y * W + x])
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H) grown[ny * W + nx] = 1;
        }
let painted = 0;
for (let i = 0; i < W * H; i++) if (grown[i]) { data.set(BG, i * 3); painted++; }
await sharp(data, { raw: { width: W, height: H, channels: 3 } }).png().toFile(outFile);
console.log(`watermark pixels ${n}, painted ${painted} with background #${BG.map((c) => c.toString(16).padStart(2, "0")).join("")}`);
