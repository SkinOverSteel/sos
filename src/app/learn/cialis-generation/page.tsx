import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";
import { Callout } from "@/components/Callout";

const slug = "cialis-generation";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The confidence finding comes from a cross-sectional survey of ED medicines as a group. The safety warnings come from the Cialis label.">
      <Prose>
        You’ve got your keys, your wallet and your phone. Halfway down the block you realize you
        left the tadalafil upstairs. The question that gets you to turn around is a quiet one.
        “What if tonight’s the night I need it?”
      </Prose>
      <section>
        <h2>Who’s in this generation?</h2>
        <Prose>
          In 2012, Harte and Meston published a survey of men recruited from US colleges. The 72
          recreational users of erection medicines reported about the same erectile function as
          the 1,111 nonusers. They reported less confidence in their erections and less overall
          sexual satisfaction. [1]
        </Prose>
        <Prose>
          Maybe worrying about erections made the pill attractive in the first place. Maybe a few
          good nights made it easy to give the pill all the credit. The survey couldn’t settle
          that. It covered several medicines and tells us little about how many young men use
          Cialis today. [1]
        </Prose>
      </section>
      <section>
        <h2>When the worry comes home</h2>
        <Prose>
          There’s a difference between “I keep losing my erection even when I’m relaxed” and “I
          spend the whole date wondering if I’ll lose it.” You can have both. Repeated difficulty
          deserves a sexual and medical history, including cardiovascular risk, even if you’re
          young. A prescription for ED is a legitimate part of care. Nobody owes a partner a
          medication-free audition. [2, 3]
        </Prose>
        <Prose>
          Tadalafil helps the erectile response to sexual stimulation. It can’t tell you whether
          you want to have sex with the person standing in front of you. <Link
          href="/reputation-vs-label/cialis">Read the Cialis label comparison.</Link> [2]
        </Prose>
        <Callout tone="alert" label="A combination to avoid"><Prose size="base">Never combine tadalafil with nitrates such as nitroglycerin or with nitrite poppers. Blood pressure can fall dangerously. For chest pain during sex, stop, call <a href="tel:911">911</a> in the US and tell responders when you last took tadalafil. An erection lasting four hours needs emergency care. [2]</Prose></Callout>
      </section>
    </AfterHoursArticle>
  );
}
