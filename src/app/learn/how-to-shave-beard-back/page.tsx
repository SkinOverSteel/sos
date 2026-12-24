import type { Metadata } from "next";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { ArticleShell } from "@/components/ArticleShell";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { KeyTakeaways } from "@/components/KeyTakeaways";
import { MorseSOS } from "@/components/MorseSOS";
import { Prose } from "@/components/Prose";
import { RelatedArticles } from "@/components/RelatedArticles";
import { SourcesCard } from "@/components/SourcesCard";
import { articles, articleSummary } from "@/lib/articles";
import { withReview } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE } from "@/lib/site";

const slug = "how-to-shave-beard-back";
const path = "/learn/how-to-shave-beard-back";
const { title } = articles.find(article => article.slug === slug)!;
const description = articleSummary(slug);

export const metadata: Metadata = {
  ...pageMetadata({ title, description, path, type: "article", ownCard: true }),
  title: { absolute: title },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: title,
  url: SITE.url + path,
  description,
  about: { "@type": "MedicalCondition", name: "Pseudofolliculitis barbae", alternateName: "Razor bumps" },
  audience: { "@type": "Patient" },
};

const tools = [
  ["Adjustable clipper or beard trimmer", "Beard, neck, chest, back", "Guards marked in millimeters, starting at 1 mm or less", "Brush out hair and clean the guard after use"],
  ["Single-blade or disposable razor", "A closer finish on cheeks and neck", "A sharp blade and a handle you can steer lightly", "Replace after 5–7 shaves. Dry it outside the shower."],
  ["Electric foil or rotary shaver", "A short finish with less closeness", "Replacement foils or cutters you can still buy", "Clean every 5–7 shaves. Replace parts on the manual’s schedule."],
  ["Small scissors and a comb", "Mustache line and longer beards", "Short blades and a fine-tooth comb", "Wash and dry"],
  ["Long-handled trimmer", "Back and shoulders on your own", "A long or angled handle and a guard that locks on", "Same as a clipper"],
  ["Two mirrors", "Back, nape, under the jaw", "One on the wall, one in your hand", "Good light matters more than size"],
  ["Cleanser, shave cream, moisturizer", "Every area you shave", "Fragrance-free and non-comedogenic (won’t clog pores)", "Stop any product that burns or stings"],
];

