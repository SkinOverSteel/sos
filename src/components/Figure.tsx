import Image from "next/image";
import type { ReactNode } from "react";
import { Prose } from "@/components/Prose";

type FigureChrome = {
  /** Figure number within the article, rendered as a mono kicker ("FIG. 1"). */
  num?: number;
  /** Plain-prose caption. Say what the picture shows and the one thing to take from it. */
  caption: ReactNode;
};

type FigureSvgProps = FigureChrome & {
  /** Inline SVG (or other) figure body. */
  children: ReactNode;
  src?: undefined;
  alt?: undefined;
  width?: undefined;
  height?: undefined;
};

type FigureImageProps = FigureChrome & {
  /** Editorial photograph or engraved plate. */
  src: string;
  /** Required for photo figures — build fails without it. */
  alt: string;
  width: number;
  height: number;
  children?: undefined;
};

export type FigureProps = FigureSvgProps | FigureImageProps;

/**
 * Shared figure chrome: frame, optional "Fig. N" kicker, and a Prose caption.
 * SVG figures pass `children`; editorial images pass `src` / `alt` / `width` /
 * `height` (alt is required in the image branch).
 */
export function Figure(props: FigureProps) {
  const { num, caption } = props;
  const isPhoto = typeof props.src === "string";

  return (
    <figure className={`sos-figure${isPhoto ? " sos-figure--photo" : ""}`}>
      <div className="sos-figure__frame">
        {isPhoto ? (
          <Image
            className="engraved-plate"
            src={props.src}
            alt={props.alt}
            width={props.width}
            height={props.height}
            unoptimized
          />
        ) : (
          props.children
        )}
      </div>
      <figcaption className="sos-figure__cap">
        {/*
          Keep "Fig. N" inside the Prose <p> so it stays inline with the caption
          (pre-extraction layout). A floated sibling escapes figcaption and can
          change wrapping in later blocks (e.g. .journal-sources height).
        */}
        <Prose size="sm" className="sos-figure__prose">
          {num !== undefined ? (
            <span className="sos-figure__num">Fig. {num}</span>
          ) : null}
          {caption}
        </Prose>
      </figcaption>
    </figure>
  );
}
