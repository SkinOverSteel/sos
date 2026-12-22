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
  /**
   * `plate` (default): engraved journal plates with multiply blend.
   * `frame`: hub / panorama photographs — no plate chrome; cover-crop via CSS.
   */
  variant?: "plate" | "frame";
  /** Pass through to next/image; hub leads use eager. */
  loading?: "eager" | "lazy";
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
  const variant = isPhoto ? (props.variant ?? "plate") : undefined;

  return (
    <figure
      className={`sos-figure${isPhoto ? " sos-figure--photo" : ""}${
        variant === "frame" ? " sos-figure--frame" : ""
      }`}
    >
      <div className="sos-figure__frame">
        {isPhoto ? (
          <Image
            className={variant === "plate" ? "engraved-plate" : undefined}
            src={props.src}
            alt={props.alt}
            width={props.width}
            height={props.height}
            sizes="(max-width: 900px) 95vw, 858px"
            fetchPriority={props.loading === "eager" ? "high" : undefined}
            loading={props.loading ?? "lazy"}
          />
        ) : (
          props.children
        )}
      </div>
      <figcaption className="sos-figure__cap">
        {/*
          Keep "Fig. N" inside the Prose <p> (inline with caption). No size token:
          captions keep the 14.5px .sos-figure__cap measure via CSS inherit so we
          do not lose the cascade to .sos-prose--sm modifiers.
        */}
        <Prose className="sos-figure__prose">
          {num !== undefined ? (
            <>
              <span className="sos-figure__num">Fig. {num}</span>{" "}
            </>
          ) : null}
          {caption}
        </Prose>
      </figcaption>
    </figure>
  );
}
