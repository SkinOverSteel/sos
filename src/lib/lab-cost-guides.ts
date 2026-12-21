export type GuideSection = {
  heading: string;
  body: string;
  bullets?: string[];
};

export type GuideFaq = {
  q: string;
  a: string;
};

export type LabCostGuide = {
  slug: string;
  title: string;
  /** Shorter search-result title when the headline runs past ~42 chars. */
  seoTitle?: string;
  description: string;
  kicker: string;
  evidenceGrade: "established" | "emerging" | "anecdote" | "high-risk";
  sources: Array<{ label: string; url: string; citation: string }>;
  disclaimer: string;
  handoff: {
    href: string;
    label: string;
    scenario: string;
  };
  sections: GuideSection[];
  faqs: GuideFaq[];
};

export const EDUCATIONAL_DISCLAIMER =
  "Bring these questions to your clinician.";

export const labCostGuides: LabCostGuide[] = [
  {
    slug: "normal-total-t-low-free-t",
    title: "Why can free testosterone be low when total T is normal?",
    seoTitle: "Normal total T but low free T: why",
    description:
      "Why a normal total testosterone result can still leave bioavailable and free testosterone low when SHBG is elevated, and how to calculate it before your visit.",
    kicker: "Lab Interpretation Guide",
    evidenceGrade: "established",
    sources: [
      {
        url: "https://www.endocrine.org/clinical-practice-guidelines/testosterone-therapy",
        label: "Endocrine Society Clinical Practice Guideline (2018)",
        citation:
          "Bhasin S, et al. J Clin Endocrinol Metab. 2018;103(5):1715–1744.",
      },
      {
        url: "https://pubmed.ncbi.nlm.nih.gov/10523012/",
        label: "Vermeulen Free Testosterone Equation (1999)",
        citation:
          "Vermeulen A, Verdonck L, Kaufman JM. J Clin Endocrinol Metab. 1999;84(10):3666–3672.",
      },
    ],
    disclaimer: EDUCATIONAL_DISCLAIMER,
    handoff: {
      href: "/tools/free-testosterone?scenario=high-shbg-low-free-t",
      label: "Open Bioavailable Testosterone Calculator with High-SHBG Example →",
      scenario: "high-shbg-low-free-t",
    },
    sections: [
      {
        heading: "Try changing just the SHBG value",
        body: "Start with total testosterone of 520 ng/dL, SHBG of 68 nmol/L and an assumed albumin of 4.3 g/dL. Compare the estimate with SHBG set to 35 nmol/L. With more binding protein, less testosterone is free. The estimate alone cannot diagnose a deficiency.",
      },
      {
        heading: "Common Drivers of Elevated SHBG",
        body: "Before assuming primary hormone deficiency, clinicians typically look at reversible factors that push SHBG higher:",
        bullets: [
          "Hyperthyroidism or elevated thyroid hormone",
          "Liver enzyme induction or chronic liver conditions",
          "Aging, very low-calorie diets, or certain anticonvulsant medications",
        ],
      },
      {
        heading: "Assay Method Matters",
        body: "Direct analog free-testosterone immunoassays are notoriously inaccurate at low concentrations. Calculated Free T (Vermeulen) using LC-MS/MS Total T, SHBG, and Albumin—or equilibrium dialysis—is the standard clinical approach.",
      },
    ],
    faqs: [
      {
        q: "What SHBG level is considered high?",
        a: "Use the reference range on your own report. If SHBG falls outside it, ask how that affects interpretation of your total testosterone.",
      },
      {
        q: "Should I test morning fasting?",
        a: "Clinicians generally confirm a low result with a repeat fasting morning sample and consider your symptoms before making a diagnosis.",
      },
    ],
  },
  {
    slug: "core-lab-panel-context",
    title:
      "How to read a sample testosterone lab report",
    seoTitle: "How to read a testosterone lab report",
    description:
      "Use a sample report to find the three inputs for a free testosterone estimate and decide what questions to bring to your clinician.",
    kicker: "Lab Panel Guide",
    evidenceGrade: "established",
    sources: [
      {
        url: "https://www.auanet.org/guidelines-and-quality/guidelines/erectile-dysfunction-(ed)-guideline",
        label: "AUA Erectile Dysfunction Guideline (2018)",
        citation:
          "Burnett AL, et al. J Urol. 2018;200(3):633–641.",
      },
      {
        url: "https://www.endocrine.org/clinical-practice-guidelines/testosterone-therapy",
        label: "Endocrine Society Hypogonadism Guideline",
        citation:
          "Bhasin S, et al. J Clin Endocrinol Metab. 2018;103(5):1715–1744.",
      },
    ],
    disclaimer: EDUCATIONAL_DISCLAIMER,
    handoff: {
      href: "/tools/free-testosterone?scenario=core-lab-panel",
      label: "Try the Bioavailable Testosterone Calculator →",
      scenario: "core-lab-panel",
    },
    sections: [
      {
        heading: "Find the three calculator inputs",
        body: "This example shows total testosterone of 450 ng/dL, SHBG of 35 nmol/L and albumin of 4.3 g/dL. Check each unit before entering values. If albumin is missing, ask how much an assumed value might change the estimate.",
      },
      {
        heading: "Decide what to ask next",
        body: "When was the blood drawn? Were you ill that day? Ask whether to repeat a low result on another morning. If low testosterone is confirmed, LH and FSH can help identify the cause.",
      },
    ],
    faqs: [
      {
        q: "Should I order a full panel before my visit?",
        a: "Bring any recent results. The clinician can decide which additional tests would change your care based on symptoms and history.",
      },
    ],
  },
  {
    slug: "ed-medication-pricing",
    title:
      "How to compare an ED prescription with a subscription",
    seoTitle: "ED prescription vs. subscription cost",
    description:
      "Compare the same number of sildenafil tablets over a year, including visits, shipping and recurring fees, to see the real cost.",
    kicker: "Cost & Access Guide",
    evidenceGrade: "established",
    sources: [
      {
        url: "https://www.accessdata.fda.gov/scripts/cder/ob/index.cfm",
        label: "FDA Orange Book Generic Equivalence",
        citation: "U.S. Food and Drug Administration, Approved Drug Products.",
      },
    ],
    disclaimer: EDUCATIONAL_DISCLAIMER,
    handoff: {
      href: "/tools/treatment-cost?scenario=ed-cash-vs-subscription",
      label: "Try the cost estimator with sample values →",
      scenario: "ed-cash-vs-subscription",
    },
    sections: [
      {
        heading: "Compare eight doses per month",
        body: "Suppose a pharmacy charges $16 a month for eight tablets plus $4 shipping. Add a $90 annual visit. That comes to $330 for 96 tablets. These figures illustrate the arithmetic and are separate from the estimator’s assumptions.",
      },
      {
        heading: "Check what the subscription includes",
        body: "A $30 monthly subscription for the same drug, strength and quantity costs $360 a year if visits and shipping are included. The difference is $30. Replace both quotes with your own and check for renewal fees.",
      },
    ],
    faqs: [
      {
        q: "What can the FDA Orange Book tell me?",
        a: "It lists approved products and therapeutic equivalence information. Ask a pharmacy for current prices.",
      },
    ],
  },
];

export function getLabCostGuide(slug: string): LabCostGuide | undefined {
  return labCostGuides.find((g) => g.slug === slug);
}
