import Link from "next/link";
import { Callout } from "@/components/Callout";
import { PanelDisclosure } from "@/components/PanelDisclosure";
import { Prose } from "@/components/Prose";

type Variant = "baseline" | "monitoring" | "inputs" | "ed";

/** `checklist` is the matching panel id on /labs (see LAB_PANELS). */
const COPY: Record<Variant, { checklist: string; label: string; body: string }> = {
  baseline: {
    checklist: "baseline",
    label: "Where to get these drawn",
    body:
      "The simplest route is a clinician's order. Bring previous results so you can decide together which tests to repeat.",
  },
  monitoring: {
    checklist: "on-therapy",
    label: "A draw between visits",
    body:
      "Monitoring belongs to your prescriber, who orders the draws and reads them.",
  },
  inputs: {
    checklist: "baseline",
    label: "Don't have these numbers yet?",
    body:
      "You need total testosterone and SHBG; albumin is optional. Total testosterone is often ordered without SHBG, so ask your clinician for it by name.",
  },
  ed: {
    checklist: "ed-workup",
    label: "Before the blood draw",
    body:
      "Bring previous results so you and your clinician can decide together which tests to repeat.",
  },
};

export function LabsCallout({ variant = "baseline" }: { variant?: Variant }) {
  const { checklist, label, body } = COPY[variant];
  return (
    <Callout label={label}>
      <Prose className="sos-labs__body">{body}</Prose>
      <p className="sos-labs__foot">
        <span className="sos-labs__links">
          <Link
            href="https://hormonepanel.com/compare"
            className="sos-home__more"
            data-track="labs_callout"
            data-track-variant={variant}
            data-track-target="hormonepanel"
          >
            Compare blood panels →
          </Link>
          <Link
            prefetch={false}
            href={`/labs#${checklist}`}
            className="sos-home__more"
            data-track="labs_callout"
            data-track-variant={variant}
            data-track-target="checklists"
          >
            See the checklist →
          </Link>
        </span>
        <PanelDisclosure />
      </p>
    </Callout>
  );
}
