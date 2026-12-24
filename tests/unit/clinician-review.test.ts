import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ReviewStatus } from "@/components/ReviewStatus";
import { ReviewerProfile } from "@/components/ReviewerProfile";
import { articles } from "@/lib/articles";
import { withReview } from "@/lib/jsonld";
import { LAB_PANELS } from "@/lib/labs";
import { LabsCallout } from "@/components/LabsCallout";
import { clinicianReview, lastChanged } from "@/lib/review";
import { reviewers, type Reviewer } from "@/lib/reviewers";

// A fixture only. It must never appear in src/lib/reviewers.ts.
const fixture: Reviewer = {
  slug: "test-fixture", name: "Test Fixture", credentials: "MD", specialty: "Urology",
  licenseUrl: "https://example.org/license", licenseChecked: "2026-12-01", disclosure: "None.",
};
const signed = { slug: "sample", clinicianReview: { by: fixture.slug, date: "2026-12-10" } };

test("published reviewers carry a complete public record", () => {
  expect(new Set(reviewers.map(r => r.slug)).size).toBe(reviewers.length);
  for (const r of reviewers) {
    for (const value of [r.name, r.credentials, r.specialty, r.disclosure]) expect(value.trim(), r.slug).toBeTruthy();
    expect(r.slug).toMatch(/^(?!editorial-desk$)[a-z0-9-]+$/);
    expect(new URL(r.licenseUrl).protocol).toBe("https:");
    expect(new Date(r.licenseChecked).toISOString().slice(0, 10)).toBe(r.licenseChecked);
    expect(`${r.name} ${r.licenseUrl}`).not.toMatch(/fixture|placeholder|example\.|tbd|pending/i);
  }
});

test("no sign-off renders as editorial review, never as medical review", () => {
  expect(clinicianReview({ slug: "sample" }, [fixture])).toBeNull();
  const html = renderToStaticMarkup(createElement(ReviewStatus, { review: null }));
  expect(html).toContain("Editorial review, no clinician credited.");
  expect(html).not.toContain("Medically reviewed");
});

test("a sign-off by someone outside the registry fails the build", () => {
  expect(() => clinicianReview(signed, [])).toThrow(/unknown clinician reviewer/);
});

test("a sign-off names the clinician, credential and date", () => {
  const review = clinicianReview(signed, [fixture]);
  const html = renderToStaticMarkup(createElement(ReviewStatus, { review }));
  expect(html).toContain("Medically reviewed by");
  expect(html).toContain("Test Fixture, MD");
  expect(html).toContain('href="/authors/test-fixture"');
  expect(html).toContain('dateTime="2026-12-10"');
  expect(html).not.toContain("Edited since");
});

test("an edit after the sign-off is disclosed beside it", () => {
  const review = clinicianReview({ ...signed, updated: "2026-12-11" }, [fixture]);
  expect(renderToStaticMarkup(createElement(ReviewStatus, { review }))).toContain("Edited since this review.");
});

test("the profile shows the license record and disclosure", () => {
  const html = renderToStaticMarkup(createElement(ReviewerProfile, { reviewer: fixture, articles: [] }));
  expect(html).toContain(fixture.licenseUrl);
  expect(html).toContain(fixture.disclosure);
  expect(html).toContain('"honorificSuffix":"MD"');
});

test("structured data separates the review date from the last edit", () => {
  for (const a of articles) {
    const ld = withReview({}, a.slug) as Record<string, unknown>;
    expect(ld.dateModified, a.slug).toBe(lastChanged(a));
    if (a.clinicianReview) continue;
    expect(ld.lastReviewed, a.slug).toBe(a.reviewed);
    expect((ld.reviewedBy as { "@type": string })["@type"], a.slug).toBe("Organization");
  }
});

test("each lab callout opens a checklist that exists", () => {
  const ids = LAB_PANELS.map(p => p.id);
  for (const variant of ["baseline", "monitoring", "inputs", "ed"] as const) {
    const html = renderToStaticMarkup(createElement(LabsCallout, { variant }));
    expect(ids).toContain(html.match(/href="\/labs#([\w-]+)"/)?.[1]);
  }
});
