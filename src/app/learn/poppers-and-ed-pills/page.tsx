import { AfterHoursArticle, afterHoursMetadata } from "@/components/AfterHoursArticle";
import { Prose } from "@/components/Prose";
import { Callout } from "@/components/Callout";

const slug = "poppers-and-ed-pills";
export const metadata = afterHoursMetadata(slug);

export default function Page() {
  return (
    <AfterHoursArticle slug={slug} gradeNote="Both prescribing labels identify dangerous blood pressure interactions.">
      <Callout tone="alert" label="Dangerous combination"><Prose size="base">Don’t combine nitrite poppers with sildenafil (Viagra) or tadalafil (Cialis). Blood pressure can drop dangerously. Call <a href="tel:911">911</a> for chest pain, collapse, trouble breathing or someone who won’t wake up. [1–3, 5, 6]</Prose></Callout>
      <section>
        <h2>“I don’t take anything” can leave out both</h2>
        <Prose>
          Maybe you get tadalafil delivered for urinary symptoms. Maybe you use poppers occasionally
          during sex and have never thought of them as a medication. Neither one comes to mind when
          the intake form asks about your daily prescriptions.
        </Prose>
        <Prose>
          That’s exactly the gap worth closing. The interaction follows the substances. It doesn’t
          depend on your reason for using them, your partner’s gender or how often you have sex.
          [1–3]
        </Prose>
      </section>
      <section>
        <h2>An honest sentence saves time</h2>
        <Prose>
          “I took an ED pill and used poppers. I think it was tadalafil. I’m not sure when.” That
          gives a responder something useful to work with. If you have chest pain, mention the ED
          drug immediately because nitroglycerin is a nitrate too. [1–3]
        </Prose>
        <Prose>
          If you may have combined them and have no emergency symptoms, call US Poison Control right
          away at <a href="tel:+18002221222">1-800-222-1222</a>. Don’t try to work out a safe
          interval from a forum post. [5]
        </Prose>
      </section>
      <section>
        <h2>The honey packet counts</h2>
        <Prose>
          The FDA has found undeclared sildenafil or tadalafil in some honey products sold for
          sexual enhancement. If that’s all you remember taking, tell the team and keep the wrapper
          if it’s handy. An unknown amount is useful information too. [4]
        </Prose>
      </section>
    </AfterHoursArticle>
  );
}
