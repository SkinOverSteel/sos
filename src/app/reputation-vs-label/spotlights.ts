import * as cabergoline from "@/app/learn/cabergoline/Article";
import * as arimidex from "@/app/learn/arimidex/Article";
import * as clomid from "@/app/learn/clomid/Article";
import * as pregnyl from "@/app/learn/pregnyl/Article";
import * as marinol from "@/app/learn/marinol/Article";
import * as epidiolex from "@/app/learn/epidiolex/Article";
import * as provigil from "@/app/learn/provigil/Article";
import * as lyrica from "@/app/learn/lyrica/Article";
import * as xanax from "@/app/learn/xanax/Article";
import * as ambien from "@/app/learn/ambien/Article";
import * as depoTestosterone from "@/app/learn/depo-testosterone/Article";
import * as genotropin from "@/app/learn/genotropin/Article";
import * as cialis from "@/app/learn/cialis/Article";
import * as vyleesi from "@/app/learn/vyleesi/Article";
import * as suboxone from "@/app/learn/suboxone/Article";
import * as vivitrol from "@/app/learn/vivitrol/Article";
import * as xyrem from "@/app/learn/xyrem/Article";
import * as methamphetamine from "@/app/learn/methamphetamine/Article";
import * as spravato from "@/app/learn/spravato/Article";
import * as viagra from "@/app/learn/viagra/Article";
import type { published } from "@/lib/reputation-vs-label/registry";
import { latest } from "@/lib/review";

/** Every published label spotlight, by registry slug. */
export const spotlights = {
  cabergoline,
  arimidex,
  clomid,
  pregnyl,
  spravato, viagra, xyrem, methamphetamine,
  marinol,
  epidiolex,
  provigil,
  lyrica,
  xanax,
  ambien,
  "depo-testosterone": depoTestosterone,
  genotropin,
  cialis,
  vyleesi,
  suboxone,
  vivitrol,
};

/** Later of the editorial review and the last check against the US label. */
export function spotlightChanged(entry: (typeof published)[number]) {
  return latest(spotlights[entry.slug].reviewed, entry.lastVerified);
}
