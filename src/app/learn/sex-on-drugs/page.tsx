import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";
import { Callout } from "@/components/Callout";

const slug = "sex-on-drugs";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade flags loss of consciousness, breathing problems and dangerous interactions. People’s accounts of intimacy vary.">
      <Prose>
        Over breakfast on Collins Avenue, your date says, “I liked how easy it was to tell you
        what I wanted.” You liked that too. Then they ask how you got back to the hotel. You
        thought they remembered.
      </Prose>
      <Prose>
        Who you sleep with and what you call the night are up to you. The question worth bringing
        home is which part of that ease you’d like to keep when you’re both sober.
      </Prose>
      <section>
        <h2>Feeling close and being able to choose</h2>
        <Prose>
          With GHB, people have described less inhibition and more sexual arousal. Memory loss
          and loss of consciousness are also documented. Alcohol raises the risk of
          dangerously slow breathing. Skipping the drinks doesn’t make GHB safe. [1]
        </Prose>
        <Prose>
          An erection, lubrication or orgasm can happen without consent. If someone loses the
          thread of the conversation, goes quiet or seems confused, stop. An earlier yes doesn’t
          carry the night. Someone too impaired to understand or choose can’t consent. [2]
        </Prose>
        <Callout tone="alert" label="If someone won’t wake up"><Prose size="base">Call <a href="tel:911">911</a> in the US now for trouble breathing, collapse, seizure or inability to wake. Tell responders what you know. <Link href="/learn/overdose-on-a-night-out">Stay with your friend until help arrives.</Link> [4]</Prose></Callout>
      </section>
      <section>
        <h2>The part that gets left out</h2>
        <Prose>
          “Did you take anything?” might get a perfectly sincere “no” from someone who takes
          daily tadalafil for urinary symptoms. Name prescriptions too. Combining tadalafil with
          nitrite poppers can cause a dangerous fall in blood pressure. <Link
          href="/learn/poppers-and-ed-pills">That warning applies even if the prescription has
          nothing to do with sex.</Link> [3]
        </Prose>
        <Prose>
          If there’s a gap in your memory, you deserve care even if you’re unsure what happened.
          After possible HIV exposure, seek urgent evaluation for PEP right away. It must start
          within 72 hours, and sooner is better. An emergency department can evaluate you. [5]
        </Prose>
      </section>
      <section>
        <h2>Try the conversation in daylight</h2>
        <Prose>
          “I liked being able to talk about sex. Could we do that again over breakfast?” That
          gives the other person room to say what felt good, what scared them and what they want
          to leave out next time.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
