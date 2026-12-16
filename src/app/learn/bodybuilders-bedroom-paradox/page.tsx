import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";

const slug = "bodybuilders-bedroom-paradox";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The steroid findings come from a self-selected survey. They describe what men reported and can’t predict an individual outcome.">
      <Prose>
        On the drive back from the show, your partner slides a hand across the console. You’ve
        been looking forward to this weekend for months. Back at the hotel you find yourself
        ironing a shirt you won’t wear until tomorrow.
      </Prose>
      <Prose>
        There are at least two stories here. You haven’t felt much interest in sex lately. Or you
        want it badly enough that the thought of losing another erection makes the ironing board
        look pretty good.
      </Prose>
      <section>
        <h2>What happened off the steroids?</h2>
        <Prose>
          Armstrong and colleagues surveyed men who used anabolic steroids. Of the 231 included
          in the analysis, 127 reported a new drop in desire when off steroids. Some men also
          described new erection difficulties. These men volunteered for a survey. You can’t walk
          into a gym and apply that fraction to the room. [1]
        </Prose>
        <Prose>
          The useful part is the timing. A man who says “sex was fine when I was on” may be
          describing a real change. The survey can’t tell him which hormone is responsible or
          whether restarting would solve it. [1]
        </Prose>
      </section>
      <section>
        <h2>A better opening line</h2>
        <Prose>
          Try finishing this sentence with your partner. “The reason I’ve been staying up late is
          …” If the answer is embarrassment, hearing that may be a relief to someone who’s been
          wondering whether you still find them attractive.
        </Prose>
        <Prose>
          For a visit, bring the names of what you used, when you stopped and what changed in the
          weeks around it. Include sleep, mood, interest in sex and whether erections changed
          during masturbation too. A clinician can evaluate medication effects, hormonal issues,
          vascular health and anxiety together. [2, 3]
        </Prose>
        <Prose>
          If the first thing you lost was interest, start with <Link
          href="/learn/low-desire-vs-ed">desire and erections</Link>. If you’re thinking about
          kids, <Link href="/learn/fertility-bill">sperm production has its own timeline</Link>.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
