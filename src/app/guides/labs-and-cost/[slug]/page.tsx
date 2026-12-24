import { PAGE_DATES } from "@/lib/page-dates";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MorseSOS } from "@/components/MorseSOS";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { JsonLd } from "@/components/JsonLd";
import { getLabCostGuide, labCostGuides } from "@/lib/lab-cost-guides";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return labCostGuides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getLabCostGuide(slug);
  if (!guide) return {};
  const canonical = `/guides/labs-and-cost/${guide.slug}`;
  return {
    title: guide.searchTitle,
    description: guide.description,
    alternates: { canonical },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: `${SITE.url}${canonical}`,
      siteName: SITE.name,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.description,
    },
  };
}

export default async function LabCostGuidePage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;
  const guide = getLabCostGuide(slug);
  if (!guide) notFound();

  const url = `${SITE.url}/guides/labs-and-cost/${guide.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        name: guide.title,
        url,
        description: guide.description,
        audience: { "@type": "Patient" },
        inLanguage: "en-US",
        dateModified: PAGE_DATES["/guides/labs-and-cost"],
        isPartOf: { "@id": `${SITE.url}/#website` },
        citation: guide.sources.map((s) => ({ "@type": "CreativeWork", name: s.label, url: s.url })),
        author: { "@id": `${SITE.url}/#org` },
        publisher: { "@id": `${SITE.url}/#org` },
      },
      {
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <article className="sos-container lab-guide">
      <JsonLd data={jsonLd} />

      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <p className="sos-kicker m-0"><b>{guide.kicker}</b></p>
          <EvidenceBadge grade={guide.evidenceGrade} />
        </div>
        <h1 className="sos-h1">{guide.title}</h1>
        <p className="journal-byline__deck mt-4">{guide.description}</p>
        <MorseSOS className="mt-6" />
      </header>

      {/* Interactive Handoff CTA */}
      <div className="sos-card lab-guide__example mb-8">
        <p className="sos-kicker mb-2">Try an example</p>
        <p className="mb-4">
          Open the calculator with example values. It runs privately in your browser.
        </p>
        <Link
          prefetch={false}
          href={guide.handoff.href}
          data-track="tool_launched"
          data-track-scenario={guide.handoff.scenario}
          className="sos-btn sos-btn--primary"
        >
          {guide.handoff.label}
        </Link>
      </div>

      {/* Sections */}
      <div className="space-y-8">
        {guide.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="sos-h2 mb-3">{sec.heading}</h2>
            <Prose>{sec.body}</Prose>
            {sec.bullets && (
              <ul className="list-disc pl-6 mt-3 space-y-1.5 text-base">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* FAQs */}
      {guide.faqs.length > 0 && (
        <section className="mt-10 pt-8 border-t border-current/15">
          <h2 className="sos-h2 mb-4">Common questions</h2>
          <dl className="space-y-4">
            {guide.faqs.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold text-base">{f.q}</dt>
                <dd className="mt-1">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Sources */}
      <section className="mt-10 pt-6 border-t border-current/15 text-sm">
        <h2 className="sos-kicker mb-2">Named sources</h2>
        <ul className="space-y-2">
          {guide.sources.map((s) => (
            <li key={s.label}>
              <a href={s.url}>{s.label}</a> {s.citation}
            </li>
          ))}
        </ul>
      </section>

      {/* Educational Disclaimer */}
      <footer className="sos-note mt-8 border-t border-current/15 pt-4">
        {guide.disclaimer}
      </footer>
    </article>
  );
}
