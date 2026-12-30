/** Reading order is editorial. Filtering never changes an article’s photograph. */
export const momentGroups = [
  {
    id: "before-the-night",
    name: "Before the night",
    slugs: [
      "other-side-of-the-pump",
      "miami-vegas-after-dark",
      "how-to-shave-beard-back",
      "acid-lineup",
      "alcohol-free-bodybuilder",
      "cialis-generation",
      "pde5-lineup",
      "product-forms",
      "honey-packets",
      "bremelanotide-pde5",
    ],
    plates: [
      {
        src: "/editorial/counter.jpg", width: 768, height: 512,
        alt: "Pendant lights cast a warm glow across an empty wooden bar and exposed brick.",
      },
    ],
  },
  {
    id: "the-night-of",
    name: "The night of",
    slugs: [
      "alcohol-exception",
      "sober-at-space",
      "south-beach-at-35",
      "afterparty-consent",
      "poppers-and-ed-pills",
      "overdose-on-a-night-out",
      "psychogenic-ed",
      "premature-ejaculation",
      "low-desire-vs-ed",
      "delayed-ejaculation",
      "death-grip",
    ],
    plates: [
      {
        src: "/editorial/corner.jpg", width: 768, height: 512,
        alt: "Amber and blue storefront lights meet at an empty street corner after dark.",
      },
    ],
  },
  {
    id: "3-am",
    name: "3 a.m.",
    slugs: [
      "sleep-and-erections",
      "priapism-clock",
      "stuck-cock-ring",
      "hard-flaccid",
      "peyronies-disease",
      "enhancement",
      "retatrutide",
      "atx-304",
      "high-testosterone-low-desire",
      "read-your-labs",
    ],
    plates: [
      {
        src: "/editorial/bedside.jpg", width: 768, height: 1024,
        alt: "A bedside lamp lights an unmade bed beside heavy curtains.",
      },
    ],
  },
  {
    id: "the-morning-after",
    name: "The morning after",
    slugs: [
      "sunday-crash",
      "after-chemsex",
      "sex-on-drugs",
      "what-was-in-the-pill",
      "six-am-physique-check",
      "recovery-score",
      "morning-erections",
    ],
    plates: [
      {
        src: "/editorial/diner.jpg", width: 512, height: 768,
        alt: "A neon open sign glows above empty booths in a diner window at night.",
      },
    ],
  },
  {
    id: "the-visit",
    name: "The visit",
    slugs: [
      "erectile-function-signal",
      "urologist-visit",
      "ed-workup",
      "telemedicine-visit",
      "lying-to-your-urologist",
      "what-is-chemsex",
      "chemsex-and-your-clinician",
      "how-an-erection-works",
      "pelvic-floor-and-erections",
      "nocturnal-tumescence-testing",
      "venous-leak",
      "penile-doppler-ultrasound",
      "cavernosography",
      "xiaflex-collagenase",
      "penile-injections",
      "shockwave-therapy",
      "testosterone-test-cost",
      "apomorphine-troches",
      "testosterone-therapy",
    ],
    plates: [
      {
        src: "/editorial/clinic.jpg", width: 683, height: 1024,
        alt: "A red clinic sign lights a glass entrance and a row of bollards after dark.",
      },
      {
        src: "/editorial/pavement.jpg", width: 768, height: 576,
        alt: "Streetlights and headlights reflect off wet pavement between dark shopfronts.",
      },
    ],
  },
  {
    id: "the-long-run",
    name: "The long run",
    slugs: [
      "cialis-pre-workout",
      "training-for-erections",
      "is-it-helping",
      "pde5-long-term",
      "bodybuilders-bedroom-paradox",
      "trt-high-hematocrit",
      "trt-fertility",
      "fertility-bill",
      "post-prostatectomy-rehabilitation",
      "what-it-costs",
      "generic-pde5-value",
    ],
    plates: [
      {
        src: "/editorial/avenue.jpg", width: 1024, height: 683,
        alt: "Two rows of white streetlights recede along an empty avenue at night.",
      },
    ],
  },
  {
    id: "the-archive",
    name: "The archive",
    slugs: [
      "pegym-decade",
      "semen-retention",
      "wolverine-blend",
      "original-biohackers",
      "ghb-supplement-years",
      "proviron-underground",
      "withdrawn-erection-drugs",
    ],
    plates: [
      {
        src: "/editorial/mist.jpg", width: 1536, height: 1024,
        alt: "A single streetlamp shines through fog between a tree and dark houses.",
      },
    ],
  },
];

const cover = {
  src: "/editorial/after-hours.jpg", width: 679, height: 1024,
  alt: "A half-open lounge door spills red light onto the steps beside a blue-lit window.",
};

export function scenePlate(slug?: string) {
  if (slug === undefined) return cover;
  for (const { slugs, plates } of momentGroups) {
    const index = slugs.indexOf(slug);
    if (index >= 0) return plates[index % plates.length];
  }
  throw new Error(`Missing moment group for ${slug}`);
}

/** Keep the editorial sequence unless the reader searches or sorts. */
export function groupMoments<T extends { slug: string }>(
  articles: T[], order: "reading" | "sorted" | "search" = "reading",
) {
  const bySlug = new Map(articles.map(a => [a.slug, a]));
  const groups = momentGroups.map(({ id, name, slugs }) => ({
    id, name,
    list: order === "reading"
      ? slugs.flatMap(slug => bySlug.get(slug) ?? [])
      : articles.filter(a => slugs.includes(a.slug)),
  })).filter(group => group.list.length);
  // Lead with the section containing the best result, including on short queries.
  if (order === "search") groups.sort((a, b) => articles.indexOf(a.list[0]) - articles.indexOf(b.list[0]));
  return groups;
}
