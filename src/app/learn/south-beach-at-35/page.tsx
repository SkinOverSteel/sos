import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import Link from "next/link";

const slug = "south-beach-at-35";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="The grade covers adult sleep guidance and drowsy driving. The choices this group makes are personal. Age and muscle mass don’t predict how a friend will spend the night.">
      <Prose>
        At 24 you split a room four ways because nobody planned on sleeping in it. At 35 you pay
        extra for a balcony and the first thing you do on Collins is check whether the sliding
        door keeps the bass out.
      </Prose>
      <Prose>
        You still know every word to the song coming through it.
      </Prose>
      <section>
        <h2>The group chat at dinner</h2>
        <Prose>
          One friend wants to dance until sunrise. Another has a date. You’ve been telling
          everybody about the little Cuban place you want to hit for breakfast. By the time the
          check comes, you’ve all agreed to do all three things together.
        </Prose>
        <Prose>
          Put the times next to each other. Back at four, breakfast at eight. Even if you fall
          asleep in the elevator, that leaves four hours. The CDC recommends at least seven hours
          of sleep a day for adults from 18 to 60. Your friend who weighs 240 pounds gets the
          same recommendation. [1]
        </Prose>
        <Prose>
          Somebody finally says, “I’ll see you at lunch.” Three people immediately like the
          message.
        </Prose>
      </section>
      <section>
        <h2>A good night can change direction</h2>
        <Prose>
          At the bar you meet someone you’d like to see again. On the walk back they tell you
          they’d rather get coffee tomorrow. You swap numbers and walk them to their ride.
        </Prose>
        <Prose>
          It’s worth being the friend who makes that easy. Give people a way home that doesn’t
          depend on going upstairs with anybody. A yes to leaving together can change at any
          point. If someone’s too impaired to choose, stop. [3]
        </Prose>
      </section>
      <section>
        <h2>Who’s driving across the causeway?</h2>
        <Prose>
          The sober guy has been awake since his flight out of Newark yesterday morning. He’s
          missed a turn and keeps rubbing his eyes. Someone opens the window. Someone else orders
          a ride.
        </Prose>
        <Prose>
          Take the ride. Drowsy driving crashes happen especially often between midnight and six
          in the morning. Coffee alone can leave a sleep-deprived driver vulnerable to brief
          lapses in consciousness. [2]
        </Prose>
        <Prose>
          At lunch, the guy who stayed out latest is the first one there. So much for the theory
          that you can tell who’s done partying by looking at them. What changed for you was
          simpler. You got to leave while you were still having fun.
        </Prose>
        <Prose>
          Read <Link href="/learn/alcohol-exception">the alcohol exception</Link> or <Link
          href="/learn/sober-at-space">what a sober night at Space can look like</Link>.
        </Prose>
      </section>
      <section>
        <h2 id="why-this-belongs-here">Why this belongs here</h2>
        <Prose>
          A shared hotel room can make a simple change of plans feel awkward. If your date wants
          to go home, can they get there without your key, your phone or your friends’ approval?
          Sorting out the ride before you leave dinner gives both of you room to change your
          minds about sex. [3] That’s one way to put <Link href="/learn/afterparty-consent">consent</Link>{" "}
          into practice on a trip.
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
