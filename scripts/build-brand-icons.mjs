// Next installs sharp for image rendering. Run from the repository root.
import sharp from "sharp";
import { writeFile } from "node:fs/promises";

const master = "src/app/icon.svg";
for (const size of [180, 192, 512]) {
  const output = size === 180 ? "src/app/apple-icon.png" : `public/icon-${size}.png`;
  const inset = Math.round(size / 8);
  await sharp(master, { density: 1200 })
    .resize(size - 2 * inset)
    .extend({ top: inset, bottom: inset, left: inset, right: inset, background: "#0E1014" })
    .flatten({ background: "#0E1014" }).png().toFile(output);
}

// ICO directory followed by independently decodable PNG images.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(size => sharp(master, { density: 144 }).resize(size).png().toBuffer()));
const directory = Buffer.alloc(6 + 16 * images.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(images.length, 4);
let offset = directory.length;
images.forEach((png, i) => {
  const entry = 6 + 16 * i;
  directory[entry] = directory[entry + 1] = sizes[i];
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(png.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += png.length;
});
await writeFile("src/app/favicon.ico", Buffer.concat([directory, ...images]));
