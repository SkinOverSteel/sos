import Link from "next/link";
import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Callout } from "@/components/Callout";
import { Prose } from "@/components/Prose";

const slug = "after-chemsex";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers CDC guidance on HIV prevention and STI testing. A clinician assesses your exposure.">
      <Callout tone="alert" label="Possible HIV exposure">
        <Prose size="base">
          Contact a clinician, urgent care or an emergency department now and ask about
          PEP (post-exposure prophylaxis). If indicated, it must start within 72 hours
          of exposure. The sooner it starts, the better. [1]
        </Prose>
      </Callout>
      <Prose>
        Your phone says you got home at six. You remember a condom at the beginning.
        You don’t know whether it was still on at the end. The person you’ve texted
        hasn’t answered. You can make the call for care while you wait.
      </Prose>
      <section>
        <h2>Give the time range you know</h2>
        <Prose>
          “I may have been exposed to HIV during sex last night. I don’t remember all
          of it. Can someone assess me for PEP now?” Say when sex could have happened,
          what protection you remember and whether you already use HIV prevention medicine.
          If you’re unsure when it happened, say that too. [1]
        </Prose>
        <Prose>
          If more than 72 hours have passed, still ask about HIV testing, follow-up and
          prevention. The time limit for starting PEP doesn’t close the door on care. [1, 3]
        </Prose>
      </section>
      <section>
        <h2>Ask what the sample covers</h2>
        <Prose>
          You handed over a urine cup. Does that cover the oral sex you had too?
          Tell the clinician which parts of your body were involved. After oral or
          anal sex, ask whether you need throat or rectal swabs. Different STI tests
          can require different samples. [2]
        </Prose>
        <Prose>
          Before you leave, write down which tests you had, how you’ll get the results
          and when to come back. If you can’t remember agreeing to sex or think someone
          hurt you, tell the team. You can also <Link href="/support">get support here</Link>.
        </Prose>
      </section>
      <section>
        <h2>Make a plan for next time</h2>
        <Prose>
          PEP is for emergencies. If exposure could happen again, ask about PrEP,
          medicine that helps prevent HIV before exposure. PrEP doesn’t prevent other
          STIs. [1, 3] If you want to talk about the drugs as well,{" "}
          <Link href="/learn/chemsex-and-your-clinician">here’s a way to start</Link>.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
