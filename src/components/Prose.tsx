import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export type ProseSize = "base" | "sm" | "lg";

type ProseProps = {
  /** Body size on the extracted --sos-prose-* scale. Default `lg` is bare `.sos-prose`. */
  size?: ProseSize;
  children: ReactNode;
  /** Extra classes only — size comes from `size`, not from sos-prose--* modifiers. */
  className?: string;
  /**
   * Residual layout styles (margin, etc.) until those are tokenized.
   * `fontSize` is rejected: use `size` instead.
   */
  style?: CSSProperties;
} & Omit<HTMLAttributes<HTMLParagraphElement>, "className" | "style" | "children">;

const SIZE_CLASS: Record<ProseSize, string | undefined> = {
  sm: "sos-prose--sm",
  base: "sos-prose--base",
  // `lg` stays bare `.sos-prose` so journal/reading-paper clamps still apply
  // where there was previously no inline fontSize.
  lg: undefined,
};

/**
 * Running editorial prose. Size is the only design prop; values come from
 * `--sos-prose-*` tokens extracted from the former inline fontSize overrides.
 */
export function Prose({
  size = "lg",
  children,
  className,
  style,
  ...rest
}: ProseProps) {
  if (style?.fontSize !== undefined) {
    throw new Error(
      'Prose: pass size instead of style.fontSize (use "sm" | "base" | "lg").',
    );
  }

  const sizeClass = SIZE_CLASS[size];
  const classes = ["sos-prose", sizeClass, className].filter(Boolean).join(" ");

  return (
    <p className={classes} style={style} {...rest}>
      {children}
    </p>
  );
}
