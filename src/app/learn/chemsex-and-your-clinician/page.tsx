import Link from "next/link";
import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Callout } from "@/components/Callout";
import { Prose } from "@/components/Prose";

const slug = "chemsex-and-your-clinician";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers CDC guidance on taking a sexual history. The conversation starters are examples.">
      <Prose>
        You booked the visit because sex has been difficult lately. The intake form
        asks about drugs. You check “occasionally” and realize you’ve left out the one
        thing you came to say. “I’m starting to wonder whether I can enjoy sex sober.”
      </Prose>
      <Callout label="If the visit is weeks away">
        <Prose size="base">
          If you’re concerned about a recent HIV exposure,{" "}
          <Link href="/learn/after-chemsex">ask for an urgent assessment today</Link>.
          Don’t wait for the routine appointment.
        </Prose>
      </Callout>
      <section>
        <h2>Start with what you want to change</h2>
        <Prose>
          Maybe you want a break. Maybe you want to feel more in control of when a
          night ends. Maybe you haven’t decided. The sexual health team at 56 Dean Street
          offers a chemsex care plan with room for each of those starting points.
          You can work through it with a clinician. [1]
        </Prose>
        <Prose>
          Try putting two things on the same page. “I like how easy it feels to talk
          to someone.” Underneath, “I’ve missed work twice and I’m worried about my
          job.” Bring both lines. They explain why this matters to you and what you’d
          like to keep.
        </Prose>
      </section>
      <section>
        <h2>What the questions are for</h2>
        <Prose>
          A sexual history can cover partners, the kinds of sex you’ve had, protection,
          previous infections and pregnancy intentions where relevant. Those details
          help a clinician decide what care and testing to offer. [2]
        </Prose>
        <Prose>
          “I remember taking something, but I don’t know what it was.” Or “I know
          what I took, but I can’t account for part of the night.” Those are different
          gaps. Say which one you mean. Include prescriptions you use outside of sex too.
          You can ask why a question matters before answering it. [2]
        </Prose>
      </section>
      <section>
        <h2>Ask for one next step</h2>
        <Prose>
          “Can you refer me to someone who works with both substance use and sexual
          health?” If you’re worried you’ll lose your nerve, put that question in
          the <Link href="/tools/appointment-sheet">appointment sheet</Link> and
          hand it over. Ask who will follow up and how to reach them.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
