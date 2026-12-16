import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("alcohol-free-bodybuilder");

export default function Image() {
  return articleOg("alcohol-free-bodybuilder");
}
