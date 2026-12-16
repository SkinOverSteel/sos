import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("miami-vegas-after-dark");

export default function Image() {
  return articleOg("miami-vegas-after-dark");
}
