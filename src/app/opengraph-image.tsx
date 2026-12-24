import { coverCard } from "@/lib/og";
import { SITE_CARD } from "@/lib/page-metadata";
export { size, contentType } from "@/lib/og";

export const alt = SITE_CARD.alt;
export default function OpengraphImage() {
  return coverCard({ section: "Men’s sexual health", title: "The conversation your urologist doesn’t have time for.", label: "Evidence-graded" }, "window");
}
