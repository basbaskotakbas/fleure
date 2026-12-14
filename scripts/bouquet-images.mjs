// Converts the bouquet renders (PNG screenshots of /render/<slug> from the dev server) into the
// site's image set: public/img/bouquets/<name>{-500,-960,}.webp.
//   node scripts/bouquet-images.mjs <folder of PNGs>
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const src = process.argv[2];
if (!src) {
  console.error("usage: node scripts/bouquet-images.mjs <folder of PNG renders>");
  process.exit(1);
}
const out = path.resolve("public/img/bouquets");
fs.mkdirSync(out, { recursive: true });
let n = 0;
for (const f of fs.readdirSync(src).filter((f) => f.endsWith(".png"))) {
  const name = f.replace(/\.png$/, "");
  const img = sharp(path.join(src, f));
  await img.clone().resize({ width: 500 }).webp({ quality: 78 }).toFile(path.join(out, `${name}-500.webp`));
  await img.clone().resize({ width: 960 }).webp({ quality: 80 }).toFile(path.join(out, `${name}-960.webp`));
  await img.clone().webp({ quality: 82 }).toFile(path.join(out, `${name}.webp`));
  n++;
}
console.log(`${n} renders written to ${out}`);
