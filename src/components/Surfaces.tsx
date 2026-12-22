import type { ComponentProps } from "react";

export function SteelPanel({className = "", ...props}: ComponentProps<"aside">) {
  return <aside {...props} className={"steel-panel " + className} />;
}

export function PaperSurface({className = "", ...props}: ComponentProps<"div">) {
  return <div {...props} className={"sos-paper " + className} />;
}

export function Readout({className = "", ...props}: ComponentProps<"span">) {
  return <span {...props} className={"instrument-value " + className} />;
}

export function Rule() {
  return <hr className="surface-rule" />;
}
