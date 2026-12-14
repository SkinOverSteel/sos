// Run from the repository root with node scripts/brand-icons.mjs.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const master = await readFile("public/icon-maskable.svg");
for (const size of [192, 512]) {
  await sharp(master, { density: 72 * size / 512 }).png().toFile(`public/icon-${size}.png`);
}

function artwork(size, path, ground = false) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    ${ground ? '<rect width="100%" height="100%" fill="#090a0c"/>' : ""}
    <path fill="#d98a52" fill-rule="evenodd" d="${path}"/>
  </svg>`);
}

// Increase the mark to 130px on Apple's 180px canvas.
const apple = artwork(180, "M61 25H155V119L119 155H25V61ZM52 72H137L128 108H43Z", true);
await sharp(apple).png().toFile("src/app/apple-icon.png");

const svg = await readFile("src/app/icon.svg");
const frames = [
  [16, "M5 1H15V11L11 15H1V5ZM4 6H13L12 10H3Z"],
  [32, null],
  [48, "M15 3H45V33L33 45H3V15ZM12 18H39L36 30H9Z"],
];
// ICO directory followed by three independent RGBA PNGs.
const directory = Buffer.alloc(6 + 16 * frames.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(frames.length, 4);
const images = [];
let offset = directory.length;
for (const [size, path] of frames) {
  const source = path ? artwork(size, path) : svg;
  const png = await sharp(source).png().toBuffer();
  const entry = 6 + 16 * images.length;
  directory[entry] = directory[entry + 1] = size;
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(png.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  images.push(png);
  offset += png.length;
}
await writeFile("src/app/favicon.ico", Buffer.concat([directory, ...images]));
