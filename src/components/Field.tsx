import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";

type FieldControl = ReactElement<{
  id?: string;
  "aria-describedby"?: string;
}>;

export type FieldProps = {
  /** Visible label; wired to the control via htmlFor / id. */
  label: ReactNode;
  /** Optional hint under the control; sets aria-describedby. */
  hint?: ReactNode;
  /** A single input, textarea, or select. */
  children: FieldControl;
  /** Override the generated control id. */
  id?: string;
  /** Wrapper class. Default `sos-field-stack`. Vault passes `sos-vault__field`. */
  className?: string;
  /** Extra class on the hint paragraph (e.g. `sos-vault__hint`). */
  hintClassName?: string;
  style?: CSSProperties;
};

/**
 * Label + control + optional hint. The design prop surface is only label/hint;
 * spacing comes from --sos-field-* tokens. Do not pass style.fontSize on the
 * hint — use tokens / hintClassName.
 *
 * No "use client": a server page's Field must run on the server. In the browser
 * its child arrives from a link navigation as a lazy reference, not an element,
 * and the check below would crash the page.
 */
export function Field({
  label,
  hint,
  children,
  id: idProp,
  className = "sos-field-stack",
  hintClassName,
  style,
}: FieldProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const hintId = hint ? `${id}-hint` : undefined;

  if (Children.count(children) !== 1 || !isValidElement(children)) {
    throw new Error("Field: pass exactly one input, textarea, or select child.");
  }

  const control = cloneElement(children, {
    id,
    "aria-describedby": hintId ?? children.props["aria-describedby"],
  });

  return (
    <div className={className} style={style}>
      <label className="sos-label" htmlFor={id}>
        {label}
      </label>
      {control}
      {hint ? (
        <p
          id={hintId}
          className={[
            "sos-note",
            // Custom hint classes (e.g. sos-vault__hint) own their own metrics.
            hintClassName ? undefined : "sos-field-hint",
            hintClassName,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
