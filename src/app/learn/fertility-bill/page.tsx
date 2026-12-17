import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";

const slug = "fertility-bill";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="Suppression of sperm production by external testosterone is well established. Recovery estimates come from an observational study of athletes.">
      <Prose>
        For three years, “someday” worked fine. Then your partner opened the calendar and said,
        “What if we start trying in March?” You pull up your latest labs. Testosterone is back in
        range. There’s no line on that report for sperm count.
      </Prose>
      <section>
        <h2>Two different clocks</h2>
        <Prose>
          Testosterone from outside the body can turn down the hormonal signals the testes need
          to make sperm. A blood test can look reassuring while sperm production is severely
          suppressed. That’s why the Endocrine Society recommends against starting testosterone
          therapy in men planning fertility in the near term. [1, 3]
        </Prose>
        <Prose>
          In the Dutch HAARLEM study, researchers followed 100 male amateur athletes who planned
          to use androgens. Most had testosterone levels back in the normal range within three
          months of stopping. The researchers estimated that sperm production took roughly a year
          to recover. [2]
        </Prose>
        <Prose>
          Here’s the easy detail to miss. The last visit was one year after the athletes
          <em>started</em> their cycle. They’d spent only part of that year off androgens. At
          that visit, 25 men still had a total sperm count below 40 million. That number was a
          study threshold. It can’t tell a couple whether they’ll conceive. [2, 3]
        </Prose>
      </section>
      <section>
        <h2>Whose calendar takes the hit?</h2>
        <Prose>
          A year might feel manageable when it’s an estimate you hear at the gym. It can feel
          different when somebody else has already booked a fertility appointment or arranged
          time off work. Tell them what you know and what you haven’t measured yet.
        </Prose>
        <Prose>
          If a biological child matters to you, bring that up before starting treatment. If
          you’ve already used hormones, bring the dates, names and any earlier semen results to a
          reproductive urology visit. A semen analysis can measure where things stand. An
          athlete’s timeline can’t set a deadline for your own recovery. [1–3]
        </Prose>
        <Prose>
          For the practical questions about testing and preserving options, read <Link
          href="/learn/trt-fertility">testosterone therapy and fertility</Link>.
        </Prose>
        <Prose>
          Two names come up a lot in that conversation. Compare the evidence for men with
          the US labels for <Link href="/reputation-vs-label/clomid">clomiphene</Link> and{" "}
          <Link href="/reputation-vs-label/pregnyl">human chorionic gonadotropin (hCG)</Link>.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
