import Link from "next/link";
import { Callout } from "@/components/Callout";
type Variant = "baseline" | "monitoring" | "inputs";

const COPY: Record<Variant, { label: string; body: string }> = {
  baseline: {
    label: "Where to get these drawn",
    body:
      "The simplest route is a clinician's order. For a baseline before an appointment, or a draw between visits, the directory lists accredited labs you can order from directly, ranked on published trust criteria. Take the results to a clinician: a number without a history is not a diagnosis.",
  },
  monitoring: {
    label: "A draw between visits",
    body:
      "Monitoring belongs to your prescriber, who orders the draws and reads them. If you need one between visits, or want a second look at a number, the directory lists accredited labs you can order from directly, ranked on published trust criteria. Take the results back to your prescriber.",
  },
  inputs: {
    label: "Don't have these numbers yet?",
    body:
      "You need total testosterone and SHBG; albumin is optional. Total testosterone is often ordered without SHBG, so ask your clinician for it by name. Or order the panel yourself from an accredited lab in the directory and bring the result to your appointment.",
  },
};

export function LabsCallout({ variant = "baseline" }: { variant?: Variant }) {
  const { label, body } = COPY[variant];
  return (
    <Callout label={label}>
      <Prose className="sos-labs__body">{body}</Prose>
      <p className="sos-labs__foot">
        <span className="sos-labs__links">
          <Link
            href="/directory#lab"
            className="sos-home__more"
            data-track="labs_callout"
            data-track-variant={variant}
            data-track-target="directory"
          >
            Blood testing in the directory →
          </Link>
          <Link
            href="/labs"
            className="sos-home__more"
            data-track="labs_callout"
            data-track-variant={variant}
            data-track-target="checklists"
          >
            The lab checklists →
          </Link>
        </span>
      </p>
    </Callout>
  );
}
