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

// Provisional verdicts for editorial review. Unlisted pairs are unassessed.
// "reviewed" records the source check. Source numbers refer to the linked article.
export const interactionClaims: InteractionClaim[] = [
  {
    a: "alcohol",
    b: "ghb",
    verdict: "dont",
    note: "Alcohol can worsen GHB’s effects on breathing and consciousness. Breathing can slow dangerously or stop.",
    articleSlug: "ghb-supplement-years",
    sources: [1, 3, 4],
    reviewed: "2026-12-17",
  },
  {
    a: "nitrite-poppers",
    b: "sildenafil",
    verdict: "dont",
    note: "Combining nitrite poppers with sildenafil can cause a dangerous drop in blood pressure.",
    articleSlug: "poppers-and-ed-pills",
    sources: [1, 2],
    reviewed: "2026-12-17",
  },
  {
    a: "nitrite-poppers",
    b: "tadalafil",
    verdict: "dont",
    note: "Nitrite poppers can cause a dangerous drop in blood pressure with tadalafil, even when it’s prescribed for urinary symptoms.",
    articleSlug: "sex-on-drugs",
    sources: [3],
    reviewed: "2026-12-17",
  },
  {
    a: "nitroglycerin",
    b: "sildenafil",
    verdict: "dont",
    note: "Sildenafil can amplify the blood pressure drop caused by nitroglycerin. For chest pain, call emergency services and tell responders about sildenafil.",
    articleSlug: "poppers-and-ed-pills",
    sources: [1, 2],
    reviewed: "2026-12-17",
  },
  {
    a: "nitroglycerin",
    b: "tadalafil",
    verdict: "dont",
    note: "Taking nitroglycerin with tadalafil can lower blood pressure dangerously. For chest pain, call emergency services and tell responders about tadalafil.",
    articleSlug: "cialis-generation",
    sources: [2],
    reviewed: "2026-12-17",
  },
];
