import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("what-is-chemsex");

export default function Image() {
  return articleOg("what-is-chemsex");
}
