import Link from "next/link";

/**
 * What a Near Me listing means, in one place. It sits above the listings, so a
 * reader meets it before a clinic's name rather than after the last one.
 */
export function ListingNotice() {
  return (
    // Whole-pixel lines, so the map below stays on the pixel grid.
    <p className="sos-note my-5" style={{ lineHeight: "1.375rem" }}>
      <strong>Listed, not reviewed.</strong> These businesses come from public registries. We have
      not checked their care, and none paid to appear. This is wayfinding, not a referral.{" "}
      <Link prefetch={false} href="/directory">Compare the providers we score →</Link>
    </p>
  );
}
