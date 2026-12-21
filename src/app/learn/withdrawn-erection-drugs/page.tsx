import { ArticleShell } from "@/components/ArticleShell";
import { articleSummary } from "@/lib/articles";
import type { Metadata } from "next";
import { MorseSOS } from "@/components/MorseSOS";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { withReview } from "@/lib/jsonld";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourcesCard } from "@/components/SourcesCard";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const articleDescription = articleSummary("withdrawn-erection-drugs");

export const metadata: Metadata = {
  title: "What happened to these nine ED treatments and products?",
  description: articleDescription,
  alternates: { canonical: "/learn/withdrawn-erection-drugs" },
  openGraph: {
    title: "What happened to these nine ED treatments and products?",
    description: articleDescription,
    url: `${SITE.url}/learn/withdrawn-erection-drugs`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "What happened to these nine ED treatments and products?",
    description: articleDescription,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "What happened to these nine ED treatments and products?",
  url: `${SITE.url}/learn/withdrawn-erection-drugs`,
  description: articleDescription,
  about: { "@type": "MedicalCondition", name: "Erectile dysfunction" },
  audience: { "@type": "Patient" },
};

export default function WithdrawnErectionDrugsPage() {
  return (
    <ArticleShell slug="withdrawn-erection-drugs" className="sos-container">
      <JsonLd data={withReview(jsonLd, "withdrawn-erection-drugs")} />
      <Breadcrumbs slug="withdrawn-erection-drugs" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Treatment &amp; pharmacology</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        What happened to these nine ED treatments and products?
      </h1>
      <ArticleMeta
        slug="withdrawn-erection-drugs"
        gradeNote="The sources include trial reports, regulatory records and company statements. The ranking is our editorial judgment."
      />

      <MorseSOS style={{ margin: "34px 0" }} />

      {/* Safety callout: read first */}
      <aside
        role="note"
        className="sos-card"
        style={{
          border: "1.5px solid var(--sos-emergency)",
          background: "var(--sos-emergency-glow)",
          marginBottom: "40px",
        }}
      >
        <p className="sos-kicker" style={{ color: "var(--sos-emergency)", marginBottom: "8px" }}>
          Read this first
        </p>
        <Prose size="base">
          Some products sold as natural sexual aids contain undeclared
          drugs related to sildenafil or tadalafil. Combining them with
          nitrates can cause a dangerous drop in blood pressure.
          Seek emergency care now for chest pain, fainting, an erection
          lasting four hours or longer, or severe pain sooner.
          Our{" "}
          <Link href="/learn/priapism-clock">priapism clock</Link>{" "}explains
          why the four-hour line matters.
        </Prose>
      </aside>

      <Prose style={{ marginBottom: "40px" }}>
        An old forum post mentions a tablet you can’t find at your pharmacy.
        Was it withdrawn, sold in another country or only studied in trials?
        Those are different histories. Here’s how to read the records behind
        nine products and spot gaps in what a seller tells you.
      </Prose>

      <Section title="The rubric, so you can argue with it">
        <Prose size="base" style={{ marginBottom: "12px" }}>
          Three questions per entry, scored zero to three, worst score wins:
        </Prose>
        <Prose size="base" style={{ marginBottom: "12px" }}>
          <strong>Evidence at launch.</strong>{" "}Was there a controlled trial
          before the first customer paid?{" "}
          <strong>Harm.</strong>{" "}What actually happened to the people who used
          it?{" "}
          <strong>Honesty of marketing.</strong>{" "}Did the seller describe the
          product as it was?
        </Prose>
        <p className="sos-note">
          A drug can fail with a perfect score on all three. Several on this
          list did, and they are near the bottom, which is where the good ideas
          that did not work belong. The top of the list is reserved for products
          that were never really trying.
        </p>
      </Section>

      <Section title="Control group: the one that stayed">
        <div className="sos-card" style={{ borderLeft: "3px solid var(--sos-copper)" }}>
          <h3 className="sos-h2" style={{ fontSize: "13px", marginBottom: "8px" }}>
            MUSE (alprostadil urethral pellet), approved 1996, still here
          </h3>
          <Prose size="base">
            Before the countdown, a reference point. MUSE is an alprostadil pellet
            placed in the urethra with an applicator, approved by the FDA in 1996
            and still carrying a current label. It is not popular, it is not
            elegant, and its label warns plainly about priapism and
            blood-pressure drops. [1] But it went through trials, it told the truth
            about itself, and the regulator kept it. Every product below fell
            short of that bar somewhere. Keep MUSE in mind as the floor.
          </Prose>
        </div>
      </Section>

      <Section title="9. Topiglan and Vitaros: alprostadil cream">
        {renderEntry({
          what: <>Topiglan and Vitaros were developed as topical forms of alprostadil, a medicine also used in penile injections. [2]</>,
          why: "A cream offered a way to use alprostadil without a needle.",
          pulled: <>Vitaros has UK prescribing information for erectile dysfunction. [3] That label covers one product in one market. It doesn’t explain what happened to Topiglan.</>,
          learned: "If you see a cream advertised online, check the exact product and its local approval with a pharmacist. Sharing an ingredient doesn’t make two products interchangeable.",
        })}
      </Section>

      <Section title="8. Uprima: sublingual apomorphine">
        {renderEntry({
          what: "A dopamine agonist dissolved under the tongue, marketed by Abbott as Uprima and by Takeda as Ixense. A central lever on arousal rather than peripheral hydraulics. We covered the pharmacology and its compounded revival in the apomorphine troches piece.",
          why: <>It was the first serious oral competitor to sildenafil, it worked through a different mechanism, and in more than 5,000 trial participants the 3 mg dose produced erections firm enough for intercourse in 49.4% of attempts against a 24.3% baseline. [4] That is a real effect, honestly measured.</>,
          pulled: <>Fainting. Public Citizen&apos;s June 2000 letter to the FDA counted roughly one man in thirty with syncope or hypotension at the 4 mg dose, including one who lost consciousness while driving. [5] An FDA advisory committee had voted 9 to 3 that the benefit outweighed the risk; TAP withdrew the US application anyway. Europe approved it in May 2001, and the marketing authorisation was allowed to expire in May 2006, in the EMA&apos;s words for commercial reasons. [6] Modest efficacy plus nausea is not a business against Viagra.</>,
          learned: "Uprima did everything right and still lost, which is the point. The trials were real, the numbers were published, the side effect was disclosed, and the market delivered the verdict. Read the apomorphine troches piece for what happened when the same molecule came back without the trials.",
        })}
        <p className="sos-note" style={{ marginTop: "12px" }}>
          Pharmacology and the compounded revival:{" "}
          <Link href="/learn/apomorphine-troches">Apomorphine&apos;s second act</Link>.
        </p>
      </Section>

      <Section title="7. Nasal apomorphine: the launch that never happened">
        {renderEntry({
          what: <>Nastech Pharmaceutical&apos;s intranasal apomorphine spray, developed in the early 2000s for erectile dysfunction and female sexual dysfunction, meant to deliver the drug faster and with less nausea than the sublingual tablet. [8]</>,
          why: "Uprima had proved the mechanism and demonstrated the problem. A spray that hit faster and avoided the fainting would have owned the niche. Pharmacia licensed it in 2002, then handed it back in 2003 to satisfy antitrust concerns from the Pfizer merger. A company selling Viagra could not also own Viagra's rival.",
          pulled: <>It was never pulled because it never launched. Nastech&apos;s 2004 Phase II maximum-tolerated-dose study reported no fainting across roughly 700 doses and nausea under 2% at the lower doses [7], then the program went to the FDA for guidance and simply faded from the company&apos;s filings. No Phase III, no approval, no product.</>,
          learned: "A better delivery route does not fix a modest drug. The nose solved apomorphine's tolerability problem and left its efficacy problem exactly where it was, and nobody was going to fund a Phase III against a pill that already worked better.",
        })}
      </Section>

      <Section title="6. Papaverine: the injection before alprostadil">
        {renderEntry({
          what: "A smooth-muscle relaxant, originally an opium-poppy alkaloid, injected directly into the corpus cavernosum. Ronald Virag reported it in 1982, and for the rest of that decade it was the intracavernosal drug, often mixed with phentolamine. Papaverine is still one of the three ingredients in compounded trimix.",
          why: "Because it worked, and nothing else did. Before 1982 the options were implants or nothing. A drug that produced a reliable erection on demand in men with vascular disease was a genuine revolution, and every injection program since descends from it.",
          pulled: <>Nobody banned it; alprostadil replaced it. The harm was documented in the follow-up. A 1990 Cleveland Clinic series of 100 men on papaverine with or without phentolamine found a fibrotic complication rate of 31% at twelve months, correlated with the number of injections. [9] Priapism after a diagnostic papaverine dose ran 2.7% in a 672-man series and 5% in a 495-man series. [10, 11] When intracavernosal alprostadil arrived, a 1996 review put its priapism and fibrosis rates at 4% and 8% [12], and the field moved.</>,
          learned: "First-generation drugs pay the tuition. Papaverine's fibrosis and priapism numbers are why modern injection programs monitor, why alprostadil became the base, and why the four-hour rule is printed on every handout. The idea was excellent. The molecule was wrong.",
        })}
        <p className="sos-note" style={{ marginTop: "12px" }}>
          How modern injection therapy works and what it costs:{" "}
          <Link href="/learn/penile-injections">penile injections</Link>.
        </p>
      </Section>

      <Section title="5. Vasomax: oral phentolamine">
        {renderEntry({
          what: <>Vasomax was an oral form of phentolamine, an alpha blocker studied for erectile dysfunction. [13]</>,
          why: "Researchers wanted to see whether a tablet could help men get an erection without an injection.",
          pulled: <>Zonagen announced a manufacturing agreement with Schering-Plough. [14] That announcement documents the company’s plans. It gives no reason for a US regulatory decision.</>,
          learned: "When reading about a new tablet, look for trial results in people with ED and check whether the product is approved where you live.",
        })}
      </Section>

      <Section title="4. Yohimbine: a century without a trial">
        {renderEntry({
          what: "An alpha-2 antagonist from the bark of the West African yohimbe tree, used for erectile dysfunction since the 1800s and sold in the US for decades as a prescription tablet under names like Yocon, without ever holding an FDA approval for that use.",
          why: <>It predates the rules. Yohimbine was on the market before anyone required proof, and once sildenafil arrived in 1998 nobody was going to fund the trials for an unpatentable century-old alkaloid. Alvaro Morales&apos;s 2000 review put it plainly: meta-analyses of the few small trials favour it over placebo, and properly designed human studies have never been done. [15]</>,
          pulled: <>In two directions. In 1989 the FDA&apos;s over-the-counter aphrodisiac rule listed yohimbine and yohimbine hydrochloride by name among ingredients that cannot be generally recognized as safe and effective, and made non-compliant OTC products subject to regulatory action after January 1990. [16] The prescription tablets lingered as unapproved drugs. Yohimbe bark then re-entered through the supplement door, where NIH&apos;s complementary-medicine center notes a 2015 analysis found most products do not state their yohimbine content, the amounts vary widely, and the compound is linked to arrhythmia, blood-pressure problems, heart attacks, and seizures. [17]</>,
          learned: "No trial means no dose, no interaction data, and no way to know what is in the bottle. Yohimbine may even work a little; we will probably never find out, and it has been sold to men on that uncertainty for a hundred years. That is a bad idea that got grandfathered in.",
        })}
      </Section>

      <Section title="3. ExtenZe: enlargement in a capsule">
        {renderEntry({
          what: "An herbal capsule marketed by Biotab Nutraceuticals with a celebrity spokesman and a promise, repeated in every ad, that it would make a man larger.",
          why: "Because the claim is unfalsifiable at the point of sale and the category was unregulated. As a dietary supplement it needed no trial, and the enlargement promise reaches a customer who is embarrassed to ask anyone whether it is true.",
          pulled: <>Twice by the same prosecutor. In 2006 the Orange County District Attorney obtained a $300,000 settlement against Biotab&apos;s principals over the enlargement claims, with an injunction against repeating them. In July 2011 the same office obtained $1.75 million, at the time the largest settlement in the county&apos;s history for violating a prior injunction, for continuing to make the claim without substantiation, charging customers for unordered product, failing to process refunds, and selling lots that exceeded California&apos;s lead limit without a Proposition 65 warning. [18]</>,
          learned: "There is no oral pill that increases penile size, and there has never been one. A product that says otherwise is telling you what it thinks of you. The lead was a bonus. Our enhancement piece covers what the evidence actually supports.",
        })}
        <p className="sos-note" style={{ marginTop: "12px" }}>
          What the evidence says about size and enhancement:{" "}
          <Link href="/learn/enhancement">enhancement</Link>.
        </p>
      </Section>

      <Section title="2. Enzyte: Smilin&apos; Bob and the auto-ship">
        {renderEntry({
          what: <>Berkeley Premium Nutraceuticals&apos; &quot;once-daily tablet for natural male enhancement,&quot; sold nationally from 2001 with the grinning Smilin&apos; Bob television character [21], fabricated customer-satisfaction surveys reporting 96% approval, and physicians credited with the formula who did not exist.</>,
          why: "The same customer as ExtenZe, reached at far greater scale, with a business model built on a free trial that silently enrolled buyers in recurring credit-card charges. The product barely mattered. The billing did.",
          pulled: <>By a federal jury. In February 2008 founder Steven Warshak was convicted on 93 counts including conspiracy, mail fraud, bank fraud, and money laundering; the indictment described roughly $100 million taken from consumers and banks through the auto-ship scheme and deliberate double-charging to manipulate refund statistics. [20] He was sentenced to 25 years, later reduced to 10, and the Department of Justice eventually returned about $24 million in forfeited funds to more than 138,000 victims. [19]</>,
          learned: "When the ad has a fake doctor, the science was never the product. Enzyte is the template for every subscription supplement funnel that followed it, and the reason we read the cancellation terms before we read the ingredient list.",
        })}
      </Section>

      <Section title="1. The gas-station wave: Rhino and the hidden-drug capsules">
        {renderEntry({
          what: <>Hundreds of products, mostly capsules sold at convenience stores, gas stations, and online marketplaces under names like Gold Rhino 25000, Black Rhino, Rhino 7, and countless others, labelled as herbal and found on FDA laboratory analysis to contain undeclared sildenafil, tadalafil, or chemical analogs of them such as sulfoaildenafil and dimethylsildenafil. [23, 24]</>,
          why: "Because the drug works and the label lies. A capsule with real PDE5 inhibitor in it produces a real effect, which generates real word of mouth for a product that never has to disclose what it contains, pass a manufacturing inspection, or warn anyone about nitrates.",
          pulled: <>Continuously, and never entirely. The FDA&apos;s public list of tainted sexual-enhancement and energy products runs to more than four hundred notifications since 2012, and the agency states the list covers only a small fraction of what is on the market. [22] In November 2018 it issued a blanket warning against Rhino-branded products after identifying more than 25 variants with hidden drugs since 2007, citing reports of chest pain, severe headaches, and prolonged erections that ended in surgery and hospitalisation for dangerous blood-pressure drops. [25]</>,
          learned: "This is the worst idea on the list because it combines every failure above it: no trial, real pharmacological harm, and a label that is a lie by design. The analogs are the tell. Sulfoaildenafil exists for one reason, to be a sildenafil that a basic sildenafil test does not catch. The men hurt by these products were not reckless; most did not know they were taking a drug at all.",
        })}
        <p className="sos-note" style={{ marginTop: "12px" }}>
          How to read what you are actually buying, and the cousin category of
          honey sachets:{" "}
          <Link href="/learn/product-forms">product forms</Link>{" "}and{" "}
          <Link href="/learn/honey-packets">honey packets</Link>.
        </p>
      </Section>

      <Section title="How to check a treatment claim">
        <Prose size="base">
          Ask a pharmacist to check the exact ingredients and whether the
          product is approved for ED where you live. Look for studies that
          report both the benefits and the side effects for that formulation.
          For common options, compare the{" "}
          <Link href="/learn/pde5-lineup">PDE5 lineup</Link>, understand the{" "}
          <Link href="/learn/product-forms">product forms</Link>{" "}you might be
          offered, and if something is not working, get the{" "}
          <Link href="/learn/ed-workup">workup</Link>{" "}rather than the next
          capsule off the counter.
        </Prose>
      </Section>

      <SourcesCard slug="withdrawn-erection-drugs" />
      <Faq slug="withdrawn-erection-drugs" />
      <RelatedArticles slug="withdrawn-erection-drugs" />
    </ArticleShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginTop: "44px" }}>
      <h2 className="sos-h2" style={{ marginBottom: "16px" }}>{title}</h2>
      {children}
    </section>
  );
}

function renderEntry({
  what,
  why,
  pulled,
  learned,
}: {
  what: React.ReactNode;
  why: React.ReactNode;
  pulled: React.ReactNode;
  learned: string;
}) {
  const rows: [string, React.ReactNode][] = [
    ["What it was", what],
    ["Why it was sold", why],
    ["Why it was pulled", pulled],
    ["What we learned", learned],
  ];
  return (
    <div className="sos-card" style={{ borderLeft: "3px solid var(--sos-copper)" }}>
      {rows.map(([label, text], i) => (
        <div key={label} style={{ marginBottom: i === rows.length - 1 ? 0 : "14px" }}>
          <p className="sos-kicker" style={{ marginBottom: "4px" }}>{label}</p>
          <Prose size="base">{text}</Prose>
        </div>
      ))}
    </div>
  );
}
