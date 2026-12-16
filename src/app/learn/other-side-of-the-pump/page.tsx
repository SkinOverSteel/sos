import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";
import { Callout } from "@/components/Callout";

const slug = "other-side-of-the-pump";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers stimulant adverse effects and chest symptoms that warrant emergency care.">
      <Prose>
        You remember the pre-workout. You forget the airport cold brew, the sample at the expo and
        the energy drink you bought because the line for the club wasn’t moving.
      </Prose>
      <Callout tone="alert" label="Chest pressure or pain"><Prose size="base">Call <a href="tel:911">911</a> for possible heart attack symptoms. These can include chest discomfort, pain in the jaw or arm, shortness of breath, nausea or a cold sweat. Don’t drive yourself. [3]</Prose></Callout>
      <section>
        <h2>What was in the day?</h2>
        <Prose>
          Caffeine from different products adds up. The FDA lists a pounding or racing heart, higher
          blood pressure, anxiety and loss of sleep among the signs of too much. People differ in
          how strongly they react. [1]
        </Prose>
        <Prose>
          A familiar brand can make the arithmetic look easier than it is. Proprietary blends may
          omit individual amounts. Research on one ingredient can’t reliably predict what a
          particular combination will do. [2]
        </Prose>
      </section>
      <section>
        <h2>What was in the scoop?</h2>
        <Prose>
          If you’re getting care, show the label or a picture of it. Include prescriptions and the
          drinks you had outside the gym. If you can’t remember how much was in a sample, say that.
          The person checking your chest pain needs the best history you have.
        </Prose>
        <Prose>
          For a possible exposure without emergency symptoms, US Poison Control is available at <a
          href="tel:+18002221222">1-800-222-1222</a>. [4]
        </Prose>
      </section>
      <section>
        <h2>What did the mirror prove?</h2>
        <Prose>
          A great pump can make a questionable purchase feel justified. It doesn’t measure blood
          pressure or establish that the combination is safe. When the conversation turns to
          prescription drugs in the weight room, the <Link href="/reputation-vs-label/cialis">Cialis
          spotlight</Link> separates gym research from what the label covers.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
