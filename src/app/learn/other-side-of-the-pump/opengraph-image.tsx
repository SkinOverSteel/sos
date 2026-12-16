import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("other-side-of-the-pump");

export default function Image() {
  return articleOg("other-side-of-the-pump");
}
