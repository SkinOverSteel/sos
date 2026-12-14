import { card } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = "Lab checklists: what gets drawn, and why · Skin Over Steel";

export default function Image() {
  return card({ section: "The workup", title: "Lab checklists: what gets drawn, and why", grade: "established" });
}
