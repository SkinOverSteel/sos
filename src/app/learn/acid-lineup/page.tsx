import { ArticleShell } from "@/components/ArticleShell";
import type { Metadata } from "next";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Faq } from "@/components/Faq";
import { AcidOnsetDuration } from "@/components/figures/AcidOnsetDuration";
import { JsonLd } from "@/components/JsonLd";
import { MorseSOS } from "@/components/MorseSOS";
import { Prose } from "@/components/Prose";
import { RelatedArticles } from "@/components/RelatedArticles";
import { SourcesCard } from "@/components/SourcesCard";
import { articles, articleSummary } from "@/lib/articles";
import { withReview } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE } from "@/lib/site";

const slug = "acid-lineup";
const path = "/learn/acid-lineup";
const { title } = articles.find(article => article.slug === slug)!;
const description = articleSummary(slug);

export const metadata: Metadata = {
  ...pageMetadata({ title, description, path, type: "article", ownCard: true }),
  title: { absolute: title },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: title,
  url: SITE.url + path,
  description,
  about: { "@type": "DrugClass", name: "Potassium-competitive acid blockers" },
  mentions: { "@type": "DrugClass", name: "Proton pump inhibitors" },
  audience: { "@type": "Patient" },
};

const rows = [
  ["1 · Antacid", "~2 min", "~30 min fasting, up to 3 h after food", "With symptoms", "Pennies per dose", "Constipation or diarrhea"],
  ["1 · Alginate", "Minutes", "~4 h", "After meals and at bedtime", "~$10–20 per pack", "Look for a raft-forming liquid or chewable. A swallowed capsule may work differently."],
  ["2 · H2 blocker", "30–60 min", "~10 h", "Before a trigger meal", "Low-cost generic", "Tolerance within about two weeks of daily use"],
  ["3 · PPI", "Hours, full effect in 3–4 days", "~24 h at steady state", "Usually 30–60 min before the first meal", "Low-cost generic", "Consistency matters. Check clopidogrel with omeprazole or esomeprazole."],
  ["4 · Vonoprazan", "Hours on day one", "~24 h", "With or without food", "~$199 discounted, ~$830 retail for 30 tablets", "Brand only in the US. Do not combine with rilpivirine."],
];

