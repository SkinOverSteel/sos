export const panoramas = ["sleep", "dawn", "bill", "amber", "conversation", "chairs", "running", "rain"] as const;
export type Frame = "window" | "hands" | "profile" | "skin" | "neck" | "linen" | typeof panoramas[number];

// Choose by subject, independent of the evidence grade or the active library filter.
export const frames: Record<string, Frame> = {
  "atx-304": "running",
  "retatrutide": "amber",
  "erectile-function-signal": "profile",
  "how-an-erection-works": "skin",
  "morning-erections": "dawn",
  "pelvic-floor-and-erections": "running",
  "sleep-and-erections": "sleep",
  "premature-ejaculation": "rain",
  "psychogenic-ed": "conversation",
  "peyronies-disease": "hands",
  "venous-leak": "chairs",
  "low-desire-vs-ed": "linen",
  "delayed-ejaculation": "dawn",
  "hard-flaccid": "neck",
  "nocturnal-tumescence-testing": "sleep",
  "penile-doppler-ultrasound": "chairs",
  "cavernosography": "hands",
  "testosterone-therapy": "conversation",
  "pde5-long-term": "window",
  "pde5-lineup": "amber",
  "trt-fertility": "rain",
  "shockwave-therapy": "chairs",
  "post-prostatectomy-rehabilitation": "running",
  "xiaflex-collagenase": "hands",
  "penile-injections": "linen",
  "apomorphine-troches": "amber",
  "bremelanotide-pde5": "skin",
  "urologist-visit": "chairs",
  "telemedicine-visit": "conversation",
  "testosterone-test-cost": "bill",
  "what-it-costs": "hands",
  "generic-pde5-value": "amber",
  "enhancement": "neck",
  "product-forms": "amber",
  "priapism-clock": "dawn",
  "cialis-pre-workout": "running",
  "death-grip": "hands",
  "stuck-cock-ring": "skin",
  "semen-retention": "rain",
  "honey-packets": "bill",
  "lying-to-your-urologist": "conversation",
  "withdrawn-erection-drugs": "amber",
  "proviron-underground": "neck",
  "wolverine-blend": "skin",
  "pegym-decade": "window",
};

export const plates: Record<string, [string, number]> = {
  "training-for-erections": ["flow", 335],
  "ed-workup": ["walls", 388],
  "read-your-labs": ["blood", 287],
  "trt-high-hematocrit": ["blood", 287],
};

/** Alt text + caption for engraved plates rendered through <Figure>. */
export const plateFigures: Record<
  keyof typeof plates,
  { alt: string; caption: string }
> = {
  "training-for-erections": {
    alt: "Engraved plate of branching vessel flow, ink on paper",
    caption:
      "Flow adapts. Training that loads the vessels is what moves the nitric-oxide system — intensity is the lever, not time on a quiet treadmill.",
  },
  "ed-workup": {
    alt: "Engraved plate of structural walls and chambers in cross-section",
    caption:
      "Structure before prescriptions. The workup is walls and tiers: history, exam, and labs before anything narrower is justified.",
  },
  "read-your-labs": {
    alt: "Engraved plate of a blood-drop mark with ruled scale lines",
    caption:
      "The numbers that matter. Cut points drawn to scale — unremarkable range, where attention starts, and the threshold that changes the plan.",
  },
  "trt-high-hematocrit": {
    alt: "Engraved plate of a blood-drop mark with ruled scale lines",
    caption:
      "Blood thickens on TRT. Hematocrit is the monitoring number that decides whether to hold, donate, or adjust the dose.",
  },
};

// Tool covers use the same palette of photographs and engraved plates.
export type CoverArt = Frame | "clinical-signal" | "blood" | "flow";
export const toolCovers: Record<string, CoverArt> = {
  "erectile-function-score": "flow",
  "free-testosterone": "blood",
  "assay-grader": "amber",
  "treatment-cost": "bill",
  "appointment-sheet": "conversation",
};
