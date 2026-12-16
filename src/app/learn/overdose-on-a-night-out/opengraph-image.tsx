import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("overdose-on-a-night-out");

export default function Image() {
  return articleOg("overdose-on-a-night-out");
}
