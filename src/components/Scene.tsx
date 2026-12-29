import { SceneMotion } from "./SceneMotion";
import Image from "next/image";
import type { ReactNode } from "react";
import { scenePlate } from "@/lib/moment-groups";

export function Scene({slug, children}: {slug?: string; children: ReactNode}) {
  const { src, width, height, alt } = scenePlate(slug);
  const cover = slug === undefined;
  return (
    <header className={cover ? "night-scene cover" : "night-scene feature"}>
      <SceneMotion />
      <Image alt={alt} className="scene-photo" sizes="100vw"
        width={width} height={height} src={src} preload={cover} />
      <div className="night-caption"><div className="night-width">{children}</div></div>
    </header>
  );
}
