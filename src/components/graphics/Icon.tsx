import type { ReactNode } from "react";

/** Decorative marks get their accessible name from the adjacent label or control. */
export function Icon({ children, className, size = 24, color = "currentColor" }: {
  children: ReactNode;
  className?: string;
  size?: number;
  color?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}
