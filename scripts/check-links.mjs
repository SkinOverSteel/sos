// Check canonical destinations only, never affiliate tracking URLs.
import { createLinkProbe } from "./link-probe.mjs";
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

const probe = createLinkProbe();
let missing = 0, unknown = 0;
const queue = [...links];
console.log("Unique destinations",queue.length);
async function worker() {
  while (queue.length) {
    const [url, pages] = queue.shift();
    const { result, reason } = await probe(url);
    if (result === "missing") {
      missing++;
      console.error("Missing",reason,url,[...pages].join(", "));
    } else if (result === "unverified") {
      unknown++;
      console.warn("Unverified",reason,url,[...pages].join(", "));
    }
    await wait(1100);
  }
}
// The directory prints the day each link was last opened by hand. Flag old ones.
const STALE_DAYS = 90;
for (const { name, linkChecked } of providers.filter(passesGates)) {
  const age = Math.floor((Date.now() - Date.parse(linkChecked ?? "")) / 864e5);
  if (!(age <= STALE_DAYS)) {
    console.error("Recheck directory listing", name, "last opened", linkChecked ?? "never");
    process.exitCode = 1;
  }
}
if (!process.argv.includes("--list")) {
  await Promise.all([worker(),worker()]);
  console.log({ missing, unknown, verified:links.size-missing-unknown });
  if (missing || unknown === links.size) process.exitCode = 1;
}
