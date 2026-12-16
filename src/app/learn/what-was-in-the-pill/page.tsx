import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import { Callout } from "@/components/Callout";

const slug = "what-was-in-the-pill";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade applies to unexpected exposure and overdose. Surveillance of deaths does not measure the contents of every pill.">
      <Prose>
        A friend hands you something for the flight home. You’ve known them ten years. They tell
        you it’s Xanax. The part you can’t reconstruct is where the tablet was before it reached
        them.
      </Prose>
      <section>
        <h2>Two different ways the label can fail</h2>
        <Prose>
          The CDC has documented counterfeit tablets made to resemble legitimate medicines,
          including alprazolam and oxycodone. Some contained illicitly manufactured fentanyl or
          other unexpected drugs. A borrowed pill carries risks even if it’s genuine. [1]
        </Prose>
        <Prose>
          Then there’s a product that never claimed to be a pill. The FDA found sildenafil or
          tadalafil in some sexual enhancement honey. Somebody can honestly report taking no
          prescription ED medicine and still have been exposed to it. [2]
        </Prose>
      </section>
      <section>
        <h2>Read the denominator</h2>
        <Prose>
          In one CDC analysis, illicitly manufactured fentanyls were the only drugs involved in
          41.4% of overdose deaths with evidence of counterfeit pill use. That figure describes a
          group of deaths. It cannot tell you what percentage of pills in a particular city contain
          fentanyl. [1]
        </Prose>
        <Prose>
          A prescription dispensed to you by a licensed pharmacy has a chain of accountability. A
          logo in a group-chat photo gives you no comparable assurance. Pass on an unknown tablet.
        </Prose>
      </section>
      <section>
        <h2>If someone already took it</h2>
        <Callout tone="alert" label="Suspected overdose"><Prose size="base">Call <a href="tel:911">911</a> now. If an opioid could be involved, give naloxone if available. Stay, follow dispatcher instructions and tell responders what the pill was supposed to be. [3–5]</Prose></Callout>
        <Prose>
          For a possible exposure without emergency symptoms, call US Poison Control at <a
          href="tel:+18002221222">1-800-222-1222</a>. Don’t delay care to find the packaging. [4]
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
