import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";

const slug = "high-testosterone-low-desire";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers evaluating desire in context. A controlled hormone study helps explain sexual function but cannot diagnose one reader’s symptoms.">
      <Prose>
        You show your partner the bloodwork because you think it’ll be reassuring. They look at
        the little arrow pointing up and ask, “So is it me?”
      </Prose>
      <Prose>
        Now you’ve got two people trying to get a lab report to answer a question about
        attraction.
      </Prose>
      <section>
        <h2>What do you miss?</h2>
        <Prose>
          Maybe you miss thinking about sex on the ride home. Maybe you still think about it
          plenty but lately it takes so long to finish that you’ve started avoiding it. Or you
          enjoy sex once you get going and almost never feel like starting it.
        </Prose>
        <Prose>
          Those are different histories. Pin down what changed, whether it happens alone too and
          whether the change bothers you. Depression, medication effects and friction with a
          partner all belong in an assessment of low desire. [1]
        </Prose>
      </section>
      <section>
        <h2>The estradiol detour</h2>
        <Prose>
          In a controlled experiment, researchers suppressed men’s own hormone production and
          varied testosterone exposure. In a second group they also blocked the conversion of
          testosterone to estradiol. Deficiencies of both hormones contributed to declines in
          sexual function. [2]
        </Prose>
        <Prose>
          That matters if your gym friends see an estradiol result and immediately suggest
          lowering it. The experiment ran for 16 weeks in healthy volunteers. It didn’t establish
          a target ratio for someone using steroids, or prove low estradiol explains your week.
          [2, 3]
        </Prose>
        <Prose>
          Read <Link href="/reputation-vs-label/arimidex">what anastrozole actually
          treats</Link>. If the issue is reaching orgasm, <Link
          href="/reputation-vs-label/cabergoline">the cabergoline study</Link> asked a different
          question again.
        </Prose>
      </section>
      <section>
        <h2>Bring a timeline</h2>
        <Prose>
          Put the date you first noticed the change next to the dates you started or stopped
          prescriptions, hormones and gym drugs. Bring the actual lab report, including units,
          and say when the sample was taken relative to your last treatment. Those details help a
          clinician interpret a result in context. [1, 3]
        </Prose>
        <Prose>
          And if it’s true, say the part the arrow couldn’t. “I’m still attracted to you. I miss
          wanting sex too.”
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
