// Compare the deployed public files (or local ETL output) with every city
// route. Only aggregate counts leave this process.
import { readFileSync } from "node:fs";
const data = name => JSON.parse(readFileSync("src/data/nearme/" + name + ".json", "utf8"));
const states = data("states");
const cities = data("cities");
const meta = data("meta");
const base = process.env.NEXT_PUBLIC_NEARME_DATA_BASE?.replace(/\/$/, "");
const issues = [];
const counts = Object.fromEntries(Object.keys(meta.counts).map(k => [k,0]));
const totals = [];
let routes = 0;
for (const state of states) {
  const path = "pois/" + state.state + ".json";
  try {
    let rows;
    if (base) {
      const res = await fetch(base + "/" + path, {signal:AbortSignal.timeout(20000)});
      if (!res.ok) throw Error("HTTP " + res.status);
      rows = await res.json();
    } else rows = JSON.parse(readFileSync("public/data/nearme/" + path, "utf8"));
    const cityCounts = new Map();
    const kinds = {};
    let invalid = 0;
    for (const p of rows) {
      if (!p.id || p.st !== state.state || !Object.hasOwn(counts,p.k) ||
          !Number.isFinite(p.lat) || !Number.isFinite(p.lon) ||
          Math.abs(p.lat)>90 || Math.abs(p.lon)>180) { invalid++; continue; }
      counts[p.k]++;
      kinds[p.k] = (kinds[p.k] ?? 0) + 1;
      const key = p.c + "|" + p.k;
      cityCounts.set(key, (cityCounts.get(key) ?? 0) + 1);
    }
    if (invalid) issues.push(state.state + " invalid records " + invalid);
    for (const k of Object.keys(counts)) {
      if ((state.counts[k] ?? 0) !== (kinds[k] ?? 0)) issues.push(state.state + " count mismatch " + k);
    }
    for (const city of cities.filter(c => c.state === state.state)) {
      for (const k of city.pages) {
        routes++;
        if (cityCounts.get(city.city + "|" + k) !== city.counts[k]) issues.push("Check /"+k+"/"+state.state.toLowerCase()+"/"+city.slug);
      }
    }
    totals.push({state:state.state,rows:rows.length,...kinds});
  } catch (error) { issues.push(path + " " + error.message.slice(0,80)); }
}
for (const k of Object.keys(counts)) if (counts[k] !== meta.counts[k]) issues.push("National count mismatch " + k);
if (totals.length !== meta.states || routes !== Object.values(meta.cities_with_pages).reduce((a,b)=>a+b,0)) issues.push("Incomplete coverage");
console.log(JSON.stringify({source:base || "local",built:meta.built,files:totals.length,routes,counts,issues,totals},null,2));
if (issues.length) process.exitCode = 1;
