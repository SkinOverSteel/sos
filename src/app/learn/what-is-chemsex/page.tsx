import Link from "next/link";
import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Callout } from "@/components/Callout";
import { Prose } from "@/components/Prose";

const slug = "what-is-chemsex";
export const metadata = {
  ...afterHoursMetadata(slug),
  description: "Learn what chemsex means, how to check for consent when drugs are involved and when someone needs emergency medical help.",
};

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The risk grade covers impaired consent and signs of a medical emergency.">
      <Prose>
        The message lands just as you’re putting your shoes on. “Are you into chems?”
        You’ve spent all week looking forward to meeting this guy. You can still ask
        what he means before you leave the house.
      </Prose>
      <Callout tone="alert" label="If someone is in trouble">
        <Prose size="base">
          In the US, call <a href="tel:911">911</a> immediately if someone collapses, has a
          seizure, has trouble breathing or won’t wake up. [3]{" "}
          <Link href="/learn/overdose-on-a-night-out">What to tell the dispatcher</Link>
        </Prose>
      </Callout>
      <section>
        <h2>What the word tells you</h2>
        <Prose>
          Chemsex means intentionally using drugs in connection with sex. The term comes up
          particularly in discussions of sex between men. A BMJ editorial describes crystal
          methamphetamine, mephedrone, GHB and GBL among the drugs people mean. [1]
        </Prose>
        <Prose>
          That leaves a lot out of an invitation. Who else will be there? Does your date
          expect you to take something? “I’d like to see you, and I want to be sober”
          is a complete answer. You can also decide to meet for coffee somewhere else.
        </Prose>
      </section>
      <section>
        <h2>When the answer changes</h2>
        <Prose>
          You agreed to kiss. A third person joins you and your partner goes quiet.
          Stop. Check in privately. A yes to one thing doesn’t carry over to the next,
          and silence doesn’t give anyone permission. Someone who is asleep or too
          impaired to understand and choose can’t consent. [2]
        </Prose>
        <Prose>
          If you were the one who froze, you didn’t owe anyone a better explanation.
          You can <Link href="/support">ask for support</Link> even if you’re unsure
          what to call what happened.
        </Prose>
      </section>
      <section>
        <h2>Two questions worth asking separately</h2>
        <Prose>
          Worried about a medication? The <Link href="/reputation-vs-label#interactions">interaction grid</Link>{" "}
          covers only four pairs. An unreviewed pairing can still be dangerous.
          If you think you may have been exposed to HIV,{" "}
          <Link href="/learn/after-chemsex">seek an urgent assessment now</Link>.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