export default function ShavingPage() {
  return (
    <ArticleShell slug={slug} className="sos-container [&_.sos-prose+.sos-prose]:mt-4 [&_.evidence-badge+.sos-prose]:mt-3 [&_ol+.sos-prose]:mt-5">
      <JsonLd data={withReview(jsonLd, slug)} />
      <Breadcrumbs slug={slug} />
      <p className="sos-kicker mb-3"><b>Foundations</b></p>
      <h1 className="sos-h1 mb-4">{title}</h1>
      <ArticleMeta
        slug={slug}
        gradeNote="How razor bumps form is well described. The advice on tools rests mostly on dermatologists’ consensus, and the few shaving trials are small and point in different directions."
      />
      <MorseSOS className="my-8" />

      <Prose>
        You shaved for the evening. By Sunday your neck itches, and there’s a row of bumps where the
        collar sits. The closest shave isn’t always the best one for your skin. Start with
        a sharp blade, a guard and a light hand. Keeping the hair is a healthy choice too.
        For razor bumps, it’s the most reliable fix there is. [2–4]
      </Prose>

      <KeyTakeaways
        items={[
          <>Soften the hair, use shave cream and go <strong>with the grain</strong>.</>,
          <>If you get bumps, <strong>leave about 1 mm</strong>. A guarded clipper does that better than a razor.</>,
          <>For your back, use a <strong>long-handled trimmer with the guard on</strong> and two mirrors.</>,
          <>Change the blade after <strong>5–7 shaves</strong>, dry it, and never share it.</>,
        ]}
      />

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">The tools worth owning</h2>
        <EvidenceBadge grade="emerging" />
        <Prose>
          Start with one good adjustable clipper. It can handle a beard, a neckline and most of your
          body. Add a razor only if you want bare skin, and a long handle only if you trim your back alone.
        </Prose>
        <div className="overflow-x-auto my-5" role="region" aria-label="Shaving and trimming tools" tabIndex={0}>
          <table className="w-full min-w-[760px] border-collapse text-[13px] print:min-w-0 print:text-[10px]"
            style={{ fontFamily: "var(--sos-mono)" }}>
            <caption className="text-left pb-4">
              What each tool is for. Scroll across for care. Blade timing, cleaning and product advice
              come from dermatology guidance. [1–3, 6, 7]
            </caption>
            <thead>
              <tr>{["Tool", "Best for", "Look for", "Care"].map(label =>
                <th key={label} scope="col" style={th}>{label}</th>
              )}</tr>
            </thead>
            <tbody>
              {tools.map(([name, ...cells]) => (
                <tr key={name}>
                  <th scope="row" style={td}>{name}</th>
                  {cells.map(cell => <td key={cell} style={td}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose>
          Check the manual before you take any electric tool into the shower or use it with cream.
          Some are built for wet skin and some aren’t.
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">Find the grain first</h2>
        <Prose>
          Before you wet your face, look at which way the hair grows. Gently pull the skin tight in
          front of a mirror, then lift your chin and check underneath. Coarse or
          curly hair often grows in more than one direction. You only need to map it once. [2, 3]
        </Prose>
        <Prose>
          The neck deserves the extra minute. Hair there leaves the skin at an angle, which makes it
          easier for a cut tip to grow back in. It’s the most common place for men to get razor bumps. [6]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">How to shave your face and neck</h2>
        <EvidenceBadge grade="established" />
        <ol className="sos-prose list-decimal pl-6 space-y-3 my-4">
          <li>
            <strong>Soften.</strong> Shave at the end of a shower, or hold a warm, damp washcloth on
            the area for five minutes. Wash with a gentle cleanser. [1, 2]
          </li>
          <li>
            <strong>Apply cream and wait.</strong> Leave shave cream or gel on for one to two minutes.
            If it dries, rinse and put on more. [2]
          </li>
          <li>
            <strong>Shave with the grain.</strong> Use short, light strokes. Don’t stretch the skin
            now, and don’t go over a spot more than twice. [2, 4]
          </li>
          <li>
            <strong>Rinse the blade after each stroke.</strong> Clogged and dull blades drag. [1, 2]
          </li>
          <li>
            <strong>Cool down.</strong> Rinse off all the cream with warm water, hold a cool cloth on
            the skin, then moisturize. [2, 3, 7]
          </li>
          <li>
            <strong>Dry the razor.</strong> Store it away from the shower and the wet edge of the
            sink so bacteria have less chance to grow. [1, 2]
          </li>
        </ol>
        <Prose>
          If you have acne, shave lightly around it. Trying to shave a pimple off makes acne worse. [1]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">The mustache</h2>
        <Prose>
          The upper lip is usually forgiving. The hair is finer and less curled, so razor bumps are
          uncommon there. [6] To keep a mustache, comb it straight down and trim the lip line with
          small scissors or a bare trimmer. Take a little off, relax your mouth and look again before
          you cut more. To remove it, clip it short first, then follow the steps above. Use small
          strokes under the nose and at the corners of your mouth.
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">Keeping a beard, and the skin under it</h2>
        <EvidenceBadge grade="established" />
        <Prose>
          Start with a longer guard than you think you need. Work down one setting at a time. The
          American Academy of Dermatology suggests an oil, cream or gel on the skin before an electric
          trim, or scissors and a comb for a longer beard. For the neckline, change to a razor or the
          trimmer’s edge and go with the grain. [7]
        </Prose>
        <Prose>
          Wash your face and beard daily with a gentle cleanser. Bar soap can dry out the skin
          underneath. Moisturize right after, using beard oil if your skin is dry or a light
          conditioner if you break out. While you’re still at stubble, wear SPF 30 or higher. [7]
        </Prose>
        <Prose>
          Flakes, itch and greasy patches under a beard often turn out to be seborrheic dermatitis,
          the same condition as dandruff. Brushing gently and using a dandruff shampoo at least once a
          week can help. If the rash stays, hurts or breaks open, have a dermatologist look. [8]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">How to trim your back</h2>
        <EvidenceBadge grade="emerging" />
        <Prose>
          We didn’t find a trial that compared tools for back hair. These steps apply what dermatologists
          advise elsewhere on the body. Razor bumps can form anywhere coarse hair is shaved,
          waxed or tweezed, so the same rule holds. Short is fine. Skin-close is where trouble starts. [4, 5]
        </Prose>
        <ol className="sos-prose list-decimal pl-6 space-y-3 my-4">
          <li>
            <strong>Look before you trim.</strong> Stand with your back to a wall mirror and hold a
            second mirror in front of you. Note any moles, raised spots or sores so you can go around
            them. A spot that’s changing, itching, bleeding or unlike the others needs a dermatologist. [10]
          </li>
          <li>
            <strong>Lock the guard on.</strong> Start long and work down. Leaving at least 1 mm keeps
            the cut ends above the skin. [4, 6]
          </li>
          <li>
            <strong>Start at the shoulders.</strong> Use a long or angled handle for the middle of your
            back. Let the trimmer rest on the skin without pressing. If you can’t see or reach a spot,
            leave it.
          </li>
          <li>
            <strong>Ask for help if you want it.</strong> Someone you trust can see what you can’t.
            Ask them to keep the guard on.
          </li>
          <li>
            <strong>Rinse and moisturize.</strong> Wash off the clippings and choose an oil-free
            moisturizer, which is less likely to block hair follicles. Then clean the guard. [9]
          </li>
        </ol>
        <Prose>
          <strong>A back razor</strong> leaves bare skin and a higher chance of ingrown hairs. If you
          use one, clip first, then use cream, a fresh blade and strokes that follow the grain. [4, 5]
        </Prose>
        <Prose>
          <strong>Hair-removal cream</strong> reaches further than a razor, though it can irritate.
          Test a small patch on your back, even if you’ve used the cream elsewhere, and wait 24 hours.
          Follow the time on the label and rinse at the first sting. [11]
        </Prose>
        <Prose>
          <strong>Waxing</strong> pulls hair from below the surface and can also cause ingrown hairs.
          Skip it if you use tretinoin, or if you’ve taken isotretinoin in the past six months. Your
          skin could tear. [4, 11]
        </Prose>
        <Prose>
          <strong>Laser hair removal</strong> lasts longest. In one study of 20 men, four sessions cut
          chest and back hair by about 80%. Two of the three authors worked for a laser company, and
          nobody in the study had the darkest skin tones. Burns, scars and lasting color changes can
          happen, with a higher risk of color changes in dark skin. Ask who runs the laser and how
          often they treat skin like yours. [4, 12, 13]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">One blade or five? Daily or not?</h2>
        <EvidenceBadge grade="emerging" />
        <Prose>
          Here the experts disagree. The American Academy of Dermatology says to shave daily, or at
          least every two to three days, so hair has less time to curl back in. The British
          Association of Dermatologists says every second day if you can. [2, 4]
        </Prose>
        <Prose>
          A 12-week trial put the question to 90 African American men with razor bumps. The group that shaved two or
          three times a week had fewer ingrown hairs than either daily group. Counts of
          bumps were similar. Men who shaved daily with upgraded products reported less itching than
          the less frequent group. [14]
        </Prose>
        <Prose>
          Blades are just as unsettled. Many dermatologists suggest a single blade because the first
          blade in a cartridge can tug the hair before the next one cuts it. Other researchers blame
          technique. One study found improvement with a guarded two-blade razor, but it had no
          comparison group and several authors worked for the manufacturer. [2, 6, 15]
        </Prose>
        <Prose>
          So run your own comparison. Change one thing, keep it for a few weeks and count the bumps.
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">If the bumps are already there</h2>
        <EvidenceBadge grade="established" />
        <Prose>
          Razor burn usually fades within a day or two. Razor bumps arrive a day or two after
          the shave and stay. They happen when a cut hair curves back into the skin, and they’re most
          common in men with tightly curled hair, especially Black men. Left alone, they can leave dark
          marks, grooves or raised scars. [3, 6]
        </Prose>
        <Prose>
          Stop shaving the area if you can. You may see new bumps at first. Many people improve within
          four to six weeks, and it can take three months to clear. Don’t pluck or dig out the
          hair. If work requires a clean shave, ask a clinician for a letter. Prescription creams,
          a short course of antibiotics and laser treatment are all options to discuss. [2, 4–6]
        </Prose>
        <Prose>
          Bumps at the back of the neck after close haircuts may be acne keloidalis nuchae, which can
          scar. Treatment works best early. Ask your barber to leave length there until someone has
          looked at it. [20]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">When it isn’t the razor</h2>
        <EvidenceBadge grade="established" />
        <Prose>
          If breakouts or new body hair started after you began testosterone, bring it up. The
          prescribing information lists acne, oily, flaky skin (seborrhea) and increased hair growth among
          reported reactions. Your prescriber can review the timing with you, so don’t change the
          dose on your own. Our guide to <Link href="/learn/testosterone-therapy">testosterone therapy</Link> covers
          what else gets monitored. [9, 16]
        </Prose>
        <Prose>
          Itchy, acne-like bumps across the upper back can also come from yeast in the hair follicles.
          That needs antifungal treatment, and a new razor won’t fix it. [9]
        </Prose>
      </section>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">Below the waist</h2>
        <EvidenceBadge grade="established" />
        <Prose>
          In a national survey, about one in four men who groomed their pubic hair had been injured
          doing it. Most injuries across the survey were cuts, and men most often hurt the scrotum. Taking
          everything off repeatedly was linked to more injuries. [18]
        </Prose>
        <Prose>
          Stand up, do it yourself, and use good light. Trimming with a guard is a
          gentler choice than shaving bare. Even tiny breaks in the skin can make it easier to get a
          sexually transmitted infection, so let cuts heal before sex. [17]
        </Prose>
      </section>

      <Callout tone="alert">
        <h2 className="sos-h2 mb-3">Don’t share blades. Don’t wait on an infection.</h2>
        <EvidenceBadge grade="high-risk" />
        <Prose>
          Razors can carry blood you can’t see. Hepatitis B can spread through a shared razor. Keep
          your own, and ask how your barber cleans tools between clients. [17, 19]
        </Prose>
        <Prose>
          Contact a clinician right away if redness spreads, the skin feels hot and tight,
          or you have fever or chills. Those can be signs of cellulitis, a skin infection that
          needs antibiotics. [21]
        </Prose>
      </Callout>

      <section className="mt-10">
        <h2 className="sos-h2 mb-3">The bottom line</h2>
        <Prose>
          Buy one adjustable clipper, a pack of blades and a plain moisturizer. Add a long-handled
          trimmer if your back bothers you. Go with the grain, leave a little length and stop when the
          skin complains. If bumps keep coming back after you change how you shave, a <strong>board-certified
          dermatologist</strong> can treat them before they scar. [2, 3]
        </Prose>
      </section>

      <SourcesCard slug={slug} />
      <Faq slug={slug} />
      <RelatedArticles slug={slug} />
    </ArticleShell>
  );
}

const th: React.CSSProperties = {
  textAlign: "left",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  fontSize: "11px",
  color: "var(--sos-copper-hot)",
  padding: "0 14px 10px 0",
  borderBottom: "1px solid var(--sos-line)",
  whiteSpace: "nowrap",
};

const td: React.CSSProperties = {
  textAlign: "left",
  color: "var(--sos-text-md)",
  padding: "12px 14px 12px 0",
  borderBottom: "1px solid var(--sos-line-soft)",
  verticalAlign: "top",
};
