// Shrinks the shipped object sets for the web: 192px (3x the largest use, 64px), palette PNG. Usage: node scripts/icons/optimize.mjs
// Only fresh cutouts (wider than 192px, straight from slice.mjs) are touched.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
const root = process.argv[2] ?? "public/icons";
let before = 0, after = 0;
for (const set of ["flat", "candy", "spot", "pop", "brand3d", "brandspot", "glass", "glass-black", "gilt", "gilt-black", "butter", "clay"]) {
  const dir = path.join(root, set);
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".png"))) {
    const p = path.join(dir, f);
    const src = fs.readFileSync(p);
    // already shipped size: leave it, so re-running never re-quantizes (and degrades) a finished set
    if ((await sharp(src).metadata()).width <= 192) continue;
    before += src.length;
    const out = await sharp(src).resize(192, 192, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png({ palette: true, quality: 92, effort: 10, compressionLevel: 9 }).toBuffer();
    fs.writeFileSync(p, out);
    after += out.length;
  }
}
console.log(`${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(2)} MB`);
