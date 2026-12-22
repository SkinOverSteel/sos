import type { Article } from "./articles";

export type AfterHoursSeries = NonNullable<Article["afterHoursSeries"]>;

export const seriesLabels: Record<AfterHoursSeries, string> = {
  "miami-after-hours": "Miami After Hours",
  chemsex: "Chemsex",
};

export const seriesIds = Object.keys(seriesLabels) as AfterHoursSeries[];

export const seriesDetails = {
  chemsex: {
    kind: "clinical",
    frame: "Recognize risks during sex involving drugs and plan what to discuss with your clinician.",
    start: "what-is-chemsex",
  },
  "miami-after-hours": {
    kind: "situational",
    frame: "How training, nightlife, sleep and sex intersect on a night out and the morning after.",
    start: "miami-vegas-after-dark",
  },
} satisfies Record<AfterHoursSeries, {kind:"clinical"|"situational"; frame:string; start:string}>;
