/** Reading order is editorial. Filtering never changes an article’s photograph. */
export const momentGroups = [
  {
    id: "before-the-night",
    name: "Before the night",
    slugs: [
      "miami-vegas-after-dark",
      "how-to-shave-beard-back",
      "alcohol-free-bodybuilder",
      "cialis-generation",
      "pde5-lineup",
      "product-forms",
      "honey-packets",
      "bremelanotide-pde5",
      "cialis-pre-workout",
      "other-side-of-the-pump",
      "what-is-chemsex",
      "afterparty-consent",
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
      "poppers-and-ed-pills",
      "overdose-on-a-night-out",
      "psychogenic-ed",
      "premature-ejaculation",
      "venous-leak",
      "low-desire-vs-ed",
      "delayed-ejaculation",
      "death-grip",
      "acid-lineup",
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
      "pegym-decade",
      "wolverine-blend",
      "retatrutide",
      "atx-304",
      "read-your-labs",
      "penile-doppler-ultrasound",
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
      "bodybuilders-bedroom-paradox",
      "semen-retention",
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
      "chemsex-and-your-clinician",
      "how-an-erection-works",
      "pelvic-floor-and-erections",
      "nocturnal-tumescence-testing",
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
      "training-for-erections",
      "is-it-helping",
      "pde5-long-term",
      "high-testosterone-low-desire",
      "trt-high-hematocrit",
      "trt-fertility",
      "fertility-bill",
      "post-prostatectomy-rehabilitation",
      "what-it-costs",
      "generic-pde5-value",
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
      {
        src: "/editorial/avenue.jpg", width: 1024, height: 683,
        alt: "Two rows of white streetlights recede along an empty avenue at night.",
      },
    ],
  },
];

const cover = {
  src: "/editorial/after-hours.jpg", width: 683, height: 1024,
  alt: "Light from a bedside lamp falls across white pillows beneath a narrow hotel window.",
};

export function scenePlate(slug?: string) {
  if (slug === undefined) return cover;
  for (const { slugs, plates } of momentGroups) {
    const index = slugs.indexOf(slug);
    if (index >= 0) return plates[index % plates.length];
  }
  throw new Error(`Missing moment group for ${slug}`);
}
