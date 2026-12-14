import { coverCard } from "@/lib/og";
export { size, contentType } from "@/lib/og";

export const alt = "Skin Over Steel: evidence-graded men's sexual health";
export default function OpengraphImage() {
  return coverCard({ section: "Men’s sexual health", title: "The conversation your urologist doesn’t have time for.", label: "Evidence-graded" }, "window");
}
