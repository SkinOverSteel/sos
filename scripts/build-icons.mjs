// Render the square brand mark with Next's existing sharp dependency.
// Run node scripts/build-icons.mjs after changing src/app/icon.svg.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const svg = await readFile("src/app/icon.svg", "utf8");
const canvas = "#070D14";
function icon(size, inset = 0) {
  return sharp(Buffer.from(svg), { density: 1152 })
    .resize(size - 2 * inset)
    .extend({ top: inset, bottom: inset, left: inset, right: inset, background: canvas })
    .png();
}

await icon(180).flatten({ background: canvas }).toFile("src/app/apple-icon.png");
await icon(192).toFile("public/icon-192.png");
// Keep the mark within the central 80% safe circle of a maskable icon.
await icon(512, 48).flatten({ background: canvas }).toFile("public/icon-512.png");

// ICO directory followed by one PNG per resolution.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(size => icon(size).toBuffer()));
const index = Buffer.alloc(6 + 16 * sizes.length);
index.writeUInt16LE(1, 2);
index.writeUInt16LE(sizes.length, 4);
let offset = index.length;
images.forEach((image, i) => {
  const entry = 6 + i * 16;
  index[entry] = index[entry + 1] = sizes[i];
  index.writeUInt16LE(1, entry + 4);
  index.writeUInt16LE(32, entry + 6);
  index.writeUInt32LE(image.length, entry + 8);
  index.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});
await writeFile("src/app/favicon.ico", Buffer.concat([index, ...images]));
