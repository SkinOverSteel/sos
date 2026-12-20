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

export function EditorialFrame({ frame, hero = false, treatment = treatments[frame] ?? "grain" }: {
  frame: Frame;
  hero?: boolean;
  treatment?: Treatment;
}) {
  const wide = panoramas.some(name => name === frame);
  return (
    <div className={hero ? "editorial-frame portrait" : "editorial-frame"} data-frame={frame} data-frame-treatment={treatment} aria-hidden="true">
      <Image src={`/editorial/${frame}.webp`} alt="" width={wide ? 760 : 506} height={wide ? 246 : 506} unoptimized fetchPriority={hero ? "high" : undefined} loading={hero ? "eager" : "lazy"} />
    </div>
  );
}

export function ArticleArt({ slug }: { slug: string }) {
  const plate = plates[slug];
  return plate ? (
    <Image className="engraved-plate" src={`/editorial/${plate[0]}.webp`} width={1536} height={plate[1]} unoptimized alt="" />
  ) : (
    <EditorialFrame frame={frames[slug] ?? "linen"} />
  );
}
