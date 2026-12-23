import { BackLink } from "@/components/SourcesCard";
import { CitationLinks } from "@/components/CitationLinks";
import { Callout } from "@/components/Callout";
import { Faq } from "@/components/Faq";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { ArticleShell } from "@/components/ArticleShell";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { RelatedArticles } from "@/components/RelatedArticles";
import { JsonLd } from "@/components/JsonLd";
import { withReview } from "@/lib/jsonld";
import { articles } from "@/lib/articles";
import { SOURCES } from "@/lib/sources";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const slug = "miami-vegas-after-dark";
const article = articles.find(item => item.slug === slug)!;
const canonical = "/learn/" + slug;
export const metadata = {
  title: "Miami and Vegas nightlife for lifters",
  description: article.summary,
  alternates: { canonical },
  openGraph: {
    title: article.title,
    description: article.summary,
    url: `${SITE.url}${canonical}`,
    siteName: SITE.name,
    type: "article" as const,
  },
  twitter: {
    card: "summary_large_image" as const,
    title: article.title,
    description: article.summary,
  },
};
const toc = [
  { id: "weekend", label: "The weekend" },
  { id: "training", label: "The gym math" },
  { id: "mixing", label: "Two dangerous bets" },
  { id: "help", label: "When to call 911" },
  { id: "ride", label: "The ride home" },
];

export default function MiamiVegasAfterDark() {
  return (
    <ArticleShell slug="miami-vegas-after-dark" toc={toc}>
      <JsonLd data={withReview({
        "@context": "https://schema.org", "@type": "MedicalWebPage",
        name: article.title, description: article.summary, url: SITE.url + canonical,
      }, slug)} />
      <Breadcrumbs slug={slug} />
      <p className="sos-kicker"><Link href="/reputation-vs-label#sin-dept">Sin Dept.</Link> · Quality &amp; safety</p>
      <h1 className="sos-h1">{article.title}</h1>
      <ArticleMeta slug={slug} gradeNote="High risk applies to drug interactions, overdose and drowsy driving. The nights out are illustrative scenes." />

      <section>
        <h2 id="weekend">Which part would you pay for twice?</h2>
        <Prose>
          In Miami, it’s the first ten minutes on the terrace when the DJ
          finally plays the track you came for. In Vegas, it’s six friends
          squeezed into a diner booth after the show. You’d fly back for either.
        </Prose>
        <Prose>
          Would you fly back for the last two hours you spent on a hotel couch
          waiting for somebody else to be ready to leave?
        </Prose>
        <Prose>
          Watch the veteran bodybuilder who orders a club soda, dances harder
          than anybody and leaves while the place is still good. Maybe it took
          years of missed Sundays to figure out which part of the night was
          worth keeping. <strong>You can borrow that lesson.</strong>
        </Prose>
        <Prose>
          Before you go, pick the part you came for. Keep enough money for
          your own ride and tell one friend when you plan to leave.
          “I’m heading out after this set. Want to split a car?” gives
          somebody else an easy way out too.
        </Prose>
      </section>

      <section>
        <h2 id="training">What actually changes as you get bigger?</h2>
        <Prose>
          A few years under the bar can change what a missed session costs
          you. Maybe you booked a coach, arranged childcare or finally found
          a training partner who shows up at seven. You have a reason to be
          there that you didn’t have at 21.
        </Prose>
        <Prose>
          In a 2024 US survey, 26.7% of adults aged 18 to 25 reported binge
          drinking in the previous month, compared with 11.4% of those 65 and
          older. Those are two different groups. The survey can’t tell us
          whether an individual will drink less as they age or whether gaining
          muscle has anything to do with it. [1, 2]
        </Prose>
        <Prose>
          Here’s the number worth taking into the group chat. Only 47.5% of
          18-to-25-year-olds reported <em>any</em> drinking that month. The
          people ordering another round are easy to count. It’s harder to
          spot everyone who quietly passed. [1]
        </Prose>
        <EvidenceBadge grade="emerging" />
        <Prose>
          As for the claim that a drink wipes out a workout, one frequently
          cited experiment involved eight active men and heavy drinking.
          Muscle protein synthesis was lower in the hours after exercise
          even with protein on board. Nobody measured how much muscle a
          lifter would gain over a year with an occasional beer. [3]
        </Prose>
      </section>

      <section>
        <h2 id="mixing">Two bets your size won’t cover</h2>
        <EvidenceBadge grade="high-risk" />
        <Prose>
          <strong>“I’m off alcohol, so GHB is safer.”</strong> Skipping alcohol
          removes one dangerous interaction. GHB alone can slow breathing
          and cause coma. The prescription form, sodium oxybate, carries a
          boxed warning even under medical supervision. The{" "}
          <Link href="/reputation-vs-label/xyrem">Xyrem label</Link> covers
          specific narcolepsy symptoms. It offers no evidence for recovering
          after leg day. [4]
        </Prose>
        <Prose>
          <strong>“That pill was for sex. It doesn’t count.”</strong> If you
          took sildenafil (Viagra), it counts. Combining it with nitrite
          poppers can make blood pressure fall dangerously low. Don’t mix
          them. If you need care, give the team both names and roughly when
          you took each. You can skip the story about who you were with. [5, 6]
        </Prose>
      </section>

      <section>
        <h2 id="help">When the group says to let them sleep</h2>
        <Callout label="Possible overdose · US" tone="alert">
          <Prose size="base">
            <strong>Call <a href="tel:911">911</a> now</strong> if someone
            won’t wake up, has trouble breathing, collapses or has a seizure.
            If you suspect an overdose, call even if you don’t know what they
            took. Stay with them and follow the dispatcher’s instructions. [7, 8]
          </Prose>
        </Callout>
        <Prose>
          If opioids could be involved and naloxone is available, give it.
          Someone else can meet the medics at the entrance. In a hotel,
          give the dispatcher the tower, floor and room number. In a club,
          send a friend to guide responders through the crowd. [8]
        </Prose>
        <Prose>
          For a possible poisoning without emergency symptoms, call US Poison
          Control at <a href="tel:+18002221222">1-800-222-1222</a> right away. [7]
        </Prose>
      </section>

      <section>
        <h2 id="ride">The sober friend can still be too tired to drive</h2>
        <Prose>
          It’s five in the morning. You’re the only one who skipped the drinks,
          so somebody hands you the valet ticket. You can hand it back.
          Drowsy-driving crashes are especially common between midnight and
          6 a.m. Coffee can leave you feeling more alert while you’re still
          capable of falling asleep for seconds at the wheel. Get a ride
          with a rested, sober driver. [9]
        </Prose>
        <Prose>
          On Sunday, open your training log. Next to the sets and reps,
          write down the last thing you’re glad you stayed for and what
          time it ended. There’s your exit time for next weekend.
        </Prose>
      </section>

      <div className="sos-card sos-card--deep journal-sources">
        <CitationLinks />
        <p className="sos-kicker">Sources</p>
        <p className="sos-note">
          {SOURCES[slug].map(({ title, url }, index) => (
            <span id={"citation-" + (index + 1)} key={url}><a href={url}>[{index + 1}] {title}</a> <BackLink number={index+1} /></span>
          ))}
        </p>
      </div>
      <Faq slug={slug} />
      <RelatedArticles slug={slug} />
    </ArticleShell>
  );
}
