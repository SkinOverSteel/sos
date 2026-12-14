import type { CSSProperties, ElementType } from "react";

type WordmarkProps = {
  /** Element to render as, e.g. "span" (default) in a header link, "h1" for a hero. */
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  /** Font size (any CSS length); the lockup scales from it. Default 15px (header size). */
  size?: string;
};

/** Angular cutouts form the SOS monogram. The text supplies its accessible name. */
export function Emblem({ color = "currentColor", width = 60, accent = "var(--sos-copper, #d98a52)" } = {}) {
  const letter = "M5 1H21L17 6H6V10H17L21 14V22L17 26H0L4 21H15V17H4L0 13V6Z";
  return (
    <svg className="sos-emblem" width={width} height={Math.round(width * 31 / 69)} viewBox="0 0 69 31" fill={color} aria-hidden="true">
      <path d={letter} />
      <path fillRule="evenodd" d="M28 1H41L45 5V21L40 26H27L23 22V6ZM31 6L29 8V21H37L39 19V6Z" />
      <path d={letter} transform="translate(47)" />
      <path fill={accent} d="M0 13L6 10L15 17H4ZM47 13L53 10L62 17H51ZM23 22L29 21H37L27 26Z"/>
      <path fill={accent} opacity=".4" d="M0 30h2v1H0zm4 0h2v1H4zm4 0h2v1H8zm12 0h6v1h-6zm11 0h6v1h-6zm11 0h6v1h-6zm16 0h2v1h-2zm4 0h2v1h-2zm4 0h2v1h-2z" />
    </svg>
  );
}

export function Wordmark({ as: Tag = "span", className, style, size = "15px" }: WordmarkProps) {
  return (
    <Tag
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        fontFamily: "var(--sos-sans)",
        fontWeight: 800,
        fontStretch: "84%",
        fontSize: size,
        letterSpacing: "0.02em",
        textTransform: "uppercase",
        lineHeight: 1,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <Emblem />
      <span style={{ color: "var(--sos-text-hi)" }}>Skin Over Steel</span>
    </Tag>
  );
}
