import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";
import { Callout } from "@/components/Callout";

const slug = "ghb-supplement-years";
export const metadata = {
  ...afterHoursMetadata(slug),
  title: "GHB’s history as a supplement",
};

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade flags documented poisoning and respiratory depression. The historical accounts cannot give a risk per night out.">
      <Prose>
        You can buy a shaker bottle and a tub of protein in the same place. You might reasonably
        assume the third thing on the shelf has been through the same checks. That assumption is
        where this story starts.
      </Prose>
      <section>
        <h2>The shelf came first</h2>
        <Prose>
          In the 1970s and ’80s, GHB was sold over the counter in health-food stores. Dieters and
          bodybuilders heard it could burn fat and build muscle. By 1990, the CDC was documenting
          sales pitches for sleep and weight control. Those are records of what sellers promised.
          [1, 2]
        </Prose>
        <Prose>
          Here’s what else was on the record that year. Between June 4 and November 28, at least 57
          illnesses were reported across nine states. Seven were in Florida. Nine people nationwide
          needed ventilation or other intensive care. The FDA issued a warning on November 8.
          Florida banned sales the next day. [2]
        </Prose>
        <Prose>
          Nobody counted every person who used it. Those reports can’t give you the odds on any
          particular night. They can tell you what went wrong, including breathing that slowed or
          stopped. [2]
        </Prose>
      </section>
      <section>
        <h2>Why the story stuck around</h2>
        <Prose>
          Picture someone who likes dancing, wants to feel less guarded on a date and hates the way
          drinking eats into Sunday. Those are ordinary wants. Reviews describe euphoria, lowered
          inhibitions and increased sexual arousal among reported GHB effects. They also describe
          memory loss, unconsciousness and respiratory depression. [1, 3]
        </Prose>
        <Prose>
          Someone who skipped alcohol because they knew about the interaction got one important
          thing right. Alcohol can compound GHB’s effects on the brain and breathing. <strong>GHB
          alone can still cause coma or death.</strong> Neither experience nor a bigger bench gives
          you a reliable warning before consciousness goes. [1–4]
        </Prose>
        <Prose>
          If a partner fades in and out, stop. Earlier enthusiasm, an erection or an orgasm can’t
          give consent for them now. [5]
        </Prose>
        <Callout tone="alert" label="If someone won’t wake up"><Prose size="base">Call <a href="tel:911">911</a> in the US for trouble breathing, collapse, seizure or inability to wake. Stay with them. Tell responders what you know, including whether alcohol or other drugs were involved. [6, 7]</Prose></Callout>
      </section>
      <section>
        <h2>What the gym never measured</h2>
        <Prose>
          The prescription trials counted things like sudden episodes of muscle weakness in
          narcolepsy. They didn’t establish better muscle growth, insulin sensitivity, next-day mood
          or a healthier sex life for people going out. <Link href="/reputation-vs-label/xyrem">Read
          the Xyrem label comparison.</Link> [4]
        </Prose>
        <Prose>
          One more thing the old pitch left out. Frequent use can lead to physical dependence.
          Withdrawal can involve severe agitation, confusion or hallucinations. If you’re using
          repeatedly to feel normal, get urgent medical help with stopping. Severe symptoms need
          emergency care. [1, 3]
        </Prose>
        <Prose>
          If the part you miss is how easy it felt to talk to somebody, start there. A quieter
          table, a friend who makes the introduction and a date you can both remember are worth
          planning for.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
