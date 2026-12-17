import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("south-beach-at-35");

export default function Image() {
  return articleOg("south-beach-at-35");
}
