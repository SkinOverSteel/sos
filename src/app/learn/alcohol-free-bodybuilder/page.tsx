import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";

const slug = "alcohol-free-bodybuilder";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The experiment was small and short. Its results cannot predict long-term muscle gains.">
      <Prose>
        Someone says you lose a quarter of your gains every time you drink. Ask them what the
        researchers measured and how much the subjects drank. The answers make for a different
        conversation.
      </Prose>
      <section>
        <h2>Eight men, one recovery window</h2>
        <Prose>
          Parr and colleagues studied eight physically active men after a demanding mix of lifting
          and cycling. One condition involved protein alone. Another included protein plus a large
          amount of alcohol, about 12 standard drinks by the researchers’ definition. [1]
        </Prose>
        <Prose>
          Muscle protein synthesis was 24% lower with alcohol plus protein compared with protein
          alone during the measured recovery period. The men didn’t lose 24% of their muscle. Nobody
          followed them through a year of training or tested a single glass of wine. [1]
        </Prose>
      </section>
      <section>
        <h2>Count the workouts you actually do</h2>
        <Prose>
          A late night can cost you more than the lab captured. Alcohol can fragment sleep. Short
          sleep can change hunger and glucose regulation. Neither measurement tells you whether
          you’ll cancel legs with a headache or spend Sunday feeling anxious. [2, 3]
        </Prose>
        <Prose>
          For the next few weekends, write down how much of the night you enjoyed, when you got to
          sleep, how you felt on waking and whether you trained as planned. If moving dinner earlier
          changes things too, keep that in the record. It’s a personal comparison with plenty of
          moving parts.
        </Prose>
      </section>
      <section>
        <h2>When the hard part is stopping</h2>
        <Prose>
          If cutting down causes shaking, sweats or a racing heart, seek medical care promptly.
          Severe alcohol withdrawal can be life-threatening. A history of withdrawal is a reason to
          plan changes with medical support. [4]
        </Prose>
        <Prose>
          Treatment options include behavioral care, peer support and medications. One option has
          its own <Link href="/reputation-vs-label/vivitrol">naltrexone label story</Link>. It
          doesn’t treat withdrawal. [4, 5]
        </Prose>
      </section>
      <section>
        <h2 id="why-this-belongs-here">Why this belongs here</h2>
        <Prose>
          That 24% figure measured muscle protein synthesis. [1] It tells you nothing about
          your chances of keeping an erection after dinner. If better sex is one reason you’re
          skipping drinks, include that in <Link href="/learn/is-it-helping">what you track</Link>.
          Did you want sex? Could you keep an erection when you wanted to? Your training log
          alone can’t answer either question.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
