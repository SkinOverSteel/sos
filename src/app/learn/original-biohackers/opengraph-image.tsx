import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("original-biohackers");

export default function Image() {
  return articleOg("original-biohackers");
}
