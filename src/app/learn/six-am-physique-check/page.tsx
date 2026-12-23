import Link from "next/link";
import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";

const slug = "six-am-physique-check";
export const metadata = {
  ...afterHoursMetadata(slug),
  description: "Explore how fluid shifts, sleep loss and appetite affect a bodybuilding check-in after a late night and what an A1C test measures.",
};

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers fluid retention, sleep physiology and the time period represented by A1C.">
      <Prose>
        Same shorts. Different scale. Four hours of sleep and a flight home in three. You’re about
        to send your coach a photo under the least forgiving light in South Beach.
      </Prose>
      <section>
        <h2>What the scale can see</h2>
        <Prose>
          It sees total weight. Fluid alone can move that number. A scale can’t tell you how much of
          the change is fat, muscle or water. A second photo with a better pump won’t settle it
          either. [1]
        </Prose>
        <Prose>
          Send the number with the conditions attached. “Hotel scale, after breakfast, barely
          slept.” Compare your next ordinary check-ins on the same scale under similar conditions
          before rewriting the week.
        </Prose>
        <Prose>
          Rapid unexplained gain, especially with swelling or shortness of breath, deserves medical
          attention. Severe trouble breathing is an emergency. [1]
        </Prose>
      </section>
      <section>
        <h2>What sleep can change</h2>
        <Prose>
          Sleep deficiency can affect hunger, decision-making and the way the body responds to
          insulin. That gives you a reason to take a lousy night seriously without diagnosing
          yourself from a breakfast craving. [2]
        </Prose>
        <Prose>
          A blood sugar reading and an A1C result answer different questions. A1C reflects
          approximately three months of blood sugar. It can’t grade the room-service order you
          placed at two. [3]
        </Prose>
      </section>
      <section>
        <h2>What belongs in the check-in</h2>
        <Prose>
          Add one thing your coach can’t see in a photo. Are you alert enough to work? Hungry all
          day? Falling asleep in the passenger seat every afternoon? A pattern of symptoms is worth
          bringing to a clinician, even if the mirror looks exactly how you hoped.
        </Prose>
      </section>
      <section>
        <h2 id="why-this-belongs-here">Why this belongs here</h2>
        <Prose>
          There’s another thing you might check at six in the morning. If you woke up without
          an erection after four hours of sleep, how does that compare with mornings at home?
          A lasting change in <Link href="/learn/morning-erections">morning erections</Link> is worth
          mentioning to your clinician, even if every photo you send your coach looks the same.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
