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

// Tool covers use the same palette of photographs and engraved plates.
export type CoverArt = Frame | "clinical-signal" | "blood" | "flow";
export const toolCovers: Record<string, CoverArt> = {
  "erectile-function-score": "flow",
  "free-testosterone": "blood",
  "assay-grader": "amber",
  "treatment-cost": "bill",
  "appointment-sheet": "conversation",
};