export default function AcidLineupPage() {
  return (
    <ArticleShell slug="acid-lineup" className="acid-lineup sos-container [&_.sos-prose+.sos-prose]:mt-4 [&_.evidence-badge+.sos-prose]:mt-3 [&_.sos-prose+.evidence-badge]:mt-5">
      <JsonLd data={withReview(jsonLd, slug)} />
      <Breadcrumbs slug={slug} />
      <p className="sos-kicker mb-3"><b>Treatment &amp; pharmacology</b></p>
      <h1 className="sos-h1 mb-4">{title}</h1>
      <ArticleMeta slug={slug} />
      <MorseSOS className="my-8" />

      <Prose>
        You finish dinner, lie down and feel the burn. Before you buy another box, ask two questions.
        What exactly did you feel? Burning behind the breastbone is heartburn. Sour liquid coming back
        up is regurgitation. Food sticking on the way down needs <a href="#alarm">prompt evaluation</a>.
        And what else are you taking? Bring the bottles or photos of the labels, including anything
        you buy without a prescription. [1, 2]
      </Prose>
      <Prose>
        If you have new or unexplained chest pain now, call 911. A heart attack can feel like indigestion.
        Don’t wait to see if an antacid helps. [1]
      </Prose>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">Why this belongs here</h2>
        <Prose>
          Reflux after a late dinner can wake you up just as you’re settling into sleep. [1] If you
          also take an <Link href="/learn/pde5-lineup">ED pill</Link> in the evening, indigestion
          can be a side effect. Note when you ate, took the pill and lay down, and when the burning
          started. That timeline can help your prescriber sort out what’s interrupting
          your <Link href="/learn/sleep-and-erections">sleep</Link> before you change a medicine.
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">The ladder, and why order matters</h2>
        <EvidenceBadge grade="established" />
        <Prose>
          Five options fit on four rungs. The first gives you two ways to handle a single episode.
          The next three reduce how much acid your stomach makes. The first question your prescriber
          needs to settle is whether you need occasional relief, daily control or time for an injured
          esophagus to heal. Severe injury can put you higher on the ladder from the start. [1, 2]
        </Prose>
        <div className="overflow-x-auto my-5" role="region" aria-label="Reflux medicines comparison" tabIndex={0}>
          <table className="w-full min-w-[760px] border-collapse text-[13px] print:min-w-0 print:text-[10px]"
            style={{ fontFamily: "var(--sos-mono)" }}>
            <caption className="text-left pb-4">
              Approximate timing and US costs, December 2026. Scroll across for precautions. [1, 2, 9, 14, 15]
            </caption>
            <thead>
              <tr>{["Rung", "Works in", "Lasts", "Timing", "Cost", "Watch"].map(label =>
                <th key={label} scope="col" style={th}>{label}</th>
              )}</tr>
            </thead>
            <tbody>
              {rows.map(([name, ...cells]) => (
                <tr key={name}>
                  <th scope="row" style={td}>{name}</th>
                  {cells.map(cell => <td key={cell} style={td}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <AcidOnsetDuration />
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">Neutralizers and the raft</h2>
        <EvidenceBadge grade="established" />
        <Prose>
          An antacid neutralizes acid already in your stomach. It can ease a burn in minutes.
          If the part that bothers you is food coming back up when you bend over, ask about an alginate.
          After a meal, a pocket of acid can sit near the top of your stomach. A raft-forming alginate
          makes a floating gel over that pocket, so less of it washes back up. Some products combine
          both ingredients. Check the label for the raft-forming formulation. [9, 10]
        </Prose>
        <Prose>
          In pooled trials, more people got symptom relief with alginates than with placebo or antacids.
          In a separate trial, adding an alginate helped people who still had symptoms on a daily
          proton pump inhibitor (PPI). The product tested matters because formulations vary. [9–11]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">H2 blockers and the predictable meal</h2>
        <EvidenceBadge grade="established" />
        <Prose>
          If Friday dinner reliably wakes you at midnight, famotidine is worth discussing.
          It blocks one of the signals that tells your stomach to make acid. Taken before a known
          trigger, it can cover much of the night. With daily use, the effect can fade within days
          to about two weeks. That tolerance limits its usefulness for continuous control. [1, 15]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">PPIs and the breakfast question</h2>
        <EvidenceBadge grade="established" />
        <Prose>
          “When did you eat after taking it?” is a useful question if omeprazole felt hit or miss.
          Food switches on the acid pumps that most PPIs target. A once-daily PPI usually works best
          30–60 minutes before your first meal. If you skip breakfast, tell your prescriber when you
          actually eat. It can take three to four days of consistent use to get the full effect. [1]
        </Prose>
        <Prose>
          For typical heartburn or regurgitation without warning signs, the American College of
          Gastroenterology recommends an eight-week PPI trial. Agree on a review date. Roughly a third
          of people still report symptoms on a PPI. Once you’ve checked the timing, your clinician may
          suggest endoscopy or reflux monitoring to see whether acid is still the problem. [1, 6]
        </Prose>
        <EvidenceBadge grade="emerging" />
        <Prose>
          A study of drug safety reports found an association between omeprazole and erectile
          dysfunction. These reports can’t tell us whether omeprazole caused the change or how often
          it happens. If you notice a change, bring the timeline to your prescriber. [18]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">What vonoprazan changes</h2>
        <EvidenceBadge grade="established" />
        <Prose>
          Vonoprazan (Voquezna) is a potassium-competitive acid blocker, or P-CAB. It temporarily
          takes the spot potassium needs for the pump to release acid. It works on day one without
          acid activation, and you can take it with or without food. Several enzymes process it.
          In label studies, differences in how fast people metabolized drugs through CYP2C19 had
          little effect on vonoprazan exposure. [2]
        </Prose>
        <Prose>
          The FDA label reports three different outcomes. Ask which one matters for you. [2]
        </Prose>
        <ul className="list-disc pl-6 space-y-4 my-5">
          <li><Prose>
            <strong>Healing visible injury.</strong> At week 2 or 8, 93% on vonoprazan and 85% on
            the PPI lansoprazole had complete healing. The overall result met the trial’s
            noninferiority standard, meaning vonoprazan worked at least about as well. In severe
            disease (Los Angeles grade C or D), vonoprazan was superior at week 2, with 70% healed
            versus 53%. [2, 13]
          </Prose></li>
          <li><Prose>
            <strong>Staying healed.</strong> Among people whose esophagus had healed, 79% on
            vonoprazan and 72% on lansoprazole were still healed at week 24. [2]
          </Prose></li>
          <li><Prose>
            <strong>Days without heartburn.</strong> In people without visible erosions, 45% of
            24-hour periods were heartburn-free on vonoprazan versus 28% on placebo over four weeks.
            That works out to about five extra clear days in a month. This trial compared vonoprazan
            with placebo, so it can’t tell you how many days you’d gain by switching from a PPI. [2–4]
          </Prose></li>
        </ul>
        <EvidenceBadge grade="emerging" />
        <Prose>
          What if a scope still shows injury after a PPI? A review of smaller studies found healing
          rates of about 89–92% with vonoprazan at four or eight weeks. The estimates came from
          different groups. For persistent symptoms without erosions, the evidence is less certain.
          Ask your clinician what testing would help before switching. [6, 7]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">When the extra cost buys little</h2>
        <Prose>
          If you get mild heartburn twice a month, how many good days could a daily prescription add?
          If a generic PPI already keeps you comfortable and your esophagus healed, the newest option
          may offer little extra. Vonoprazan is brand only in the US. Your plan may require a PPI
          trial first. There’s also less experience with years of continuous use. [5, 8, 12, 13]
        </Prose>
      </section>

      <Callout tone="alert">
        <h2 className="sos-h2 mb-3">Check these interactions before you switch</h2>
        <EvidenceBadge grade="high-risk" />
        <Prose>
          <strong>Do not take vonoprazan with rilpivirine.</strong> The combination is contraindicated.
          Avoid it with atazanavir or nelfinavir. Don’t interrupt HIV treatment. Have your pharmacist
          contact the prescriber about a compatible option. [2]
        </Prose>
        <Prose>
          Strong and moderate CYP3A4 inducers can lower vonoprazan exposure by an estimated 80% and
          50%, respectively. The label advises avoiding both. Vonoprazan also weakly inhibits CYP3A
          and inhibits CYP2C19. It can weaken clopidogrel’s antiplatelet effect and raise levels of
          citalopram or cilostazol. [2]
        </Prose>
        <Prose>
          Less stomach acid can reduce absorption of iron salts, ketoconazole, itraconazole,
          erlotinib, dasatinib, nilotinib and mycophenolate mofetil. Bring the full list to your
          pharmacist. For a chromogranin A blood test or a secretin stimulation test, ask the ordering
          clinician to arrange the label’s pause of at least four weeks before testing. [2]
        </Prose>
      </Callout>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">What to review at the next refill</h2>
        <EvidenceBadge grade="emerging" />
        <Prose>
          Beyond about a year, the safety record for P-CABs is still developing. Vonoprazan’s label
          flags low magnesium, which can also lower calcium and potassium, vitamin B12 deficiency
          and fundic gland polyps, especially after a year. Other warnings include fractures,
          <em> C. difficile</em> diarrhea and kidney inflammation (tubulointerstitial nephritis).
          Ask which risks apply to you and whether you need <Link href="/learn/read-your-labs">lab checks</Link>. [2, 8]
        </Prose>
        <Prose>
          Ask for the shortest effective course and a date to reassess it. Severe erosive disease
          often needs ongoing treatment. If you’re considering stopping a PPI, the reason you started
          matters, especially if it also protects you from bleeding. [1, 16]
        </Prose>
        <EvidenceBadge grade="emerging" />
        <Prose>
          A temporary surge in acid after stopping a PPI can bring back the burn for a week or two.
          How intense that rebound will be is hard to predict. Ask about a step-down plan and when
          to call if the burning continues. [1, 16]
        </Prose>
      </section>

      <div id="alarm">
        <Callout tone="alert">
          <h2 className="sos-h2 mb-3">When reflux might be something else</h2>
          <EvidenceBadge grade="high-risk" />
          <Prose>
            <strong>Call 911 for possible heart-related chest pain.</strong> Pressure, shortness of
            breath, sweating or pain spreading to an arm or jaw can be signs. Vomiting blood, black
            tarry stools or food stuck so you can’t swallow saliva also need emergency care.
            The <Link href="/support">emergency support page</Link> lists ways to get help. [1]
          </Prose>
          <Prose>
            Trouble swallowing, pain with swallowing, unexplained weight loss, anemia, visible
            bleeding or persistent vomiting need prompt assessment. Ask about upper endoscopy,
            a scope that lets the clinician see the lining and take samples. Bring up new symptoms
            after age 60 promptly, too. Your history helps determine whether you need a scope. [1]
          </Prose>
        </Callout>
      </div>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">What you might pay</h2>
        <Prose>
          <strong>US price examples, December 21, 2026.</strong> For 30 Voquezna tablets, compare
          roughly $830 retail with about $199 on a discount card. Generic omeprazole can cost
          pennies per dose. Ask the pharmacy for today’s quote for the same quantity and strength. [14]
        </Prose>
        <Prose>
          Eligible people with commercial coverage may pay as little as $25 for 30 days at retail.
          If Medicare or another government plan denies coverage, the manufacturer lists a separate
          $55 cash option outside insurance. Check eligibility and compare <Link href="/learn/what-it-costs">the
          full cost</Link> before you <Link href="/directory">choose a pharmacy</Link>. [17]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">The bottom line</h2>
        <Prose>
          Start with a week of notes. Record when you eat, what comes back up and whether it wakes
          you. Bring up alcohol, weight changes, blood pressure and <Link href="/learn/other-side-of-the-pump">stimulants</Link>.
          If you snore or wake gasping, ask about <Link href="/learn/sleep-and-erections">sleep apnea</Link>.
          Like a <Link href="/learn/ed-workup">change in erections</Link>, recurring reflux is a
          reason to look at the whole picture. [1]
        </Prose>
        <Prose>
          For occasional symptoms without warning signs, the first two rungs may be enough.
          Frequent symptoms may warrant a properly timed PPI trial. Vonoprazan is worth discussing
          when injury is severe, reflux persists despite a well-timed PPI, or your meal schedule
          makes that timing unworkable. Ask, “What are we trying to improve, and when will we
          know whether it helped?” [1, 2, 6]
        </Prose>
      </section>

      <SourcesCard slug={slug} />
      <Faq slug={slug} />
      <RelatedArticles slug={slug} />
    </ArticleShell>
  );
}

const th: React.CSSProperties = {
  textAlign: "left",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  fontSize: "11px",
  color: "var(--sos-copper-hot)",
  padding: "0 14px 10px 0",
  borderBottom: "1px solid var(--sos-line)",
  whiteSpace: "nowrap",
};

const td: React.CSSProperties = {
  textAlign: "left",
  color: "var(--sos-text-md)",
  padding: "12px 14px 12px 0",
  borderBottom: "1px solid var(--sos-line-soft)",
  verticalAlign: "top",
};
