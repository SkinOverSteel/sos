import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("sex-on-drugs");

export default function Image() {
  return articleOg("sex-on-drugs");
}
