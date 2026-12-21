import Image from "next/image";

import { frames, plates, panoramas, type Frame } from "@/assets/brand/editorial";

type Treatment = "grain" | "halftone" | "engraving" | "duotone";

const treatments: Partial<Record<Frame, Treatment>> = {
  profile: "halftone",
  hands: "engraving",
  dawn: "duotone",
  running: "halftone",
  chairs: "engraving",
  amber: "duotone",
};

export function EditorialFrame({ frame, hero = false, priority = hero, treatment = treatments[frame] ?? "grain" }: {
  frame: Frame;
  hero?: boolean;
  priority?: boolean;
  treatment?: Treatment;
}) {
  const wide = panoramas.some(name => name === frame);
  return (
    <div className={hero ? "editorial-frame portrait" : "editorial-frame"} data-frame={frame} data-frame-treatment={treatment} aria-hidden="true">
      <Image src={`/editorial/${frame}.webp`} alt="" width={wide ? 760 : 506} height={wide ? 246 : 506} sizes={wide ? "760px" : "506px"} fetchPriority={priority ? "high" : undefined} loading={priority ? "eager" : "lazy"} />
    </div>
  );
}

export function ArticleArt({ slug, priority = false }: { slug: string; priority?: boolean }) {
  const plate = plates[slug];
  return plate ? (
    <Image className="engraved-plate" src={`/editorial/${plate[0]}.webp`} width={1536} height={plate[1]} sizes="(max-width: 900px) 95vw, 858px" loading={priority ? "eager" : "lazy"} alt="" />
  ) : (
    <EditorialFrame priority={priority} frame={frames[slug] ?? "linen"} />
  );
}
