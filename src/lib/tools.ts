/**
 * Interactive tools: the "instruments" surface. Single source for the /tools
 * hub, the sitemap, and llms.txt. Only `status: "live"` tools have a real route
 * and get indexed; "soon" entries are roadmap teasers on the hub only.
 */
export type Tool = {
  slug: string;
  title: string;
  blurb: string;
  /** One-line version for the homepage tile; the hub keeps the full blurb. */
  brief?: string;
  /** Short label for the hub card kicker. */
  kind: string;
  status: "live" | "soon";
};

export const tools: Tool[] = [
  {
    slug: "erectile-function-score",
    title: "SHIM score (IIEF-5)",
    blurb:
      "Answer five questions about erectile function. In about two minutes, you’ll have a score to discuss with your clinician.",
    brief: "Five questions, two minutes. The validated IIEF-5 screen, scored on your device.",
    kind: "Self-assessment",
    status: "live",
  },
  {
    slug: "free-testosterone",
    title: "Bioavailable testosterone calculator",
    blurb:
      "Enter total testosterone, SHBG and albumin to estimate free and bioavailable testosterone using the Vermeulen method.",
    brief:
      "Free and bioavailable testosterone from total T, SHBG, and albumin: the number a total-T result doesn't show.",
    kind: "Calculator",
    status: "live",
  },
  {
    slug: "assay-grader",
    title: "Blood panel assay grader",
    blurb:
      "Check which lab methods a panel uses to measure total and free testosterone before you pay for it.",
    brief:
      "Is that panel's assay any good? Grade it on method, not price, before you buy.",
    kind: "Grader",
    status: "live",
  },
  {
    slug: "treatment-cost",
    title: "ED-treatment cost estimator",
    blurb:
      "Compare the cost of ED medication or testosterone therapy across pharmacies and clinics. Include lab work, visits and supplies.",
    brief:
      "Labs, consult, medication, ancillaries: the whole bill, compared across the ways to buy it.",
    kind: "Calculator",
    status: "live",
  },
  {
    slug: "appointment-sheet",
    title: "Appointment sheet",
    blurb:
      "Print your symptoms, medications, lab results and questions on one page. Nothing is sent. It saves in this browser only if you choose Save to Prep Packet.",
    brief: "What changed, what you take, your labs and your questions, on one page to hand over.",
    kind: "Worksheet",
    status: "live",
  },
];

export const liveTools = tools.filter((t) => t.status === "live");
