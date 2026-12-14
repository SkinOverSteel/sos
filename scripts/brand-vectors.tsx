// Export the same paths used in the header and evidence badges.
import { mkdirSync, writeFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { WordmarkSvg } from "../src/components/WordmarkSvg";
import { EvidenceMark, StageMark } from "../src/components/graphics/Signals";
import { evidence, type Grade } from "../src/assets/brand/signals";
import { shareInk } from "../src/assets/brand/share-palette";

const dir = "public/brand";
mkdirSync(dir, { recursive: true });
const xml = "http://www.w3.org/2000/svg";
const lockup = renderToStaticMarkup(<WordmarkSvg />) + "\n";
writeFileSync("public/wordmark.svg", lockup);
// Fixed inks also work in print and design tools without CSS variables.
for (const [surface, ink, accent] of [
  ["paper", "#261e19", "#91441d"],
  ["dark", shareInk.title, shareInk.skin],
]) {
  const svg = lockup.replace(/var\(--sos-text-hi, [^)]+\)/g, ink)
    .replace(/var\(--sos-copper, [^)]+\)/g, accent)
    .replaceAll("currentColor", ink)
    .replace('viewBox="0 0 300 31"', 'width="300" height="31" viewBox="0 0 300 31"');
  writeFileSync(`${dir}/wordmark-${surface}.svg`, svg);
}

const icons = { learn: "understand", tools: "measure", "near-me": "care", log: "track", urgent: "urgent" } as const;
for (const [name, stage] of Object.entries(icons)) {
  const svg = renderToStaticMarkup(<StageMark stage={stage} />)
    .replace('class="stage-mark"', `xmlns="${xml}"`);
  writeFileSync(`${dir}/${name}.svg`, svg + "\n");
}

for (const grade of Object.keys(evidence) as Grade[]) {
  const label = evidence[grade].label.toUpperCase();
  const width = 36 + 7 * label.length;
  const chip = (
    <svg xmlns={xml} width={width} height="22" viewBox={`0 0 ${width} 22`} color={shareInk.grades[grade]}>
      <rect x=".5" y=".5" width={width - 1} height="21" rx="2" stroke="currentColor" fill="none" />
      <g transform="translate(7 5.5)"><EvidenceMark grade={grade} /></g>
      <text x="24" y="15" fill="currentColor" fontFamily="monospace" fontWeight="bold" fontSize="11">{label}</text>
    </svg>
  );
  writeFileSync(`${dir}/${grade}.svg`, renderToStaticMarkup(chip) + "\n");
}
