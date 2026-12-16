import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("what-was-in-the-pill");

export default function Image() {
  return articleOg("what-was-in-the-pill");
}
