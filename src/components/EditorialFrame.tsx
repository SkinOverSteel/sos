import Image from "next/image";

type Frame = "window" | "hands" | "profile" | "skin" | "neck" | "linen";

export function EditorialFrame({ frame, hero = false }: { frame: Frame; hero?: boolean }) {
  return (
    <div className={hero ? "editorial-frame portrait" : "editorial-frame"} aria-hidden="true">
      <Image src={`/editorial/${frame}.webp`} alt="" width={506} height={506} unoptimized loading={hero ? "eager" : "lazy"} />
    </div>
  );
}
