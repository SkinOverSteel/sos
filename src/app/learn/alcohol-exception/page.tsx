import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";

const slug = "alcohol-exception";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers standard drink measurements and the causal link between alcohol and several cancers. The dinner scene is illustrative.">
      <Prose>
        A guy at the table turns the pre-workout tub around to check the caffeine. Somebody else
        wants to know who tested the protein powder. The waiter sets down a bucket of beers and
        the questions stop.
      </Prose>
      <Prose>
        Try ordering a soda with lime. Suddenly everybody wants to know what you’re putting in
        your body.
      </Prose>
      <section>
        <h2>Same can, twice the alcohol</h2>
        <Prose>
          A twelve-ounce beer at 5% alcohol by volume is one US standard drink. The same size at
          10% is two. Have two of the stronger cans over dinner and you’ve had four standard
          drinks. You can honestly remember two beers and still give the wrong impression at a
          checkup. [1]
        </Prose>
        <Prose>
          “One can this big, this strong” is useful information. So is “I don’t remember what
          went into the second round.”
        </Prose>
      </section>
      <section>
        <h2>The part your watch can’t show</h2>
        <Prose>
          A rough night’s sleep is easy to connect to last night’s drinks. A cancer diagnosis
          years later is harder to make sense of. Alcohol causes several cancers, including
          cancers of the mouth, throat, liver and colorectum. Risk generally rises with
          consumption. For some cancers, increased risk shows up even among light drinkers. [2,
          3]
        </Prose>
        <Prose>
          Those studies describe patterns across people. They can’t assign a particular tumor to
          one dinner. Feeling fine at the gym the next day tells you very little about that
          longer view. [2]
        </Prose>
      </section>
      <section>
        <h2>Skipping the round</h2>
        <Prose>
          If you skip alcohol because you like how you sleep without it, that’s a complete
          answer. If you’re thinking of replacing it with GHB, the breathing risk deserves its
          own hearing. GHB alone can cause coma. Alcohol can make the danger worse. <Link
          href="/learn/ghb-supplement-years">The old supplement pitch left that part out.</Link>{" "}
          [4]
        </Prose>
        <Prose>
          If cutting back brings on shaking, sweating or a racing heart, withdrawal can be
          dangerous. Get medical help promptly. For a seizure or severe confusion call <a
          href="tel:911">911</a> in the US. [5, 6]
        </Prose>
        <Prose>
          The next time somebody at your table orders a soda, try asking if they want a lime.
        </Prose>
      </section>
      <section>
        <h2 id="why-this-belongs-here">Why this belongs here</h2>
        <Prose>
          If you’re having trouble keeping an erection, “two beers” leaves out a detail your
          clinician can use. Two strong cans can add up to four standard drinks. [1] At an{" "}
          <Link href="/learn/ed-workup">ED visit</Link>, describe what you drank, when you drank
          it and whether the same thing happens on nights you skip alcohol.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
