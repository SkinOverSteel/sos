import Link from "next/link";
import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";

const slug = "recovery-score";
export const metadata = {
  ...afterHoursMetadata(slug),
  description: "Learn how to interpret sleep tracker scores and heart rate variability, recognize possible sleep apnea symptoms and prepare for a sleep evaluation.",
};

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers recognized sleep apnea symptoms and limits on diagnosis. It does not validate a specific device.">
      <Prose>
        Your watch gives the weekend an 86. Your partner tells you they lay awake listening to you
        go quiet, then gasp for air. Keep both observations. Lead with the second one.
      </Prose>
      <section>
        <h2>Why two apps disagree</h2>
        <Prose>
          Heart rate variability describes how the time between heartbeats changes. Breathing and
          the length of the recording can change a reading. A short measurement at your desk and an
          overnight estimate aren’t interchangeable. [1]
        </Prose>
        <Prose>
          The American Academy of Sleep Medicine draws a useful distinction between a consumer
          estimate and a tool validated for a specific medical purpose. A general readiness score
          can’t rule out a sleep disorder. [2]
        </Prose>
      </section>
      <section>
        <h2>Bring the observation, too</h2>
        <Prose>
          Frequent loud snoring, pauses in breathing and gasping are recognized sleep apnea
          symptoms. You might be the last person in the room to know they’re happening. A training
          partner who notices you falling asleep between meetings has another piece of the picture.
          [3]
        </Prose>
        <Prose>
          Write down bedtime, time awake, daytime sleepiness and what your partner heard. Bring that
          alongside the graph to a clinician. If you’re too sleepy to drive, a green score can wait.
          Get a rested driver. [3–5]
        </Prose>
      </section>
      <section>
        <h2>The part you can compare</h2>
        <Prose>
          Look at ordinary weeks alongside travel weekends. Did your schedule change? Does the
          sleepiness follow you home? Persistent symptoms on nights you gave yourself enough time to
          sleep deserve attention even if the app gives you a personal best.
        </Prose>
      </section>
      <section>
        <h2 id="why-this-belongs-here">Why this belongs here</h2>
        <Prose>
          If you’ve lost interest in sex, the pauses in breathing your partner heard belong
          in the same conversation. Reduced libido can be a symptom of sleep apnea. [3] Bring
          up both changes when you ask your clinician about <Link href="/learn/sleep-and-erections">sleep and sexual function</Link>,
          even if your watch gave you a great score.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
