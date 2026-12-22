import Link from "next/link";
import { interactionClaims, substances } from "@/data/interactions";
import { SOURCES } from "@/lib/sources";
import { PairMatrix } from "./PairMatrix";
import styles from "./interactions.module.css";

export function InteractionGrid() {
  return (
    <section id="interactions" aria-labelledby="interaction-title" className={styles.section}>
      <p className="sos-kicker">Sin Dept. · After hours</p>
      <h2 id="interaction-title" className="sos-h2">Interaction grid</h2>
      <p className="sos-prose" id="interaction-warning">
        <strong>Unreviewed does not mean safe.</strong> We’ve reviewed only four pairs.
        Other combinations can also be dangerous. Ask a pharmacist or clinician before mixing substances.
      </p>
      <p className="sos-note">
        Suspected overdose, trouble breathing or someone won’t wake up? In the US, call{" "}
        <a href="tel:911">911</a> now.
      </p>
      <PairMatrix />
      <h3 className="sos-kicker">Why these pairs are dangerous</h3>
      <div className={styles.cards}>
        {interactionClaims.filter(claim => claim.verdict === "dont").map(claim => {
          const { a, b, articleSlug, sources } = claim;
          const first = substances.find(item => item.id === a)!;
          const second = substances.find(item => item.id === b)!;
          const id = `pair-${a}-${b}`;
          return (
            <div key={id} id={id} tabIndex={-1} className={`sos-card ${styles.card}`}>
              <h4>Don’t mix {first.label} + {second.label}</h4>
              <p className="sos-prose">{claim.note}</p>
              {articleSlug && (
                <p className="sos-note">
                  <Link prefetch={false} href={`/learn/${articleSlug}`}>Read the article</Link>
                  {sources?.map(n => {
                    const source = SOURCES[articleSlug][n - 1];
                    return <a key={n} href={source.url} aria-label={`Source ${n}: ${source.title}`}> [{n}]</a>;
                  })}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
