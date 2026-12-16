import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import { Callout } from "@/components/Callout";

const slug = "afterparty-consent";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade flags loss of capacity, drug toxicity and time-sensitive care. The dialogue is illustrative.">
      <Prose>
        You’ve spent two hours leaning into each other because the music is loud. Outside, the
        first full sentence you hear is “I’m actually pretty nervous.” That might be the best
        opening you get all night.
      </Prose>
      <section>
        <h2>Make the smaller invitation</h2>
        <Prose>
          “I’d like to kiss you. Do you want that?” Or “I’m into you, but I’d rather get breakfast
          tomorrow.” Both let the other person answer the question you actually asked.
        </Prose>
        <Prose>
          If you’re going out without alcohol because you want to be present for sex, tell your
          date. Ask what they want, what protection you’ll use and what’s off the table. Being able
          to change your mind halfway through matters as much as the first yes. [1]
        </Prose>
      </section>
      <section>
        <h2>Arousal doesn’t answer for anybody</h2>
        <Prose>
          Some people report feeling more sexually aroused or less inhibited with GHB. It can also
          impair consciousness and memory. Someone who is asleep, confused, drifting in and out or
          too impaired to choose cannot consent. Stop. [1, 2]
        </Prose>
        <Prose>
          An erection, lubrication or orgasm can happen involuntarily. If something happened to you,
          a physical response doesn’t make it your fault. This applies to every body and every
          partner. [1]
        </Prose>
        <Callout tone="alert" label="A medical emergency"><Prose size="base">If they won’t wake up, collapse, have a seizure or struggle to breathe, call <a href="tel:911">911</a> in the US. Stay with them and follow the dispatcher’s instructions. [3, 4]</Prose></Callout>
      </section>
      <section>
        <h2>If you’re piecing the night together</h2>
        <Prose>
          Get somewhere safe and reach out to someone you trust. You can seek urgent medical care
          after a possible assault even if you can’t fill in every detail. If there may have been
          HIV exposure, emergency evaluation matters now. CDC says HIV post-exposure prophylaxis
          must start within 72 hours, and sooner is better. Other care is still available after that
          window. [1, 5]
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
