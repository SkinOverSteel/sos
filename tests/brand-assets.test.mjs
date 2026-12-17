import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { shareInk } from "../src/assets/brand/share-palette.ts";

test("maskable ink stays in the safe circle and Apple keeps its inset", async () => {
  for (const [file, size] of [["public/icon-512.png", 512], ["public/icon-192.png", 192], ["src/app/apple-icon.png", 180]]) {
    const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height], [size, size]);
    let inset = size;
    for (let i = 0; i < data.length; i += 4) {
      assert.equal(data[i + 3], 255);
      if (data.readUInt32BE(i) === 0x090a0cff) continue;
      const x = i / 4 % size;
      const y = Math.floor(i / 4 / size);
      inset = Math.min(inset, x, y, size - 1 - x, size - 1 - y);
      if (size !== 180) assert.ok(Math.hypot(x + .5 - size / 2, y + .5 - size / 2) <= .4 * size);
    }
    assert.equal(inset, size === 180 ? 25 : size * 112 / 512);
  }
});

test("each favicon has a transparent dash between solid uprights", async () => {
  const ico = await readFile("src/app/favicon.ico");
  assert.equal(ico.readUInt16LE(4), 3);
  for (const [index, size] of [16, 32, 48].entries()) {
    const entry = 6 + 16 * index;
    const start = ico.readUInt32LE(entry + 12);
    const png = ico.subarray(start, start + ico.readUInt32LE(entry + 8));
    const { data, info } = await sharp(png).extractChannel("alpha").raw().toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height], [size, size]);
    const center = size * size / 2;
    const row = data.subarray(center, center + size);
    assert.match([...row].map(a => a ? "#" : ".").join(""), /^\.+#{2,}\.{8,}#{2,}\.+$/);
  }
});

test("the 16px favicon is a square silhouette", async () => {
  const ico = await readFile("src/app/favicon.ico");
  const start = ico.readUInt32LE(6 + 12);
  const png = ico.subarray(start, start + ico.readUInt32LE(6 + 8));
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.deepEqual([info.width, info.height], [16, 16]);
  let partial = 0;
  let minX = 16, minY = 16, maxX = -1, maxY = -1;
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha !== 0 && alpha !== 255) partial++;
    if (alpha === 0) continue;
    const x = i / 4 % 16;
    const y = Math.floor(i / 4 / 16);
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  assert.equal(partial, 0);
  assert.deepEqual([minX, minY, maxX, maxY], [1, 1, 14, 14]);
  assert.equal(maxX - minX, maxY - minY);
});

function luminance(hex) {
  return hex.slice(1).match(/../g).reduce((sum, pair, i) => {
    const c = parseInt(pair, 16) / 255;
    const linear = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    return sum + linear * [0.2126, 0.7152, 0.0722][i];
  }, 0);
}

test("11px grade labels clear WCAG AA on steel", async () => {
  for (const [grade, color] of Object.entries(shareInk.grades)) {
    const svg = await readFile(`public/brand/${grade}.svg`, "utf8");
    assert.ok(svg.includes(color) && svg.includes('font-size="11"'));
    assert.ok((luminance(color) + 0.05) / (luminance("#15181e") + 0.05) >= 4.5, grade);
  }
});

test("the copper O and wordmark use the same warm ink as share covers", async () => {
  for (const path of ["src/app/icon.svg", "public/icon-maskable.svg", "public/wordmark.svg"]) {
    const svg = await readFile(path, "utf8");
    assert.ok(svg.includes(shareInk.skin), path);
    assert.ok(!svg.includes(shareInk.signal), path);
  }
  const icon = await readFile("src/app/icon.svg", "utf8");
  assert.match(icon, /prefers-color-scheme: light/);
  const raster = await sharp(Buffer.from(icon), { density: 36 }).ensureAlpha().raw().toBuffer();
  const pixel = (x, y) => raster.readUInt32BE((16 * y + x) * 4);
  assert.equal(pixel(8, 4), 0xd98a52ff);
  for (let y = 6; y < 10; y++) {
    for (let x = 4; x < 12; x++) assert.equal(pixel(x, y), 0);
  }
});
