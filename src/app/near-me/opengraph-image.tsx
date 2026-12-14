import { coverCard } from "@/lib/og";
export { size, contentType } from "@/lib/og";

export const alt = "Find care near you · Skin Over Steel";

export default function Image() {
  return coverCard({ section: "US ZIP code search", title: "Find care near you", label: "Near me" }, "chairs");
}
