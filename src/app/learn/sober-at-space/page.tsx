import Link from "next/link";
import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";

const slug = "sober-at-space";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers impaired driving from sleep loss. The social scripts are suggestions.">
      <Prose>
        You bought the ticket because the DJ rarely plays Miami. Five minutes into the group chat,
        you’re being asked to send $240 for vodka you won’t drink. This is the cheapest moment to
        speak up.
      </Prose>
      <section>
        <h2>Before the deposit</h2>
        <Prose>
          “I’m in for the show. I’m skipping the bottles. What’s my share for entry?” If there’s a
          table minimum, settle the split now. A shrug at dinner can turn into an ugly argument at
          five in the morning.
        </Prose>
        <Prose>
          If you’re putting the night together, tell people which part of the bill is optional. A
          friend in recovery shouldn’t have to explain their medical history to get out of paying
          for tequila.
        </Prose>
      </section>
      <section>
        <h2>Let somebody else off the hook</h2>
        <Prose>
          In the 2024 US survey, fewer than half of adults aged 18 to 25 reported any drinking in
          the previous month. That’s a national sample, hardly a head count on the terrace. It’s a
          useful check on the feeling that everybody your age drinks. [1]
        </Prose>
        <Prose>
          Order what you want. If someone else sticks with soda, keep talking about the set. The
          quietest favor you can do them is to let the order pass without comment.
        </Prose>
      </section>
      <section>
        <h2>The keys are a separate decision</h2>
        <Prose>
          You can be alcohol-free and still be a danger behind the wheel. Drowsy crashes cluster
          between midnight and six and again late in the afternoon. A coffee can make you feel
          sharper while brief lapses into sleep still happen. Budget for a rested driver. [2]
        </Prose>
        <Prose>
          If going without a drink brings on shaking, sweating or a racing heart, take that
          seriously. Alcohol withdrawal can be dangerous. Get medical help promptly. Treatment can
          include counseling, medication and peer support. [3, 4]
        </Prose>
      </section>
      <section>
        <h2 id="why-this-belongs-here">Why this belongs here</h2>
        <Prose>
          You can skip the drinks and still want to go home with someone. When you step outside
          where you can hear each other, try asking, “What would you like to happen tonight?”
          If you’re both interested in sex, that’s a good time to <Link href="/learn/afterparty-consent">talk about protection</Link>{" "}
          and what each of you is comfortable with.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
