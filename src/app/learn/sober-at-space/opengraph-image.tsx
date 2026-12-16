import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("sober-at-space");

export default function Image() {
  return articleOg("sober-at-space");
}
