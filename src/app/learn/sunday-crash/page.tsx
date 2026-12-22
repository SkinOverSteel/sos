import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";
import { EvidenceBadge } from "@/components/EvidenceBadge";

const slug = "sunday-crash";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers recognized effects of alcohol and sleep loss. A story about a weekend cannot diagnose a mood disorder.">
      <Prose>
        The late checkout bought you an hour. You’ve spent most of it scrolling through last
        night’s texts, trying to decide whether everyone’s mad at you.
      </Prose>
      <section>
        <h2>Give the feeling some context</h2>
        <Prose>
          Anxiety and irritability can be part of a hangover. Alcohol can make it easier to fall
          asleep and leave the second half of the night broken up. Even if you stayed alcohol-free,
          sleep loss can make decisions and emotions harder to manage. [1, 2]
        </Prose>
        <Prose>
          That leaves more than one possible explanation. It also leaves room for something that
          genuinely needs attention. If a boundary was crossed or you feel unsafe, tell someone you
          trust now.
        </Prose>
      </section>
      <section>
        <h2>The useful check-in</h2>
        <Prose>
          Try a more specific text than “We good?” Send “I’m having a rough morning and I don’t want
          to sit here alone. Can we get breakfast?” If you’re the friend receiving it, make the
          call.
        </Prose>
        <Prose>
          When this keeps happening, write down whether the low mood starts before the weekend, how
          long it lasts and what happens to work, sleep and your interest in things you normally
          enjoy. Bring those details to a mental health professional. [4]
        </Prose>
      </section>
      <section>
        <h2>When the explanation can’t wait</h2>
        <EvidenceBadge grade="high-risk" />
        <Prose>
          Shaking, sweating or a racing heart after cutting back on regular heavy drinking can
          signal withdrawal. Get urgent medical help. Seizures or severe confusion are emergencies.
          [3]
        </Prose>
        <Prose>
          For thoughts of suicide or self-harm, <Link href="/support">get support now</Link>. If
          you’re in immediate danger in the US, call <a href="tel:911">911</a>. You don’t have to
          figure out which substance or diagnosis explains it before getting help. [4]
        </Prose>
      </section>
      <section>
        <h2 id="why-this-belongs-here">Why this belongs here</h2>
        <Prose>
          “I haven’t wanted sex since Saturday” can mean a few different things. Do you still
          want closeness but feel anxious about what happened, or have you lost interest in
          other things you usually enjoy, too? If this keeps happening, tell your clinician
          when your mood and <Link href="/learn/low-desire-vs-ed">interest in sex</Link> change and
          whether they pick up again during the week. [4]
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
