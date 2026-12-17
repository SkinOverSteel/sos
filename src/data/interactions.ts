export type Verdict = "fine" | "caution" | "dont" | "unknown" | "na";
export type SubstanceClass = "vasodilator" | "nitrate" | "stimulant" | "depressant"
  | "cannabinoid" | "opioid" | "dissociative" | "gabaergic";

export type Substance = {
  id: string;
  label: string;
  class: SubstanceClass;
  blurb: string;
  articleSlug?: string;
};

export type InteractionClaim = {
  a: string;
  b: string;
  verdict: Verdict;
  note: string;
  articleSlug?: string;
  sources?: number[];
  reviewed: string;
};

export const substances: readonly Substance[] = [
  {
    id: "alcohol",
    label: "Alcohol",
    class: "depressant",
    blurb: "Alcohol slows activity in the central nervous system.",
    articleSlug: "alcohol-exception",
  },
  {
    id: "ghb",
    label: "GHB",
    class: "gabaergic",
    blurb: "GHB can slow breathing and cause loss of consciousness on its own.",
    articleSlug: "ghb-supplement-years",
  },
  {
    id: "poppers",
    label: "Nitrite poppers",
    class: "vasodilator",
    blurb: "Poppers contain alkyl nitrites that widen blood vessels.",
    articleSlug: "poppers-and-ed-pills",
  },
  {
    id: "sildenafil",
    label: "Sildenafil",
    class: "vasodilator",
    blurb: "Sildenafil is a PDE5 inhibitor sold under the brand name Viagra.",
    articleSlug: "poppers-and-ed-pills",
  },
  {
    id: "tadalafil",
    label: "Tadalafil",
    class: "vasodilator",
    blurb: "Tadalafil is a PDE5 inhibitor prescribed for erectile dysfunction or urinary symptoms.",
    articleSlug: "cialis-generation",
  },
  {
    id: "nitrates",
    label: "Nitrate medicines",
    class: "nitrate",
    blurb: "Nitrate medicines include nitroglycerin used for chest pain.",
    articleSlug: "cialis-generation",
  },
];

// Each source number belongs to the named article. See docs/interaction-claim-ledger.md.
export const interactionClaims: readonly InteractionClaim[] = [
  {
    a: "alcohol",
    b: "ghb",
    verdict: "dont",
    note: "Alcohol increases the risk of dangerously slow breathing with GHB. GHB alone can also suppress breathing.",
    articleSlug: "sex-on-drugs",
    sources: [1],
    reviewed: "2026-12-17",
  },
  {
    a: "poppers",
    b: "sildenafil",
    verdict: "dont",
    note: "Combining nitrite poppers with sildenafil can cause a dangerous drop in blood pressure.",
    articleSlug: "poppers-and-ed-pills",
    sources: [1, 2],
    reviewed: "2026-12-17",
  },
  {
    a: "poppers",
    b: "tadalafil",
    verdict: "dont",
    note: "Blood pressure can fall dangerously with nitrite poppers and tadalafil, even when tadalafil is prescribed for urinary symptoms.",
    articleSlug: "sex-on-drugs",
    sources: [3],
    reviewed: "2026-12-17",
  },
  {
    a: "nitrates",
    b: "tadalafil",
    verdict: "dont",
    note: "Combining tadalafil with nitrate medicines such as nitroglycerin can cause a dangerous drop in blood pressure.",
    articleSlug: "cialis-generation",
    sources: [2],
    reviewed: "2026-12-17",
  },
];

// Absence means no reviewed claim. Never infer safety or a verdict from class membership.
export function getInteraction(a: string, b: string): InteractionClaim | undefined {
  return interactionClaims.find(claim =>
    (claim.a === a && claim.b === b) || (claim.a === b && claim.b === a)
  );
}
