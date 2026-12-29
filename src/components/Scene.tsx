import { SceneMotion } from "./SceneMotion";
import Image from "next/image";
import type { ReactNode } from "react";
import { frames, panoramas } from "@/assets/brand/editorial";

export function Scene({slug, children}: {slug?: string; children: ReactNode}) {
  const frame = slug === "sleep-and-erections" ? undefined : slug && frames[slug];
  const wide = panoramas.some(name => name === frame);
  const cover = !slug;
  return (
    <header className={cover ? "night-scene cover" : "night-scene feature"}>
      <SceneMotion />
      <Image alt="" className="scene-photo" sizes="100vw"
        width={frame ? wide ? 760 : 506 : 683} height={frame ? wide ? 246 : 506 : 1024}
        src={frame ? `/editorial/${frame}.webp` : "/editorial/after-hours.jpg"}
        preload={cover} />
      <div className="night-caption"><div className="night-width">{children}</div></div>
    </header>
  );
}
