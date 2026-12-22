import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";

const slug = "original-biohackers";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers how gym lore travels. The 1989 recall covered L-tryptophan supplements. By 1990, sellers were pitching GHB as a replacement.">
      <Prose>
        Somatomax PM. Put that name on a shelf next to the protein powder and you can almost hear
        the pitch. You’ve handled training and food. What are you doing for the eight hours you
        spend in bed?
      </Prose>
      <Prose>
        That name appears in a 1990 CDC report among the names used to sell GHB. The most
        revealing word in the report is “replacement.” [1]
      </Prose>
      <section>
        <h2>A vacancy on the shelf</h2>
        <Prose>
          In November 1989, a recall hit L-tryptophan supplements after investigators linked them
          to an outbreak of a serious illness called eosinophilia-myalgia syndrome. By 1990,
          sellers were pitching GHB as a replacement. They also promoted it for sleep and weight
          control and marketed it to bodybuilders. [1]
        </Prose>
        <Prose>
          The sales trick is still worth recognizing. If two products promise you a better
          night’s sleep, you may assume the second works like the first. All you know so far is
          that the same customer might buy both.
        </Prose>
      </section>
      <section>
        <h2>Florida, before the South Beach version</h2>
        <Prose>
          Six of the seven Florida cases in that CDC report came from greater Tampa. Among the
          five Florida patients whose other drug use was known, four had also taken another
          psychoactive substance. That makes it hard to untangle individual cases. The report
          also describes how the same person could respond differently on different occasions.
          [1]
        </Prose>
        <Prose>
          The gym pitch and the later club reputation have something in common. “It worked for
          me” can be an honest account of a night’s sleep or an evening on the dance floor. It
          tells you very little about the next person’s breathing. GHB poisoning can cause
          respiratory depression and coma. [1, 2]
        </Prose>
      </section>
      <section>
        <h2>What did anybody measure?</h2>
        <Prose>
          Try that question on the next recovery product that comes through the group chat. Did
          someone measure sleepiness, muscle gain or the ability to stay awake the next day? In
          narcolepsy, researchers studying prescription sodium oxybate measured specific outcomes
          including daytime sleepiness. Those trials can’t tell a lifter how much muscle he’ll
          put on. [3]
        </Prose>
        <Prose>
          Read <Link href="/learn/ghb-supplement-years">the supplement years</Link> for the
          poisoning timeline and <Link href="/reputation-vs-label/xyrem">the Xyrem label</Link>{" "}
          for what changed when the pharmacy took over.
        </Prose>
      </section>
      <section>
        <h2 id="why-this-belongs-here">Why this belongs here</h2>
        <Prose>
          The old GHB pitch is worth remembering when a gym friend sends you a link to a
          “testosterone booster.” Ask what improved in the people who took it. Did they report
          more interest in sex? Did their erections change? Those are <Link href="/learn/low-desire-vs-ed">two different questions</Link>,
          and a study of daytime sleepiness answers neither. [3]
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
