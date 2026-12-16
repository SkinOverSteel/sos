import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("recovery-score");

export default function Image() {
  return articleOg("recovery-score");
}
