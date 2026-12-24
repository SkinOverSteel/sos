import { articles } from "@/lib/articles";
import { PAGE_DATES } from "@/lib/page-dates";
import { providers } from "@/lib/providers";
import { lastChanged, latest } from "@/lib/review";

/** Newest change to any article: home, /learn and /updates all list them. */
export const LIBRARY_CHANGED = latest(...articles.map(lastChanged));

/** The directory's own words, or the last time a provider link was checked. */
export const DIRECTORY_CHANGED = latest(PAGE_DATES["/directory"], ...providers.map(p => p.linkChecked ?? ""));
