type NextStep = { href: `/${string}`; label: string; question?: string };

const support: NextStep = { href: "/support", label: "Get support now" };

// One editorial choice per story, in library order. Keep visit prompts specific
// to the question the reader can take away. No automatic section fallback.
export const nextSteps: Record<string, NextStep> = {
  // Before the night
  "other-side-of-the-pump": { href: "/learn/cialis-pre-workout", label: "See what the Cialis workout studies measured" },
  "miami-vegas-after-dark": { href: "/learn/south-beach-at-35", label: "Plan a night out around an early flight" },
  "how-to-shave-beard-back": { href: "/tools/appointment-sheet", label: "Note when the irritation started for your dermatologist", question: "What could be causing the irritation after I shave?" },
  "acid-lineup": { href: "/tools/appointment-sheet", label: "List your reflux symptoms and medicines", question: "Could any of my medicines be making my reflux worse?" },
  "alcohol-free-bodybuilder": { href: "/learn/sober-at-space", label: "Plan a night out without the bottle split" },
  "cialis-generation": { href: "/learn/psychogenic-ed", label: "Explore how anxiety can change an erection" },
  "pde5-lineup": { href: "/learn/generic-pde5-value", label: "Compare pharmacy quotes for the same ED medicine" },
  "product-forms": { href: "/guides/finding-care", label: "Check the credentials of an online prescriber" },
  "honey-packets": { href: "/learn/what-was-in-the-pill", label: "See what a pill stamp can leave out" },
  "bremelanotide-pde5": { href: "/reputation-vs-label/vyleesi", label: "Check who the Vyleesi label covers" },

  // The night of
  "alcohol-exception": { href: "/learn/alcohol-free-bodybuilder", label: "Explore alcohol-free training and recovery" },
  "sober-at-space": { href: "/learn/afterparty-consent", label: "Talk about consent when plans change" },
  "south-beach-at-35": { href: "/learn/six-am-physique-check", label: "Make sense of a hotel weigh-in after a late night" },
  "afterparty-consent": { href: "/learn/after-chemsex", label: "See what needs attention now after a possible exposure" },
  "poppers-and-ed-pills": support,
  "overdose-on-a-night-out": support,
  "psychogenic-ed": { href: "/learn/ed-workup", label: "See how a clinician checks for other causes" },
  "premature-ejaculation": { href: "/tools/appointment-sheet", label: "Write down what bothers you about timing and control", question: "How can we talk about timing and control during sex?" },
  "low-desire-vs-ed": { href: "/learn/urologist-visit", label: "Find words for what changed before your visit" },
  "delayed-ejaculation": { href: "/tools/appointment-sheet", label: "Record when the delay began and what you take", question: "Could one of my medications be contributing to the delay?" },
  "death-grip": { href: "/learn/delayed-ejaculation", label: "Explore other reasons it takes longer to finish" },

  // 3 a.m.
  "sleep-and-erections": { href: "/tools/appointment-sheet", label: "Note what changed in your sleep and erections", question: "Could my sleep be affecting my erections?" },
  "priapism-clock": support,
  "stuck-cock-ring": support,
  "hard-flaccid": { href: "/learn/pelvic-floor-and-erections", label: "Explore what a pelvic floor assessment can tell you" },
  "peyronies-disease": { href: "/learn/urologist-visit", label: "Prepare for a urology visit about a new curve" },
  "enhancement": { href: "/learn/product-forms", label: "Check what’s in the product you’re considering" },
  "retatrutide": { href: "/guides/finding-care", label: "Check a clinician’s credentials before booking" },
  "atx-304": { href: "/learn/training-for-erections", label: "Look at the evidence for exercise and erectile function" },
  "high-testosterone-low-desire": { href: "/learn/low-desire-vs-ed", label: "Sort out changes in desire and erections" },
  "read-your-labs": { href: "/labs#baseline", label: "Open the baseline testosterone checklist" },

  // The morning after
  "sunday-crash": { href: "/learn/sober-at-space", label: "Find words for turning down a drink" },
  "after-chemsex": support,
  "sex-on-drugs": { href: "/learn/after-chemsex", label: "Check what care to seek today" },
  "what-was-in-the-pill": { href: "/learn/overdose-on-a-night-out", label: "Review what to do for a suspected overdose" },
  "six-am-physique-check": { href: "/learn/recovery-score", label: "Compare your watch reading with how you feel" },
  "recovery-score": { href: "/learn/sleep-and-erections", label: "See why snoring belongs in a conversation about erections" },
  "morning-erections": { href: "/learn/sleep-and-erections", label: "Explore the link between sleep and erections" },

  // The visit
  "erectile-function-signal": { href: "/guides/ed-heart-health", label: "Prepare questions about ED and heart health" },
  "urologist-visit": { href: "/tools/appointment-sheet", label: "Put your questions on an appointment sheet", question: "What should I keep track of before our next visit?" },
  "ed-workup": { href: "/labs#ed-workup", label: "Review the ED workup checklist" },
  "telemedicine-visit": { href: "/guides/finding-care", label: "Check who handles follow-up after an online visit" },
  "lying-to-your-urologist": { href: "/tools/appointment-sheet", label: "Add the medicines and supplements you left out", question: "How might the medicines or supplements I left out affect my care?" },
  "what-is-chemsex": { href: "/learn/chemsex-and-your-clinician", label: "Find a way to bring up chemsex at a visit" },
  "chemsex-and-your-clinician": { href: "/tools/appointment-sheet", label: "Write down the support you want to ask for", question: "What support is available if I want to change how I use drugs during sex?" },
  "how-an-erection-works": { href: "/learn/erectile-function-signal", label: "See what a change in erections can signal" },
  "pelvic-floor-and-erections": { href: "/learn/urologist-visit", label: "Prepare questions about pain or tightness" },
  "nocturnal-tumescence-testing": { href: "/learn/morning-erections", label: "See what you can learn from mornings at home" },
  "venous-leak": { href: "/learn/penile-doppler-ultrasound", label: "See what a Doppler scan can and can’t show" },
  "penile-doppler-ultrasound": { href: "/learn/urologist-visit", label: "Plan what to ask about your scan results" },
  "cavernosography": { href: "/learn/penile-doppler-ultrasound", label: "Compare what a Doppler scan measures" },
  "xiaflex-collagenase": { href: "/learn/peyronies-disease", label: "See how the stage of Peyronie’s disease shapes treatment choices" },
  "penile-injections": { href: "/learn/priapism-clock", label: "Review when a prolonged erection needs emergency care" },
  "shockwave-therapy": { href: "/learn/ed-workup", label: "Review the evaluation before paying for sessions" },
  "testosterone-test-cost": { href: "/tools/assay-grader", label: "Check the testing methods in your lab quote" },
  "apomorphine-troches": { href: "/learn/product-forms", label: "Compare a troche with other medication forms" },
  "testosterone-therapy": { href: "/learn/trt-fertility", label: "Discuss fertility goals before starting treatment" },

  // The long run
  "cialis-pre-workout": { href: "/reputation-vs-label/cialis", label: "Compare gym claims with the Cialis label" },
  "training-for-erections": { href: "/tools/shim", label: "Take the SHIM self-check" },
  "is-it-helping": { href: "/log", label: "Compare weekly check-ins in the Log" },
  "pde5-long-term": { href: "/learn/is-it-helping", label: "Weigh benefits and side effects before your next refill" },
  "bodybuilders-bedroom-paradox": { href: "/learn/low-desire-vs-ed", label: "Separate a change in desire from trouble with erections" },
  "trt-high-hematocrit": { href: "/labs#on-therapy", label: "Open the testosterone monitoring checklist" },
  "trt-fertility": { href: "/tools/appointment-sheet", label: "Bring your fertility questions to the prescriber", question: "How could testosterone treatment affect my fertility goals?" },
  "fertility-bill": { href: "/learn/trt-fertility", label: "Explore testosterone therapy and sperm production" },
  "post-prostatectomy-rehabilitation": { href: "/tools/appointment-sheet", label: "Write down your recovery goals for follow-up", question: "What recovery milestones should I expect after surgery?" },
  "what-it-costs": { href: "/tools/treatment-cost", label: "Open the treatment cost estimator" },
  "generic-pde5-value": { href: "/tools/treatment-cost", label: "Compare a year of prescription costs" },

  // The archive
  "pegym-decade": { href: "/learn/enhancement", label: "Examine the evidence behind enhancement claims" },
  "semen-retention": { href: "/learn/read-your-labs", label: "Learn how to interpret a testosterone result" },
  "wolverine-blend": { href: "/learn/enhancement", label: "Check whether the research fits the product" },
  "original-biohackers": { href: "/learn/ghb-supplement-years", label: "Explore GHB’s supplement years" },
  "ghb-supplement-years": { href: "/reputation-vs-label/xyrem", label: "Compare the old gym claims with the Xyrem label" },
  "proviron-underground": { href: "/learn/high-testosterone-low-desire", label: "Explore why desire can fade despite a high testosterone result" },
  "withdrawn-erection-drugs": { href: "/learn/apomorphine-troches", label: "Follow apomorphine from Uprima to compounded troches" },
};
