import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Accessibility",
  path: "/accessibility",
  description: "Read the Skin Over Steel accessibility target, keyboard shortcuts, map alternatives and known limitations, and report a barrier.",
});

export default function Page() {
  return (
    <article className="sos-container reference-index">
      <h1 className="sos-h1">Accessibility</h1>
      <section><h2>Target</h2><p>Our target is WCAG 2.2 level AA. You can skip to the main content with the first Tab stop. Search requires JavaScript. Press / to search, use the arrow keys to select an article and press Enter to open it. Escape closes search.</p></section>
      <section><h2>Known gaps</h2><p>The interactive map relies on color and spatial detail. Use the <Link href="/map/rankings">metro list</Link> to compare scores in text. Use the <Link href="/learn#library">library filters</Link> to narrow the list by section, series or grade. Filters and calculators require JavaScript. Without it, the full library remains available to browse.</p></section>
      <section><h2>Report a barrier</h2><p>Use the <a href="/corrections">corrections contact</a> and include the page address and what blocked you. Leave out private health details.</p></section>
    </article>
  );
}
