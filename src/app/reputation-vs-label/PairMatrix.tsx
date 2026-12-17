"use client";

import { useState } from "react";
import { getInteraction, substances, type Substance } from "@/data/interactions";
import styles from "./interactions.module.css";

function Pair({ first, second }: { first: Substance; second: Substance }) {
  const claim = getInteraction(first.id, second.id);
  if (claim?.verdict !== "dont") return <span>Unreviewed</span>;
  return (
    <a className={styles.danger} href={`#pair-${claim.a}-${claim.b}`}
      aria-label={`Don’t mix ${first.label} and ${second.label}. Read why.`}>
      Don’t mix
    </a>
  );
}

export function PairMatrix() {
  const [selected, setSelected] = useState(substances[0].id);
  const first = substances.find(item => item.id === selected)!;
  return (
    <>
      <table className={styles.matrix} aria-describedby="interaction-warning">
        <caption className="sr-only">Substance interactions</caption>
        <thead>
          <tr>
            <td />
            {substances.map(item => <th scope="col" key={item.id}>{item.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {substances.map(row => (
            <tr key={row.id}>
              <th scope="row">{row.label}</th>
              {substances.map(col => (
                <td key={col.id}>
                  {row.id === col.id
                    ? <span aria-label="Same substance">—</span>
                    : <Pair first={row} second={col} />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.mobile}>
        <label htmlFor="first-substance">Compare with</label>
        <select id="first-substance" value={selected} onChange={event => setSelected(event.target.value)}
          aria-describedby="interaction-warning">
          {substances.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
        <p className="sos-note">Pairs with {first.label}</p>
        <ul aria-live="polite" aria-label={`Pairs with ${first.label}`}>
          {substances.filter(item => item !== first).map(item => (
            <li key={item.id}>
              <strong>{item.label}</strong>
              <Pair first={first} second={item} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
