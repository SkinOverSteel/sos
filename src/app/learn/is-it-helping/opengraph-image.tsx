import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("is-it-helping");

export default function Image() {
  return articleOg("is-it-helping");
}
