import { card } from "@/lib/og";
import { shareInk } from "@/assets/brand/share-palette";
export { size, contentType } from "@/lib/og";

export const alt = "Skin Over Steel: evidence-graded men's sexual health";
export default function OpengraphImage() {
  return card("Men’s sexual health", "The conversation your urologist doesn’t have time for.", "Evidence-graded", shareInk.signal);
}
