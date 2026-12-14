import { coverCard } from "@/lib/og";
export { size, contentType } from "@/lib/og";

export const alt = "Tools for your next visit · Skin Over Steel";

export default function Image() {
  return coverCard({ section: "Measure", title: "Tools for your next visit", label: "Tools" }, "clinical-signal");
}
