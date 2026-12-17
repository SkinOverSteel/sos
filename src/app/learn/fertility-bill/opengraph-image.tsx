import { articleOg, articleAlt } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = articleAlt("fertility-bill");

export default function Image() {
  return articleOg("fertility-bill");
}
