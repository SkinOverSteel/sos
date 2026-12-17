import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("alcohol-exception");

export default function Image() {
  return articleOg("alcohol-exception");
}
