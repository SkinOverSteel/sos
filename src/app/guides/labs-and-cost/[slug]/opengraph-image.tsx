import { notFound } from "next/navigation";
import { getLabCostGuide } from "@/lib/lab-cost-guides";
import { card } from "@/lib/og";

export { size, contentType } from "@/lib/og";

export const alt = "Lab and cost guides · Skin Over Steel";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getLabCostGuide(slug);
  if (!guide) notFound();
  return card({ section: guide.kicker, title: guide.title, grade: guide.evidenceGrade });
}
