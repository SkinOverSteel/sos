import Link from "next/link";
import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import { Callout } from "@/components/Callout";

const slug = "overdose-on-a-night-out";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade flags suspected overdose and breathing emergencies. Follow the emergency dispatcher’s instructions.">
      <Callout label="US emergency" tone="alert"><Prose size="base"><strong>Call <a href="tel:911">911</a> now for a suspected overdose.</strong> Collapse, a seizure, difficulty breathing or being unable to wake someone are emergencies. Don’t wait for every sign. Stay with them. [1, 2]</Prose></Callout>
      <section>
        <h2>Give the dispatcher something they can use</h2>
        <Prose>
          “We’re at the north entrance of the hotel, by the valet desk. My friend won’t wake up.
          Their breathing is slow and irregular.” Use the actual address, tower, floor and room if
          you have them. Put the phone on speaker. Follow the dispatcher’s instructions.
        </Prose>
        <Prose>
          If someone else is there, point to one person and ask them to meet the ambulance. Ask
          another to alert venue staff and bring naloxone. Nobody needs to leave your friend alone
          to settle the tab.
        </Prose>
      </section>
      <section>
        <h2>If an opioid could be involved</h2>
        <Prose>
          Give naloxone if available. It can reverse an opioid overdose. It won’t reverse alcohol or
          GHB poisoning, and more than one substance may be involved. Emergency help is still needed
          if the person wakes up. [2–5]
        </Prose>
        <Prose>
          If they’re unconscious and breathing normally, roll them onto their side to help prevent
          choking. If they aren’t breathing normally, tell the dispatcher immediately and follow CPR
          instructions. [1, 2, 4]
        </Prose>
      </section>
      <section>
        <h2>Skip the cold shower</h2>
        <Prose>
          Coffee, walking someone around or putting them under cold water won’t reverse alcohol
          overdose. Tell responders what you saw, roughly when it happened and any medication names
          you know. [4]
        </Prose>
        <Prose>
          For a possible poisoning without emergency symptoms, US Poison Control is available at <a
          href="tel:+18002221222">1-800-222-1222</a>. Suspected overdose belongs with 911. [1, 2]
        </Prose>
      </section>
      <section>
        <h2 id="why-this-belongs-here">Why this belongs here</h2>
        <Prose>
          An overdose can happen during sex, too. If a partner won’t wake up, stop sexual
          contact and call 911 immediately. [1, 2] If you’re worried about explaining{" "}
          <Link href="/learn/what-is-chemsex">chemsex</Link>, start with what you see. “My partner
          won’t wake up.” Give your exact location. Tell the dispatcher about any drugs or
          medicines you know they took, including ED pills. Don’t delay the call to look for
          a bottle.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
