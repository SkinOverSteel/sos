import type { Article } from "./articles";

export type AfterHoursSeries = NonNullable<Article["afterHoursSeries"]>;

export const seriesLabels: Record<AfterHoursSeries, string> = {
  "miami-after-hours": "Miami After Hours",
  chemsex: "Chemsex",
};

export const seriesIds = Object.keys(seriesLabels) as AfterHoursSeries[];
