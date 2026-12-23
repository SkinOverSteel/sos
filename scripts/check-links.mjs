// Check canonical destinations only, never affiliate tracking URLs.
import { SOURCES } from "../src/lib/sources.ts";
import { labCostGuides } from "../src/lib/lab-cost-guides.ts";
import { providers, passesGates } from "../src/lib/providers.ts";
import { setTimeout as wait } from "node:timers/promises";

const links = new Map();
function add(url, page) {
  const dest = new URL(url);
  if (!["http:", "https:"].includes(dest.protocol)) throw Error("Unexpected URL scheme in " + page);
  dest.hash = "";
  if (!links.has(dest.href)) links.set(dest.href,new Set());
  links.get(dest.href).add(page);
}
for (const [slug,items] of Object.entries(SOURCES)) for (const item of items) add(item.url, "/learn/"+slug);
for (const guide of labCostGuides) for (const item of guide.sources) add(item.url, "/guides/labs-and-cost/"+guide.slug);
for (const provider of providers.filter(passesGates)) add(provider.url,"/directory#"+provider.slug);

async function status(url, method) {
  try {
    const response = await fetch(url, { method, signal: AbortSignal.timeout(10000),
      headers: { "User-Agent": "SkinOverSteel-LinkCheck/1.0 (+https://skinoversteel.com/about)" } });
    await response.body?.cancel();
    return response.status;
  } catch { return 0; }
}

let missing = 0, unknown = 0;
const queue = [...links];
console.log("Unique destinations",queue.length);
async function worker() {
  while (queue.length) {
    const [url, pages] = queue.shift();
    const head = await status(url, "HEAD");
    const code = head >= 200 && head < 300 || head === 429 ? head : await status(url,"GET");
    if (code === 404 || code === 410) {
      missing++;
      console.error("Missing",code,url,[...pages].join(", "));
    } else if (code < 200 || code >= 300) {
      unknown++;
      console.warn("Unverified",code || "network",url,[...pages].join(", "));
    }
    await wait(1100);
  }
}
if (!process.argv.includes("--list")) {
  await Promise.all([worker(),worker()]);
  console.log({ missing, unknown, verified:links.size-missing-unknown });
  if (missing || unknown === links.size) process.exitCode = 1;
}
