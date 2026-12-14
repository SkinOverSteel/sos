import { coverCard } from "@/lib/og";
export { size, contentType } from "@/lib/og";

export const alt = "The Log · Skin Over Steel";

export default function Image() {
  return coverCard({ section: "Private protocol tracker", title: "One protocol, start to finish", label: "The Log" }, "rain");
}
