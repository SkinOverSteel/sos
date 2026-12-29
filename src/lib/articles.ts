import type { ArticleCta } from "./content/schema";
import type { Grade } from "@/components/EvidenceBadge";

export type Article = {
  cta?: ArticleCta;
  slug: string;
  title: string;
  /** One-line plain-English promise under the H1: what the reader gets. */
  deck: string;
  summary: string;
  /** Article-specific caveat below the numbered sources. */
  sourceNote?: string;
  grade: Grade;
  section: string;
  /** Curated onto the homepage "Start here" set. */
  featured?: boolean;
  afterHours?: boolean;
  afterHoursSeries?: "miami-after-hours" | "chemsex";
  /** First published (ISO date). */
  published: string;
  /** Last reviewed against the editorial standard (ISO date). Move it only for a real review. */
  reviewed: string;
  /** Last day the wording, FAQ or grade changed, when later than `reviewed`. See `npm run articles:dates`. */
  updated?: string;
  /** Named clinician sign-off: a slug from reviewers.ts and the day they approved the text. */
  clinicianReview?: { by: string; date: string };
  changes?: ({ date: string } & (
    | { kind: "correction"; note: string }
    | { kind: "grade"; from: Grade; to: Grade; reason: string }
  ))[];
};

/** Open Floor education library: single source for the /learn hub + sitemap. */
export const articles: Article[] = [
  {
    slug: "how-to-shave-beard-back",
    sourceNote: "Shaving advice here comes largely from professional dermatology guidance. We found no trial comparing tools for back hair. The British Association of Dermatologists leaflet was last updated in January 2021 and is past its listed review date. We name no brands and link to no products.",
    title: "How to shave your beard, mustache and back",
    deck: "The right tools, the right direction and a little length left behind. Your skin will tell you if you went too close.",
    summary: "Which tools to use for your beard, mustache and back, how to shave without razor bumps, and when a rash or a changing spot needs a dermatologist.",
    grade: "emerging",
    section: "Foundations",
    published: "2026-12-24",
    reviewed: "2026-12-24",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "high-testosterone-low-desire",
    title: "High testosterone, low desire",
    deck: "Your testosterone result is above range. You still haven’t wanted sex in weeks. Which part of that story gets heard?",
    summary: "Why a high testosterone reading can coexist with low libido, how estradiol fits in and what to bring to a sexual health visit.",
    grade: "established",
    section: "Conditions",
    published: "2026-12-17",
    reviewed: "2026-12-17",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "alcohol-exception",
    title: "The alcohol exception",
    deck: "You check every ingredient in a pre-workout. At dinner, two cans count as two drinks. Look again.",
    summary: "How drink size, alcohol strength and long-term cancer risk get lost when fitness culture treats alcohol as a social free pass.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-12-17",
    reviewed: "2026-12-17",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "south-beach-at-35",
    title: "South Beach at 35",
    deck: "You still want the music, the flirting and the ocean in the morning. This time you’ve got a vote on when the night ends.",
    summary: "A Miami night out with room for desire, sleep, consent and a safe ride home, without treating age or muscle as protection.",
    grade: "established",
    section: "Foundations",
    published: "2026-12-17",
    reviewed: "2026-12-17",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "bodybuilders-bedroom-paradox",
    title: "The bodybuilder’s bedroom paradox",
    deck: "You still want your partner. You’ve started going to bed after they fall asleep. What changed first?",
    summary: "How to separate desire, erection changes and avoidance after anabolic steroid use, and what to bring to a sexual health visit.",
    grade: "emerging",
    section: "Conditions",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "cialis-generation",
    title: "The Cialis generation",
    deck: "The date went well. Now you’re wondering whether you can leave the pill at home.",
    summary: "What a US student survey tells us about recreational ED medication, confidence and satisfaction, plus the tadalafil safety warnings.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "sex-on-drugs",
    title: "Sex on drugs",
    deck: "It felt easier to say what you wanted. Could you both still change your minds?",
    summary: "An honest conversation about sex, disinhibition, consent, dangerous drug interactions and time-sensitive care after a possible HIV exposure.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "original-biohackers",
    title: "The original biohackers",
    deck: "A sleep pitch, a recalled supplement and a name on a bottle in 1990. How gym lore travels.",
    summary: "The sales pitch linking L-tryptophan, GHB and bodybuilding, and what a Florida poisoning report can tell us about supplement claims.",
    grade: "anecdote",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-17",
    updated: "2026-12-29",
    changes: [{ date: "2026-12-17", kind: "grade", from: "high-risk", to: "anecdote", reason: "The grade covers how gym lore travels, which rests on individual reports." }],
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "fertility-bill",
    title: "The fertility bill comes due",
    deck: "You said kids were a few years away. Now you’re picking a month. What can a testosterone result actually tell you?",
    summary: "The HAARLEM study followed amateur athletes through androgen use and recovery. Blood testosterone and sperm counts told different stories.",
    grade: "established",
    section: "The workup",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "ghb-supplement-years",
    title: "Before the club, GHB was on the supplement shelf",
    deck: "Bodybuilders heard a pitch about sleep and fat loss. Some clubgoers wanted connection without drinking. The poison reports arrived in 1990.",
    summary: "The health-food store history of GHB, the appeal of alcohol-free nightlife, consent, dependence and what prescription sodium oxybate actually treats.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "sober-at-space",
    title: "Sober at Space, still there for the music",
    deck: "An alcohol-free night in Miami starts in the group chat. Keep the people, the music and your own way home.",
    summary: "How to skip the bottle split, handle pressure to drink, include sober friends and get home without a drowsy driver.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "six-am-physique-check",
    title: "The 6 a.m. physique check",
    deck: "You left the club, stepped on a hotel scale and decided your metabolism was broken. What can one morning actually tell you?",
    summary: "How fluid shifts, sleep loss and appetite affect a bodybuilding check-in after a late night and what an A1C test measures.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "alcohol-free-bodybuilder",
    title: "The alcohol-free bodybuilder",
    deck: "What the famous 24% figure measures, what it leaves out and how to figure out whether cutting back changes your week.",
    summary: "Alcohol and muscle protein synthesis, recovery, appetite, sleep and safer decisions for lifters who want to drink less.",
    grade: "emerging",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    slug: "acid-lineup",
    sourceNote: "Which rung you start on, and whether you ever reach the top one, is a decision for a prescriber who knows your other medicines and your history.",
    title: "The acid line-up: antacids, alginates, PPIs and vonoprazan",
    deck:
      "Four rungs, one order. What each one actually does, and the two medicines that make the rest look optional.",
    summary:
      "Compare antacids, alginates, H2 blockers, PPIs and vonoprazan for reflux by onset, duration, timing and interactions, and when reflux needs a scope.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-12-21",
    reviewed: "2026-12-21",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "other-side-of-the-pump",
    title: "The other side of the pump",
    deck: "Coffee, pre-workout, an energy drink and a pounding heart. Why the whole day belongs in the conversation.",
    summary: "Stimulants, gym supplements, blood pressure, chest symptoms and the difference between a training pump and cardiovascular safety.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "poppers-and-ed-pills",
    title: "Poppers and ED pills",
    deck: "One may be in the medicine cabinet, the other in a nightstand. They belong in the same medication history.",
    summary: "How poppers interact with Viagra and Cialis, the risk of hidden ingredients in sexual enhancement products and what emergency staff need to know.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "sunday-crash",
    title: "The Sunday crash",
    deck: "When the room goes quiet, anxiety can get loud. What to do with the low mood that follows a weekend out.",
    summary: "Hangover anxiety, short sleep, alcohol withdrawal, mental health warning signs and getting help after nightlife.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "what-was-in-the-pill",
    title: "What was actually in that pill?",
    deck: "A familiar imprint, a friend you trust and a foil packet can each give you more confidence than the evidence warrants.",
    summary: "Counterfeit pills, hidden drugs in sexual enhancement honey, unexpected opioid exposure and the limits of overdose statistics.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "afterparty-consent",
    title: "The conversation before the afterparty",
    deck: "You wanted less alcohol, a little more nerve and a good night with somebody. Here’s the part worth saying out loud.",
    summary: "Sex, attraction and consent in Miami nightlife, including impaired awareness, GHB, alcohol-free dates and urgent care after a possible HIV exposure.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "recovery-score",
    title: "Recovery is more than a wearable score",
    deck: "Your ring says you’re ready. Your partner says you stopped breathing in your sleep. Which one gets your attention?",
    summary: "What sleep trackers and heart rate variability can tell you, which sleep apnea symptoms to watch for and what to bring to a sleep evaluation.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "overdose-on-a-night-out",
    title: "When your friend won’t wake up",
    deck: "Call 911 for a suspected overdose. What to say from a crowded club or hotel, what naloxone can do and why somebody needs to stay.",
    summary: "Overdose response in the US, emergency signs, naloxone, breathing problems, alcohol poisoning and Poison Control.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    slug: "atx-304",
    sourceNote: "Evidence checked September 16, 2026. Emerging grade reflects preliminary human efficacy, a small conference report, and substantial reliance on developer disclosures for the current program. Sponsor material is identified as such; it is not independent confirmation. General education, not individualized medical advice. No sourcing, self-dosing, or stacking protocol is provided for this investigational compound.",
    title: "ATX-304 and metabolism: what the human trials measured",
    deck:
      "The small human study found little weight loss. Claims about preserving muscle come largely from animal research.",
    summary:
      "What the 8% and 33% figures in early ATX-304 research measure, who took part and what remains unknown about weight loss and safety.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-09-16",
    reviewed: "2026-09-16",
    updated: "2026-12-29",
  },
  {
    slug: "retatrutide",
    sourceNote: "US regulatory information reflects the FDA update of December 2, 2026. Emerging grade reflects strong but still-maturing Phase 3 efficacy, an unfinished cardiovascular-outcomes picture, and an investigational legal status that can change. Trial figures are rounded and attributed; company material is identified as such and is not independent confirmation. General education, not individualized medical advice. No sourcing, dosing, or self-treatment protocol is provided for this investigational compound.",
    title: "Retatrutide: what the TRIUMPH-1 trial found",
    deck:
      "The 80-week trial and the longer extension tell different stories. Neither shows that retatrutide treats ED.",
    summary:
      "What the TRIUMPH-1 retatrutide trial measured at 80 and 104 weeks, why estimates differ and what the FDA says about compounding.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-11-10",
    reviewed: "2026-11-10",
    updated: "2026-12-29",
  },
  {
    slug: "erectile-function-signal",
    sourceNote: "If you have new or worsening erectile difficulty, see a clinician. It’s worth a real workup.",
    featured: true,
    title: "Erectile function is a signal",
    deck:
      "If erections keep changing, ask your clinician to check blood pressure, blood sugar and other risk factors.",
    summary:
      "Changes in erections can be a reason to check blood pressure, blood sugar and heart health. Here’s what to bring up at a visit.",
    grade: "established",
    section: "Why it matters",
    published: "2026-07-20",
    reviewed: "2026-09-01",
    updated: "2026-12-29",
  },
  {
    slug: "training-for-erections",
    sourceNote: "Because erectile dysfunction can signal heart disease, clear a higher-intensity program with a licensed clinician first, especially if you have cardiovascular risk factors.",
    title: "Erections are trainable",
    deck:
      "Aerobic exercise can improve erections. The best intensity for that benefit is still uncertain.",
    summary:
      "What studies of aerobic exercise tell us about erection quality, how researchers measured change and when to ask about an evaluation.",
    grade: "emerging",
    section: "Foundations",
    published: "2026-08-04",
    reviewed: "2026-09-16",
    updated: "2026-12-29",
  },
  {
    slug: "how-an-erection-works",
    sourceNote: "If your own sequence is failing somewhere, the workup is how a clinician finds the step, and if something feels acutely wrong, get support now.",
    title: "How an erection actually works",
    deck:
      "Nerves start the process. Blood enters the penis, and pressure slows its exit long enough to maintain firmness.",
    summary:
      "How nerves, blood flow and pressure work together to start and maintain an erection, and where common ED treatments act.",
    grade: "established",
    section: "Foundations",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    updated: "2026-12-29",
  },
  {
    slug: "morning-erections",
    sourceNote: "A single observation is not a diagnosis; a consistent change over weeks is worth raising with a clinician who can examine you and knows your history.",
    title: "Morning erections: the signal you wake up with",
    deck:
      "Missing a morning erection once tells you little. A lasting change is worth mentioning alongside changes in sleep.",
    summary:
      "Morning erections vary with sleep. Learn which changes are worth tracking and what a pattern can tell your clinician.",
    grade: "established",
    section: "Foundations",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    updated: "2026-12-29",
  },
  {
    slug: "pelvic-floor-and-erections",
    sourceNote: "Whether exercises fit your situation, and how to do them safely, belong to a clinician and ideally a pelvic-floor physical therapist who can assess you.",
    title: "The pelvic floor and erections",
    deck:
      "Pelvic floor exercises helped some men in a trial with biofeedback. Pain or tightness calls for an assessment first.",
    summary:
      "How pelvic floor muscles help maintain an erection and why pain or tightness warrants an assessment before trying strengthening exercises.",
    grade: "emerging",
    section: "Foundations",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    updated: "2026-12-29",
  },
  {
    slug: "sleep-and-erections",
    sourceNote: "Whether sleep apnea or short sleep is driving your situation, and what to do about it, belong to a clinician who can evaluate you.",
    title: "Sleep and erections: the overnight connection",
    deck:
      "Sleep apnea and ED often occur together. Treating apnea may help, but the effect on erections varies.",
    summary:
      "How disrupted sleep and sleep apnea can affect erections, and which symptoms to mention alongside changes in sexual function.",
    grade: "established",
    section: "Foundations",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    updated: "2026-12-29",
  },
  {
    slug: "premature-ejaculation",
    sourceNote: "Which treatment fits, and at what dose if any, is a decision for a licensed clinician who knows your history.",
    title: "Premature ejaculation: what helps",
    deck:
      "When it started, how much control you feel and how much it bothers you matter alongside timing.",
    summary:
      "How clinicians assess early ejaculation, why timing alone tells only part of the story and which treatments you can discuss.",
    grade: "established",
    section: "Conditions",
    published: "2026-08-04",
    reviewed: "2026-08-30",
    updated: "2026-12-29",
  },
  {
    slug: "psychogenic-ed",
    sourceNote: "Whether a treatment fits, and at what dose if any, is a decision for a licensed clinician who knows your history.",
    title: "Performance anxiety and psychogenic ED",
    deck:
      "Anxiety can affect erections even when physical factors are involved. One good night cannot rule those factors out.",
    summary:
      "Why erections may change with a partner or under pressure, and how a clinician can assess both physical and psychological factors.",
    grade: "established",
    section: "Conditions",
    published: "2026-08-23",
    reviewed: "2026-08-23",
    updated: "2026-12-29",
  },
  {
    slug: "peyronies-disease",
    sourceNote: "Diagnosis, staging, and treatment belong to a licensed clinician who can examine you and knows your history.",
    title: "Peyronie’s disease: when it curves",
    deck:
      "A new curve deserves an exam. Sudden pain and swelling after an injury need emergency care now.",
    summary:
      "What to record about a new curve, pain or a change in length, and how the course of Peyronie’s disease shapes treatment choices.",
    grade: "established",
    section: "Conditions",
    published: "2026-08-04",
    reviewed: "2026-08-04",
    updated: "2026-12-29",
  },
  {
    slug: "venous-leak",
    sourceNote: "Whether a venous leak is your problem, which tests you need, and what to do about it belong to a licensed clinician who can examine you and knows your history. Go to the ER now for an erection lasting four hours or longer or severe pain sooner.",
    title: "Venous leak: when the problem is holding, not getting",
    deck:
      "Losing firmness quickly can have several causes. The timing alone cannot diagnose a venous leak.",
    summary:
      "Why losing an erection can have several causes, when a Doppler scan helps and what to ask before considering a vein procedure.",
    grade: "established",
    section: "Conditions",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    updated: "2026-12-29",
  },
  {
    slug: "low-desire-vs-ed",
    sourceNote: "Which problem you have, which tests you need, and whether treatment (including testosterone) is right for you belong to a licensed clinician who can examine you and knows your history.",
    title: "Low desire vs. ED: wanting to, and being able to",
    deck:
      "Has your interest in sex changed, or is it harder to get an erection when you want one? Tell your clinician which changed first.",
    summary:
      "Has your interest in sex changed, or is it harder to get an erection when you want one? The difference can guide your workup.",
    grade: "established",
    section: "Conditions",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    updated: "2026-12-29",
  },
  {
    slug: "delayed-ejaculation",
    sourceNote: "What’s causing it, whether a medication is involved, and what to try belong to a licensed clinician who can examine you and knows your history, and no antidepressant should be changed without your prescriber.",
    title: "Delayed ejaculation: when the finish line keeps moving",
    deck:
      "If orgasm takes longer than it used to, note when it happens and ask about medication effects before changing a prescription.",
    summary:
      "How to describe delayed ejaculation at a visit, including when it started, which situations differ and what medicines you take.",
    grade: "emerging",
    section: "Conditions",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    updated: "2026-12-29",
  },
  {
    slug: "hard-flaccid",
    sourceNote: "Hard flaccid syndrome is poorly understood; whether it’s what you have, and what to do about it, require a licensed clinician and ideally a pelvic-floor physical therapist who can examine you.",
    title: "Hard flaccid syndrome: what’s known, what isn’t",
    deck:
      "People report pain, altered sensation and firmness at rest. Evidence about the cause and treatment is limited.",
    summary:
      "What people mean by hard flaccid, where the evidence is limited and how to describe persistent changes in sensation, pain or firmness.",
    grade: "emerging",
    section: "Conditions",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    updated: "2026-12-29",
  },
  {
    slug: "ed-workup",
    sourceNote: "Diagnosis and any testing or treatment belong to a licensed clinician who can examine you and knows your history.",
    featured: true,
    title: "The ED workup, start to finish",
    deck:
      "Most evaluations start with your history, an exam and selected blood tests. Specialized scans come later if needed.",
    summary:
      "What to expect at an erectile dysfunction evaluation, from questions about symptoms and medications to blood tests and specialist referrals.",
    grade: "established",
    section: "The workup",
    published: "2026-08-04",
    reviewed: "2026-09-01",
    updated: "2026-12-29",
  },
  {
    slug: "nocturnal-tumescence-testing",
    sourceNote: "Whether this test is warranted, and what its findings mean for you, belong to a licensed clinician who can examine you and knows your history.",
    title: "Overnight erection testing (NPT), explained",
    deck:
      "Nighttime erections give clues about function during sleep. A single test cannot separate all physical and psychological causes.",
    summary:
      "What an overnight erection test records, how sleep can affect the results and when the findings might change your care.",
    grade: "established",
    section: "The workup",
    published: "2026-08-22",
    reviewed: "2026-08-22",
    updated: "2026-12-29",
  },
  {
    slug: "penile-doppler-ultrasound",
    sourceNote: "Which test you need, how it’s dosed, and what your numbers mean belong to a licensed clinician who can examine you and knows your history.",
    title: "The penile Doppler ultrasound, explained",
    deck:
      "This ultrasound measures blood flow. Anxiety and the response to the injection can change the result.",
    summary:
      "What happens during a penile Doppler ultrasound, how clinicians interpret blood flow and why a single scan can be misleading.",
    grade: "established",
    section: "The workup",
    published: "2026-08-22",
    reviewed: "2026-09-01",
    updated: "2026-12-29",
  },
  {
    slug: "cavernosography",
    sourceNote: "Whether this test is warranted, and what its findings mean for you, belong to a licensed clinician who can examine you and knows your history.",
    title: "Cavernosography: mapping a venous leak",
    deck:
      "Contrast imaging can show where blood drains. It rarely belongs in a first visit and cannot predict success after surgery.",
    summary:
      "What cavernosography can show about blood leaving the penis and what to ask before agreeing to an invasive test for venous leak.",
    grade: "established",
    section: "The workup",
    published: "2026-08-22",
    reviewed: "2026-09-01",
    updated: "2026-12-29",
  },
  {
    slug: "read-your-labs",
    sourceNote: "Interpret your results with a licensed clinician who knows your history.",
    featured: true,
    title: "Read your labs",
    deck:
      "Check the units, collection time and reference range first. Then ask which results could change your care.",
    summary:
      "How to read total testosterone, free testosterone and SHBG on a lab report, with questions about timing, units and repeat testing.",
    grade: "established",
    section: "The workup",
    published: "2026-07-20",
    reviewed: "2026-09-05",
    updated: "2026-12-29",
  },
  {
    slug: "testosterone-therapy",
    sourceNote: "Diagnosis, prescribing, monitoring, and any insurance claim must go through a licensed clinician and honest documentation.",
    title: "Testosterone therapy, done right",
    deck:
      "Symptoms and consistently low morning testosterone matter together. Discuss fertility and monitoring before treatment.",
    summary:
      "How clinicians assess low testosterone, what treatment might improve and why fertility plans and follow-up blood tests matter.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-07-20",
    reviewed: "2026-09-05",
    updated: "2026-12-29",
  },
  {
    slug: "pde5-long-term",
    sourceNote: "Every drug and combination here is prescription-only and must be chosen, dosed, and monitored by a licensed clinician who knows your full history. Do not start, stop, or combine any of these on your own.",
    title: "PDE5 inhibitors, long term",
    deck:
      "If pills work less reliably, review meals, timing, other medicines and health changes with your prescriber.",
    summary:
      "What longer-term studies of ED pills show about effectiveness and safety, and what to review if your usual prescription stops helping.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-07-20",
    reviewed: "2026-08-04",
    updated: "2026-12-29",
  },
  {
    slug: "pde5-lineup",
    sourceNote: "Which agent fits, and at what dose if any, is a decision for a licensed prescriber who knows your heart history and medications.",
    featured: true,
    title: "The PDE5 line-up: sildenafil, tadalafil, and the rest",
    deck:
      "Sildenafil and tadalafil differ in timing and duration. Neither is safe to combine with nitrates.",
    summary:
      "Compare sildenafil, tadalafil and other ED pills by timing, duration, side effects and interactions to discuss with your prescriber.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-08-04",
    reviewed: "2026-09-01",
    updated: "2026-12-29",
  },
  {
    slug: "trt-fertility",
    sourceNote: "Correction · Our earlier wording overstated how reliably sperm production recovers or can be preserved.",
    title: "TRT and fertility: what to discuss before starting",
    deck:
      "Planning to conceive soon? Speak with a specialist before starting testosterone. Sperm production can fall to zero.",
    summary:
      "How testosterone therapy can reduce sperm production and what to ask about fertility testing and family planning before starting TRT.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-08-04",
    reviewed: "2026-08-04",
    updated: "2026-12-29",
  },
  {
    slug: "shockwave-therapy",
    sourceNote: "Whether shockwave is appropriate for you, and with which device and protocol, is a decision for a urologist or sexual-medicine physician after a proper evaluation of the cause of your erectile dysfunction. Costs quoted are typical US cash prices and vary by market.",
    title: "Shockwave therapy: the regenerative promise, graded",
    deck:
      "Some trials report better erections in selected patients. The type of device and whether men also used ED pills matter.",
    summary:
      "What trials of low-intensity shockwave therapy for ED measured, why devices differ and what to ask before paying for sessions.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-09-25",
    reviewed: "2026-09-25",
    updated: "2026-12-29",
  },
  {
    slug: "post-prostatectomy-rehabilitation",
    sourceNote: "Rehabilitation protocols, drug choices, and timing are set by your surgical and sexual-medicine team, who know your cancer, your nerve-sparing status, and your history. Pelvic floor technique is best learned from a physiotherapist who treats men; the description here is to help you recognize good instruction, not replace it.",
    title: "After prostatectomy: erectile recovery and treatment options",
    deck:
      "Erections with medication and recovery without it are different outcomes. Ask your surgeon what to expect for each.",
    summary:
      "How erections can change after prostate surgery and what to ask about recovery, treatment goals and penile rehabilitation.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-09-24",
    reviewed: "2026-09-24",
    updated: "2026-12-29",
  },
  {
    slug: "xiaflex-collagenase",
    sourceNote: "Trial figures are averages from the populations studied; your result, candidacy, protocol, and risk profile are for a certified urologist who has examined you. Xiaflex is administered only in a clinical setting.",
    title: "Xiaflex: the enzyme that eats the plaque",
    deck:
      "Trials found an average reduction in curvature. Ask about the likely change for you and the risk of a serious tear.",
    summary:
      "Who may qualify for Xiaflex for Peyronie’s disease, how much curvature changed in trials and which risks to discuss with a urologist.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-09-24",
    reviewed: "2026-09-24",
    updated: "2026-12-29",
  },
  {
    slug: "penile-injections",
    sourceNote: "Your prescriber sets and adjusts your dose. Ask for instructions specific to your prescription.",
    title: "Penile injections, when pills aren't enough",
    deck:
      "Your prescriber should supervise the first dose and give you a written plan for an erection that lasts too long.",
    summary:
      "Go to the emergency department now for an erection lasting 4 hours or longer or severe pain sooner. Learn how clinicians monitor ED injections.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-08-04",
    reviewed: "2026-09-01",
    updated: "2026-12-29",
    changes: [{ date: "2026-12-15", kind: "correction", note: "We removed example dose steps that could be mistaken for instructions for a different prescription." }],
  },
  {
    slug: "apomorphine-troches",
    sourceNote: "Every drug named here is prescription-only where lawfully available at all; mesterolone and other DHT derivatives are not FDA-approved and are controlled substances in the US. Treatment decisions, combinations, and monitoring belong with a licensed clinician who knows your history.",
    title: "Apomorphine’s second act",
    deck:
      "Older studies of apomorphine alone cannot tell you how well a compounded combination lozenge works.",
    summary:
      "What studies of apomorphine for ED can tell you about benefits and side effects, and where evidence for compounded troches is limited.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-08-26",
    reviewed: "2026-08-26",
    updated: "2026-12-29",
  },
  {
    slug: "bremelanotide-pde5",
    sourceNote: "Bremelanotide is off-label in men and its use with a PDE5 inhibitor is not an approved regimen; both are prescription drugs that must be chosen, dosed, and monitored by a licensed clinician who knows your cardiovascular history. Do not combine them on your own.",
    title: "Bremelanotide + PDE5: two different levers",
    deck:
      "A small trial used a nasal spray. Its results cannot establish the safety of combining an injection with an ED pill.",
    summary:
      "What researchers have studied about bremelanotide with ED pills, who the FDA approval covers and which risks to discuss.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-07-20",
    reviewed: "2026-08-04",
    updated: "2026-12-29",
  },
  {
    slug: "urologist-visit",
    sourceNote: "What you disclose belongs in your clinician’s hands; what they prescribe, and at what dose, belongs in theirs. Cost figures are typical ranges reported by patients and vary by market and facility.",
    title: "The urologist visit, on your terms",
    deck:
      "Bring a medication list and a short timeline. Start with the change that matters most to you.",
    summary:
      "What to bring to a urology appointment for ED, how to describe the change and what to ask before leaving the office.",
    grade: "established",
    section: "Choosing care",
    published: "2026-08-27",
    reviewed: "2026-08-30",
    updated: "2026-12-29",
  },
  {
    slug: "telemedicine-visit",
    sourceNote: "Telemedicine regulations and what a clinician can prescribe vary by state and country. Verify licensure where you live.",
    title: "What a good telemedicine visit looks like",
    deck:
      "Before paying, check who reviews your history, how to reach them and what follow-up costs.",
    summary:
      "What an online ED visit should cover, how to check the prescriber and pharmacy and when an in-person exam may help.",
    grade: "established",
    section: "Choosing care",
    published: "2026-07-20",
    reviewed: "2026-08-04",
    updated: "2026-12-29",
  },
  {
    slug: "testosterone-test-cost",
    sourceNote: "Prices vary by state and can change without notice.",
    title: "What a testosterone blood test costs without insurance",
    deck:
      "Ask what the quote includes and what a repeat morning draw would cost if the first result is low.",
    summary:
      "How to compare testosterone test quotes, including collection fees, the markers included and the cost of a repeat blood draw.",
    grade: "established",
    section: "Money & value",
    published: "2026-11-15",
    reviewed: "2026-11-15",
    updated: "2026-12-29",
  },
  {
    slug: "what-it-costs",
    sourceNote: "This is general education, not medical, legal, or financial advice. Prices and laws change and vary by provider and jurisdiction. Get current quotes and confirm what’s legal where you live with the appropriate professional.",
    title: "What ED and testosterone treatment cost, from tests to refills",
    deck:
      "Compare a full year of visits, tests, refills and fees. A low first-month price can hide recurring charges.",
    summary:
      "Compare the full cost of ED or testosterone treatment by adding up visits, testing, medication, supplies and recurring fees.",
    grade: "established",
    section: "Money & value",
    published: "2026-07-20",
    reviewed: "2026-08-04",
    updated: "2026-12-29",
  },
  {
    slug: "generic-pde5-value",
    sourceNote: "Prices vary and change; splitting and dosing decisions belong with your prescriber and pharmacist. We have no paid relationship with any pharmacy named here.",
    title: "Generic PDE5, filled for less",
    deck:
      "Ask for the same strength and tablet count, then include delivery and consultation fees.",
    summary:
      "Compare generic sildenafil and tadalafil quotes for the same prescription, including delivery fees, refill quantities and pharmacy advice on splitting.",
    grade: "established",
    section: "Money & value",
    published: "2026-07-20",
    reviewed: "2026-08-04",
    updated: "2026-12-29",
  },
  {
    slug: "enhancement",
    sourceNote: "Anything invasive belongs to a licensed clinician; anything sold outside that channel is a risk you carry alone.",
    title: "Enhancement: what works and what injures",
    deck:
      "A device studied for a specific condition may carry different risks when used for cosmetic changes.",
    summary:
      "How to weigh claims about sexual enhancement products, recognize safety concerns and check whether a study applies to the product for sale.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-08-04",
    reviewed: "2026-09-01",
    updated: "2026-12-29",
  },
  {
    slug: "product-forms",
    sourceNote: "Product availability and approval status change over time. Verify current status, and make decisions with a licensed clinician.",
    title: "What you’re actually buying",
    deck:
      "A pharmacy license and FDA approval of a particular drug are separate checks. Ask exactly which formulation you’ll receive.",
    summary:
      "Why a tablet, troche or vial can carry different risks and how to check the label and source of a medicine before a visit.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-07-20",
    reviewed: "2026-08-30",
    updated: "2026-12-29",
  },
  {
    slug: "priapism-clock",
    sourceNote: "Seek emergency care even if you are unsure when the erection began and it may already have lasted four hours.",
    title: "The priapism clock: when to go to the ER",
    deck:
      "Blood flow can be impaired before four hours. Even if you feel little pain, a prolonged erection can need urgent treatment.",
    summary:
      "Go to the emergency department now for an erection lasting 4 hours or longer or severe pain sooner. Here’s what the team will ask.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-08-30",
    reviewed: "2026-09-01",
    updated: "2026-12-29",
    changes: [{ date: "2026-12-15", kind: "correction", note: "The earlier timeline implied that loss of blood flow began at four hours. It can begin sooner. We removed the fixed timetable for injury." }],
  },
  {
    slug: "cialis-pre-workout",
    sourceNote: "General education on a harm-reduction footing, and not a green light: off-label use of a prescription vasodilator for a cosmetic pump is what this page documents, not recommends. Nothing here replaces a prescriber who knows your history and your stack.",
    title: "Why bodybuilders take Cialis as a pre-workout",
    deck:
      "A change in blood flow during a workout tells you little about muscle growth. Tadalafil also interacts with nitrates.",
    summary:
      "Does a stronger pump mean a better workout? What exercise studies measured and why tadalafil can cause problems with other drugs.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-08-30",
    reviewed: "2026-08-30",
    updated: "2026-12-29",
  },
  {
    slug: "death-grip",
    sourceNote: "General education, graded Emerging on purpose: the mechanism is clinically accepted and the behavioral fixes are standard practice, but the trial base is thin and “death grip syndrome” is slang, not a diagnosis. If you can’t climax solo at all, or the problem arrived with a medication, see a clinician before assuming the habit version.",
    title: "Death grip and delayed orgasm: what the evidence says",
    deck:
      "If climax is easier alone, describe the difference to your clinician. The slang term doesn’t identify the cause.",
    summary:
      "What people mean by death grip, how to describe changes in sensation or orgasm and when to ask about other causes.",
    grade: "emerging",
    section: "Conditions",
    published: "2026-08-30",
    reviewed: "2026-08-30",
    updated: "2026-12-29",
  },
  {
    slug: "stuck-cock-ring",
    sourceNote: "Reports of individual injuries cannot establish a safe waiting period. A stuck ring alone warrants emergency care.",
    title: "Stuck cock ring? Go to the ER now",
    deck:
      "A trapped ring can cut off blood flow. You don’t need to see a color change or feel pain to seek emergency care.",
    summary:
      "If a ring is stuck on your penis, go to the emergency department now, even if it doesn’t hurt. Here’s what to say at triage.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-08-30",
    reviewed: "2026-08-30",
    updated: "2026-12-29",
    changes: [
      { date: "2026-12-15", kind: "correction", note: "We removed the comparison with the four-hour threshold for priapism. A trapped ring needs immediate care." },
      { date: "2026-12-20", kind: "grade", from: "established", to: "high-risk", reason: "The main finding is potential harm: a trapped ring needs immediate care." },
    ],
  },
  {
    slug: "semen-retention",
    sourceNote: "General education, graded Emerging on purpose: the direct hormone-abstinence literature is thin and the retraction is the centerpiece of that thinness, while the prostate-cancer association is observational. The movement’s specific hormonal claims are unsupported. That does not make the discipline framework worthless. Neither conclusion is a prescription.",
    title: "Semen retention: where the 7-day testosterone claim came from",
    deck:
      "The paper behind the day-seven testosterone claim was retracted. It cannot support a schedule for ejaculation.",
    summary:
      "What studies of abstinence actually measured and why a short-term hormone change can’t establish a lasting benefit from semen retention.",
    grade: "emerging",
    section: "Foundations",
    published: "2026-08-30",
    reviewed: "2026-08-30",
    updated: "2026-12-29",
  },
  {
    slug: "honey-packets",
    sourceNote: "General education on a harm-reduction footing. The FDA findings are laboratory-confirmed and named; the injury literature is case-level and still accumulating, which is how these stories always start. If you took a packet and have chest pain, faintness, or an erection that has outstayed its welcome, that is emergency care, and the packet goes in the story you tell the medics.",
    title: "That $5 ‘horny honey’ packet is unregulated Viagra",
    deck:
      "FDA tests found hidden ED drugs in specific products. The label alone cannot tell you what’s inside a packet.",
    summary:
      "Why sexual enhancement honey packets may contain hidden ED drugs, what makes nitrates dangerous and when to seek emergency help.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-08-30",
    reviewed: "2026-08-30",
    updated: "2026-12-29",
    changes: [{ date: "2026-12-20", kind: "grade", from: "established", to: "high-risk", reason: "The main finding is potential harm: packets sold as food have contained undeclared prescription drugs." }],
  },
  {
    slug: "trt-high-hematocrit",
    sourceNote: "Correction · Our earlier discussion overstated the reliability of repeated donation and understated the role of dose review. The donor study cannot establish a personal treatment plan.",
    title:
      "High hematocrit on TRT: what to ask your prescriber",
    deck:
      "At 54% or higher, contact your prescriber promptly. A donation schedule cannot replace a review of your treatment.",
    summary:
      "Why hematocrit can rise during testosterone therapy and what to ask your prescriber about repeat testing and other possible causes.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-09-05",
    reviewed: "2026-09-05",
    updated: "2026-12-29",
  },
  {
    slug: "lying-to-your-urologist",
    sourceNote: "Nothing here is a protocol for using, combining, or stopping any drug, prescribed or otherwise. If you use nitrates or poppers, tell the prescriber before any PDE5 inhibitor is started. Decisions about testing, testosterone, and recovery from androgen use belong with a licensed clinician who has your full history, which is the whole argument of this page.",
    title: "A brief history of men lying to their urologist",
    deck:
      "Tell your urologist about medicines, supplements and products you tried. Those details can change what’s safe to prescribe.",
    summary:
      "How to tell your urologist about supplements, injections and other drugs you’ve used, even if you feel uncomfortable bringing them up.",
    grade: "established",
    section: "Choosing care",
    published: "2026-09-14",
    reviewed: "2026-09-14",
    updated: "2026-12-29",
  },
  {
    slug: "withdrawn-erection-drugs",
    sourceNote: "Nothing here is a recommendation to take, avoid, or source any product; treatment decisions belong with a licensed clinician and a licensed pharmacy. Rankings are editorial judgement against the printed rubric.",
    title: "What happened to these nine ED treatments and products?",
    deck:
      "Some products left the market, others never won approval, and some contained hidden drugs. The reasons matter.",
    summary:
      "What happened to ED products including Uprima, Vasomax and Vitaros, and how to check the evidence behind a treatment claim.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-09-14",
    reviewed: "2026-09-14",
    updated: "2026-12-29",
  },
  {
    slug: "proviron-underground",
    sourceNote: "Mesterolone is not FDA-approved and is a Schedule III controlled substance in the United States; this page describes a market and its evidence, and deliberately publishes no dose, cycle, or source. Androgen evaluation, treatment, and monitoring belong with a licensed clinician who knows your history and your labs.",
    title: "The Proviron underground",
    deck:
      "Mesterolone fertility studies cannot tell you whether it improves libido. Forum reports leave that question open.",
    summary:
      "What mesterolone was developed for, which claims about libido lack evidence and why an underground supply adds risk.",
    grade: "anecdote",
    section: "Treatment & pharmacology",
    published: "2026-09-14",
    reviewed: "2026-09-14",
    updated: "2026-12-29",
  },
  {
    slug: "wolverine-blend",
    sourceNote: "General education, graded Anecdote: extensive animal data, essentially no controlled human evidence, no established dose. Neither BPC-157 nor TB-500 is approved for human use anywhere, both are prohibited in sport, and products sold under these names are unregulated. This page contains no dosing or sourcing information on purpose. Injuries, new curvature, or a change in erectile function after an injury or injection are reasons to see a clinician promptly.",
    title: "The Wolverine Blend: how two peptides became a meme",
    deck:
      "BPC-157 and TB-500 are different compounds. Human evidence is too limited to establish that the blend safely heals injuries.",
    summary:
      "What human evidence exists for BPC-157 and TB-500, why animal studies have limits and what athletes should check before use.",
    grade: "anecdote",
    section: "Quality & safety",
    published: "2026-09-14",
    reviewed: "2026-09-14",
    updated: "2026-12-29",
  },
  {
    slug: "pegym-decade",
    sourceNote: "The forum history above is drawn from years inside those communities and their public archives; the clinical claims are cited to the literature. Manual enhancement methods carry documented injury risk and no trial evidence of benefit. Any device use, and any concern about size, curvature, pain, numbness, or erectile change, belongs with a licensed urologist who can examine you.",
    title: "Ten years of r/PEGym, so you don’t have to",
    deck:
      "Forum accounts can describe an experience. Studies of supervised devices cannot establish that home techniques are safe.",
    summary:
      "How selection bias shapes penis enlargement forums and why research on supervised traction can’t establish the safety of home techniques.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-09-14",
    reviewed: "2026-09-14",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "miami-after-hours",
    slug: "miami-vegas-after-dark",
    title: "A lifter’s guide to Miami and Vegas after dark",
    deck:
      "You can love a crowded dance floor and still want your Sunday. What to decide before the first round, which combinations can hurt you and when to call 911.",
    summary:
      "Sin Dept. on bodybuilding and nightlife, going out alcohol-free, GHB, poppers and ED pills, overdose signs and the risk of driving home tired.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-12-16",
    reviewed: "2026-12-16",
    updated: "2026-12-29",
  },
  {
    slug: "is-it-helping",
    sourceNote: "General education. A clinician can interpret your record in the context of your health history.",
    title: "How to tell whether something is actually helping",
    deck:
      "Record what changed, what else was different and any side effects. A single good week rarely explains why you improved.",
    summary:
      "How to track erection quality and side effects over time, distinguish weekly notes from SHIM scores and prepare for a follow-up visit.",
    grade: "established",
    section: "The workup",
    published: "2026-12-14",
    reviewed: "2026-12-14",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "chemsex",
    slug: "what-is-chemsex",
    title: "What does chemsex mean?",
    deck: "An invitation says “party and play.” What have you actually agreed to?",
    summary: "What chemsex means, how to check for consent when drugs are involved and when someone needs emergency medical help.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-12-17",
    reviewed: "2026-12-17",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "chemsex",
    slug: "after-chemsex",
    title: "After chemsex, what needs attention today?",
    deck: "You remember some of last night. You can still ask for care while you work out the rest.",
    summary: "When to ask about HIV post-exposure prophylaxis after chemsex, which STI tests to discuss and how to plan follow-up care.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-12-17",
    reviewed: "2026-12-17",
    updated: "2026-12-29",
  },
  {
    afterHours: true,
    afterHoursSeries: "chemsex",
    slug: "chemsex-and-your-clinician",
    title: "How to bring up chemsex at a visit",
    deck: "“I want to talk about the drugs. I also want to talk about what I miss about sex.”",
    summary: "How to start a conversation about chemsex, describe gaps in memory and ask a clinician for support that fits your goals.",
    grade: "established",
    section: "Choosing care",
    published: "2026-12-17",
    reviewed: "2026-12-17",
    updated: "2026-12-29",
  },
];

export const articleCount = articles.length;

/** Keep search, social cards and structured data in sync with the library. */
export function articleSummary(slug: string): string {
  const article = articles.find((item) => item.slug === slug);
  if (!article) throw new Error(`Unknown article: ${slug}`);
  return article.summary;
}
