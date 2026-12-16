import type { Grade } from "@/components/EvidenceBadge";

/**
 * A named clinician who has reviewed a piece for medical accuracy.
 * Left null until a real credentialed reviewer signs on. We never
 * fabricate a byline or a credential.
 */
export type Reviewer = {
  name: string;
  credentials: string; // e.g. "MD, Urology"
  url?: string;
};

export type Article = {
  slug: string;
  title: string;
  /** One-line plain-English promise under the H1: what the reader gets. */
  deck: string;
  summary: string;
  grade: Grade;
  section: string;
  /** Curated onto the homepage "Start here" set. */
  featured?: boolean;
  /** First published (ISO date). */
  published: string;
  /** Last reviewed against the editorial standard (ISO date). */
  reviewed: string;
  /** Named clinician reviewer, when one exists. null = editorial review only. */
  reviewer?: Reviewer | null;
};

/** Open Floor education library: single source for the /learn hub + sitemap. */
export const articles: Article[] = [
  {
    slug: "atx-304",
    title: "ATX-304: the exercise pill is real. The six-pack is still hypothetical.",
    deck:
      "The small human study found little weight loss. Claims about preserving muscle come largely from animal research.",
    summary:
      "The investigational AMPK and mitochondrial activator, formerly O304, has real early human data. The 2018 TELLUS study, the 23-person obesity trial, the 8% versus 'up to 33%' metabolism claims, minimal weight loss at the tested exposure, and why animal muscle-sparing results are not a human cutting protocol.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-09-16",
    reviewed: "2026-09-16",
    reviewer: null,
  },
  {
    slug: "retatrutide",
    title: "Retatrutide: what the TRIUMPH-1 trial found",
    deck:
      "The 80-week trial and the longer extension tell different stories. Neither shows that retatrutide treats ED.",
    summary:
      "What the TRIUMPH-1 obesity trial measured at 80 and 104 weeks, how the estimates differ and what the FDA says about compounding retatrutide.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-11-10",
    reviewed: "2026-11-10",
    reviewer: null,
  },
  {
    slug: "erectile-function-signal",
    featured: true,
    title: "Erectile function is a signal",
    deck:
      "If erections keep changing, ask your clinician to check blood pressure, blood sugar and other risk factors.",
    summary:
      "A persistent change in erections can prompt a check of blood pressure, blood sugar and other cardiovascular risks. Here’s what to discuss at a visit.",
    grade: "established",
    section: "Why it matters",
    published: "2026-07-20",
    reviewed: "2026-09-01",
  },
  {
    slug: "training-for-erections",
    title: "Erections are trainable",
    deck:
      "Aerobic exercise can improve erections. The best intensity for that benefit is still uncertain.",
    summary:
      "Aerobic exercise can improve erectile function. Researchers are still studying which intensity helps most. Learn when to discuss heart safety before training.",
    grade: "emerging",
    section: "Foundations",
    published: "2026-08-04",
    reviewed: "2026-09-16",
  },
  {
    slug: "how-an-erection-works",
    title: "How an erection actually works",
    deck:
      "Nerves start the process. Blood enters the penis, and pressure slows its exit long enough to maintain firmness.",
    summary:
      "The foundational primer the rest of the library builds on. The reflex from arousal to rigidity: the nerve signal, the nitric-oxide relaxation of smooth muscle, the arterial inflow, and the veno-occlusive trapping that holds it. Why it's a vascular event first, where testosterone and the brain fit, and how each step maps to where things go wrong.",
    grade: "established",
    section: "Foundations",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    reviewer: null,
  },
  {
    slug: "morning-erections",
    title: "Morning erections: the signal you wake up with",
    deck:
      "Missing a morning erection once tells you little. A lasting change is worth mentioning alongside changes in sleep.",
    summary:
      "Nocturnal and morning erections are a built-in, no-effort readout of the erectile machinery: REM-linked, largely independent of desire, and sensitive to blood flow, nerves, and testosterone. What they indicate, why losing them is worth noticing (and what it doesn't prove on its own), and how this everyday signal differs from the formal overnight test.",
    grade: "established",
    section: "Foundations",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    reviewer: null,
  },
  {
    slug: "pelvic-floor-and-erections",
    title: "The pelvic floor and erections",
    deck:
      "Pelvic floor exercises helped some men in a trial with biofeedback. Pain or tightness calls for an assessment first.",
    summary:
      "The pelvic-floor muscles help trap blood and support rigidity, and a randomized trial found pelvic-floor exercises improved erectile function in some men. The honest version: real but limited evidence, why it's a reasonable supervised first step, where it overlaps with ejaculation control, and why aggressive do-it-yourself routines can backfire.",
    grade: "emerging",
    section: "Foundations",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    reviewer: null,
  },
  {
    slug: "sleep-and-erections",
    title: "Sleep and erections: the overnight connection",
    deck:
      "Sleep apnea and ED often occur together. Treating apnea may help, but the effect on erections varies.",
    summary:
      "Sleep is where a lot of erectile machinery is maintained. Short sleep measurably lowers testosterone, and obstructive sleep apnea is strongly associated with erectile dysfunction through endothelial strain. What the evidence does and doesn't show about treating the sleep problem, and why a snoring, unrefreshing night is a medical lead, not a lifestyle footnote.",
    grade: "established",
    section: "Foundations",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    reviewer: null,
  },
  {
    slug: "premature-ejaculation",
    title: "Premature ejaculation, honestly",
    deck:
      "When it started, how much control you feel and how much it bothers you matter alongside timing.",
    summary:
      "The most common sexual concern men raise, and one of the most treatable. The difference between lifelong and acquired PE, why it so often travels with erectile trouble, and the behavioral and medical options that actually work.",
    grade: "established",
    section: "Conditions",
    published: "2026-08-04",
    reviewed: "2026-08-30",
  },
  {
    slug: "psychogenic-ed",
    title: "Performance anxiety and psychogenic ED",
    deck:
      "Anxiety can affect erections even when physical factors are involved. One good night cannot rule those factors out.",
    summary:
      "Sometimes the vasculature is intact and the erection still fails, because the nervous system overrides it. How the anxiety loop starts, why it feeds itself, how it blends with real blood-flow decline as you age, and what actually breaks it. Shaped with a contributor who lived it.",
    grade: "established",
    section: "Conditions",
    published: "2026-08-23",
    reviewed: "2026-08-23",
  },
  {
    slug: "peyronies-disease",
    title: "Peyronie's disease: when it curves",
    deck:
      "A new curve deserves an exam. Sudden pain and swelling after an injury need emergency care now.",
    summary:
      "Curvature from a fibrous plaque, more common than men think, and not cancer. The two phases, why treatment timing is everything, and the injection, traction, and surgical options once it stabilizes.",
    grade: "established",
    section: "Conditions",
    published: "2026-08-04",
    reviewed: "2026-08-04",
  },
  {
    slug: "venous-leak",
    title: "Venous leak: when the problem is holding, not getting",
    deck:
      "Losing firmness quickly can have several causes. The timing alone cannot diagnose a venous leak.",
    summary:
      "Corporal veno-occlusive dysfunction, the plumbing problem behind an erection that arrives and then drains: how the trapping mechanism is supposed to work, why it fails, why PDE5 pills underperform when it's the cause, and how a duplex Doppler and cavernosometry pin it down. The condition and its diagnosis are well established; the surgical and embolization fixes are not, and this says so plainly.",
    grade: "established",
    section: "Conditions",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    reviewer: null,
  },
  {
    slug: "low-desire-vs-ed",
    title: "Low desire vs. ED: wanting to, and being able to",
    deck:
      "Has your interest in sex changed, or is it harder to get an erection when you want one? Tell your clinician which changed first.",
    summary:
      "The most common confusion in the inbox: desire and mechanics are separate problems. How to tell low libido apart from erectile dysfunction, why that distinction changes the workup, what testosterone does and doesn't explain, and why guidelines say to screen for low testosterone but not to reach for it by reflex.",
    grade: "established",
    section: "Conditions",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    reviewer: null,
  },
  {
    slug: "delayed-ejaculation",
    title: "Delayed ejaculation: when the finish line keeps moving",
    deck:
      "If orgasm takes longer than it used to, note when it happens and ask about medication effects before changing a prescription.",
    summary:
      "Delayed ejaculation and anejaculation, the under-served mirror of premature ejaculation. The recognized definition, the most common causes (SSRIs lead the list, then neurologic, hormonal and psychogenic), what a workup looks for, and the honest state of treatment: recognized as a condition, but every drug option is off-label with limited evidence.",
    grade: "emerging",
    section: "Conditions",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    reviewer: null,
  },
  {
    slug: "hard-flaccid",
    title: "Hard flaccid syndrome: what's known, what isn't",
    deck:
      "People report pain, altered sensation and firmness at rest. Evidence about the cause and treatment is limited.",
    summary:
      "Hard flaccid syndrome is poorly defined and barely studied: the published evidence is a handful of small case series and case reports, so it carries the Emerging grade honestly. What men describe, the leading pelvic-floor and vascular theories, why it's worth a real evaluation, and why there is no validated protocol to self-apply. No DIY technique here, by design.",
    grade: "emerging",
    section: "Conditions",
    published: "2026-11-11",
    reviewed: "2026-11-11",
    reviewer: null,
  },
  {
    slug: "ed-workup",
    featured: true,
    title: "The ED workup, start to finish",
    deck:
      "Most evaluations start with your history, an exam and selected blood tests. Specialized scans come later if needed.",
    summary:
      "Erectile dysfunction is a symptom, not a diagnosis. The full evaluation, from history and exam to the labs that find the cause, walked start to finish, so you know the map before you go, and know why skipping it is the part that costs you.",
    grade: "established",
    section: "The workup",
    published: "2026-08-04",
    reviewed: "2026-09-01",
  },
  {
    slug: "nocturnal-tumescence-testing",
    title: "Overnight erection testing (NPT), explained",
    deck:
      "Nighttime erections give clues about function during sleep. A single test cannot separate all physical and psychological causes.",
    summary:
      "Overnight testing records erections during sleep. A result can inform an ED evaluation but cannot settle the cause on its own.",
    grade: "established",
    section: "The workup",
    published: "2026-08-22",
    reviewed: "2026-08-22",
  },
  {
    slug: "penile-doppler-ultrasound",
    title: "The penile Doppler ultrasound, explained",
    deck:
      "This ultrasound measures blood flow. Anxiety and the response to the injection can change the result.",
    summary:
      "The specialized test that measures your blood flow directly: what actually happens in the room, why the injection dose can make or break the result, when a contrast study (cavernosography) comes next, and the exact numbers (PSV, EDV, RI, both sides) to ask for so you can read the study instead of just hearing \"it's fine.\"",
    grade: "established",
    section: "The workup",
    published: "2026-08-22",
    reviewed: "2026-09-01",
  },
  {
    slug: "cavernosography",
    title: "Cavernosography: mapping a venous leak",
    deck:
      "Contrast imaging can show where blood drains. It rarely belongs in a first visit and cannot predict success after surgery.",
    summary:
      "When the Doppler suggests blood won't stay in but can't say exactly where it's escaping, this contrast study maps it. What dynamic infusion cavernosometry and cavernosography actually involve, why it's reserved for the few men considering surgery, and the honest limits of chasing a leak.",
    grade: "established",
    section: "The workup",
    published: "2026-08-22",
    reviewed: "2026-09-01",
  },
  {
    slug: "read-your-labs",
    featured: true,
    title: "Read your labs",
    deck:
      "Check the units, collection time and reference range first. Then ask which results could change your care.",
    summary:
      "You got the workup. Now decode it. What total and free testosterone, SHBG, LH/FSH, fasting insulin, HbA1c, and hs-CRP actually mean, enough to have a real conversation with your clinician instead of guessing.",
    grade: "established",
    section: "The workup",
    published: "2026-07-20",
    reviewed: "2026-09-05",
  },
  {
    slug: "testosterone-therapy",
    title: "Testosterone therapy, done right",
    deck:
      "Symptoms and consistently low morning testosterone matter together. Discuss fertility and monitoring before treatment.",
    summary:
      "Most of the difference between safe TRT and the gray zone is a real diagnosis and real monitoring. What it is and isn't, the labs that keep it safe, how to make it affordable through legitimate coverage and cash levers, and the hard line between replacement and anabolic enhancement.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-07-20",
    reviewed: "2026-09-05",
  },
  {
    slug: "pde5-long-term",
    title: "PDE5 inhibitors, long term",
    deck:
      "If pills work less reliably, review meals, timing, other medicines and health changes with your prescriber.",
    summary:
      "A weaker response to an ED pill can have several causes. Review timing, other medicines and health changes with your prescriber before changing the dose.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-07-20",
    reviewed: "2026-08-04",
  },
  {
    slug: "pde5-lineup",
    featured: true,
    title: "The PDE5 line-up: sildenafil, tadalafil, and the rest",
    deck:
      "Sildenafil and tadalafil differ in timing and duration. Neither is safe to combine with nitrates.",
    summary:
      "Viagra vs Cialis vs the rest, answered. How the four PDE5 inhibitors compare on speed, duration, food, and on-demand vs daily, plus the one hard safety rule they all share, and why they're more alike than different.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-08-04",
    reviewed: "2026-09-01",
  },
  {
    slug: "trt-fertility",
    title: "TRT and fertility: what to discuss before starting",
    deck:
      "Planning to conceive soon? Speak with a specialist before starting testosterone. Sperm production can fall to zero.",
    summary:
      "Testosterone therapy can suppress sperm production. If you want to conceive soon, talk with a fertility specialist before starting. Recovery varies.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-08-04",
    reviewed: "2026-08-04",
  },
  {
    slug: "shockwave-therapy",
    title: "Shockwave therapy: the regenerative promise, graded",
    deck:
      "Some trials report better erections in selected patients. The type of device and whether men also used ED pills matter.",
    summary:
      "The first ED treatment that claims to repair rather than assist. The Israeli trials that started it, the meta-analyses (a few IIEF points, mostly in mild vascular ED), how long it lasts, why guidelines still call it investigational, the focused-versus-radial device problem behind most clinic offerings, and the honest case for who should consider it.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-09-25",
    reviewed: "2026-09-25",
    reviewer: null,
  },
  {
    slug: "post-prostatectomy-rehabilitation",
    title: "After prostatectomy: erectile recovery and treatment options",
    deck:
      "Erections with medication and recovery without it are different outcomes. Ask your surgeon what to expect for each.",
    summary:
      "Nerve-sparing surgery stuns the erection nerves for a year or more, and tissue that never fills starts to scar. What the rehabilitation trials really showed about daily tadalafil, vacuum devices, and injections; a deep dive into pelvic floor muscle training, the one intervention that helps continence, climacturia, and erections at once; and the emerging frontier from NeuroSAFE to stem cells.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-09-24",
    reviewed: "2026-09-24",
    reviewer: null,
  },
  {
    slug: "xiaflex-collagenase",
    title: "Xiaflex: the enzyme that eats the plaque",
    deck:
      "Trials found an average reduction in curvature. Ask about the likely change for you and the risk of a serious tear.",
    summary:
      "The only FDA-approved drug for Peyronie's disease is a bacterial enzyme injected straight into the scar. What the IMPRESS trials measured (about 17 degrees, not a straight line), the eight-injection course and the modeling that goes with it, the 30 to 90 degree window, the corporal-rupture risk, the sex-embargo weeks, and why the same vial treats a bent finger.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-09-24",
    reviewed: "2026-09-24",
    reviewer: null,
  },
  {
    slug: "penile-injections",
    title: "Penile injections, when pills aren't enough",
    deck:
      "Your prescriber should supervise the first dose and give you a written plan for an erection that lasts too long.",
    summary:
      "How prescribers choose and monitor penile injections for ED. Go to the emergency department now for an erection lasting 4 hours or longer or severe pain sooner.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-08-04",
    reviewed: "2026-09-01",
  },
  {
    slug: "apomorphine-troches",
    title: "Apomorphine's second act",
    deck:
      "Older studies of apomorphine alone cannot tell you how well a compounded combination lozenge works.",
    summary:
      "A molecule that failed the ED market on its own evidence in 2001 is back inside \"3-in-1\" sublingual troches from compounding pharmacies and telehealth brands. What apomorphine actually does, why Uprima died, which ingredient in the troche is doing the work, and why the locker-room conversation quietly moved to androgens instead.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-08-26",
    reviewed: "2026-08-26",
  },
  {
    slug: "bremelanotide-pde5",
    title: "Bremelanotide + PDE5: two different levers",
    deck:
      "A small trial used a nasal spray. Its results cannot establish the safety of combining an injection with an ED pill.",
    summary:
      "One works on desire in the brain, the other on the erection itself, so combining them has real pharmacological logic, and early trials helped PDE5 non-responders. But bremelanotide raises blood pressure, it's off-label in men, and most of what's sold isn't the approved drug. The honest picture.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-07-20",
    reviewed: "2026-08-04",
  },
  {
    slug: "urologist-visit",
    title: "The urologist visit, on your terms",
    deck:
      "Bring a medication list and a short timeline. Start with the change that matters most to you.",
    summary:
      "The specialist visit is where the workup gets real, and where too many men go passive. How to prepare for the appointment, and for the Doppler if one's coming, why precision about what you already take protects your diagnosis, the data to leave with, and how to push back when the visit turns into a conveyor belt. Shaped with a contributor who learned it the expensive way.",
    grade: "established",
    section: "Choosing care",
    published: "2026-08-27",
    reviewed: "2026-08-30",
  },
  {
    slug: "telemedicine-visit",
    title: "What a good telemedicine visit looks like",
    deck:
      "Before paying, check who reviews your history, how to reach them and what follow-up costs.",
    summary:
      "Telemedicine can deliver real men's-health care, or a checkout form with a doctor's signature stapled on. The difference is whether anyone actually evaluated you. The green flags, the pill-mill red flags, and the questions to ask.",
    grade: "established",
    section: "Choosing care",
    published: "2026-07-20",
    reviewed: "2026-08-04",
  },
  {
    slug: "testosterone-test-cost",
    title: "What a testosterone blood test costs without insurance",
    deck:
      "Ask what the quote includes and what a repeat morning draw would cost if the first result is low.",
    summary:
      "Why a diagnosis takes two morning draws, when SHBG is worth adding, and what moves the price.",
    grade: "established",
    section: "Money & value",
    published: "2026-11-15",
    reviewed: "2026-11-15",
    reviewer: null,
  },
  {
    slug: "what-it-costs",
    title: "What ED and testosterone treatment cost, from tests to refills",
    deck:
      "Compare a full year of visits, tests, refills and fees. A low first-month price can hide recurring charges.",
    summary:
      "The price is a stack: labs, a consult, the product, and the markup on top. Follow the journey layer by layer, see where the prescriber's cut hides, and learn how to get the most value inside the legal channel in your jurisdiction.",
    grade: "established",
    section: "Money & value",
    published: "2026-07-20",
    reviewed: "2026-08-04",
  },
  {
    slug: "generic-pde5-value",
    title: "Generic PDE5, filled for less",
    deck:
      "Ask for the same strength and tablet count, then include delivery and consultation fees.",
    summary:
      "Compare generic sildenafil or tadalafil prices for the same strength and quantity, including shipping, visits and recurring fees.",
    grade: "established",
    section: "Money & value",
    published: "2026-07-20",
    reviewed: "2026-08-04",
  },
  {
    slug: "enhancement",
    title: "Enhancement, honestly",
    deck:
      "A device studied for a specific condition may carry different risks when used for cosmetic changes.",
    summary:
      "Pumps, fillers, traction, surgery, jelqing, peptide healing stacks, growth hormone, and the gray-market injections that maim: the enhancement landscape mapped and graded, method by method. What legitimately helps, what's only temporary, and what to never let near you.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-08-04",
    reviewed: "2026-09-01",
  },
  {
    slug: "product-forms",
    title: "What you're actually buying",
    deck:
      "A pharmacy license and FDA approval of a particular drug are separate checks. Ask exactly which formulation you’ll receive.",
    summary:
      "How to check a pharmacy license, read an injectable medication label and recognize warning signs before using a vial.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-07-20",
    reviewed: "2026-08-30",
  },
  {
    slug: "priapism-clock",
    title: "The priapism clock: when to go to the ER",
    deck:
      "Blood flow can be impaired before four hours. Even if you feel little pain, a prolonged erection can need urgent treatment.",
    summary:
      "Go to the emergency department now for an erection lasting 4 hours or longer or severe pain sooner. Learn why blood flow matters and what the ER team checks.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-08-30",
    reviewed: "2026-09-01",
  },
  {
    slug: "cialis-pre-workout",
    title: "Why bodybuilders take Cialis as a pre-workout",
    deck:
      "A change in blood flow during a workout tells you little about muscle growth. Tadalafil also interacts with nitrates.",
    summary:
      "Tadalafil for the gym pump is a real trend with real pharmacology behind it: PDE5 lives in your muscles' blood vessels too. But the performance trials mostly say it does nothing, one shows raised muscle-damage markers, and the blood-pressure math with pre-workout stacks is worse than the pump is worth.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-08-30",
    reviewed: "2026-08-30",
  },
  {
    slug: "death-grip",
    title: "Death grip and delayed orgasm: what the evidence says",
    deck:
      "If climax is easier alone, describe the difference to your clinician. The slang term doesn’t identify the cause.",
    summary:
      "The internet's rudest search term describes something sexual medicine takes seriously: men who climax easily solo but can't finish with a partner, often because their technique trained them that way. What the evidence actually says, what it doesn't, and the retraining that works.",
    grade: "emerging",
    section: "Conditions",
    published: "2026-08-30",
    reviewed: "2026-08-30",
  },
  {
    slug: "stuck-cock-ring",
    title: "Stuck cock ring? Go to the ER now",
    deck:
      "A trapped ring can cut off blood flow. You don’t need to see a color change or feel pain to seek emergency care.",
    summary:
      "If a ring is stuck on your penis, go to the emergency department now. Learn what to say at triage and how the team checks for injury.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-08-30",
    reviewed: "2026-08-30",
  },
  {
    slug: "semen-retention",
    title: "Semen retention: where the 7-day testosterone claim came from",
    deck:
      "The paper behind the day-seven testosterone claim was retracted. It cannot support a schedule for ejaculation.",
    summary:
      "The study behind the famous 7-day testosterone spike was retracted in 2021, the spike was never replicated, and even at face value it describes a blip, not a superpower. What the semen-retention evidence actually says, including the prostate-cancer finding that points the other way.",
    grade: "emerging",
    section: "Foundations",
    published: "2026-08-30",
    reviewed: "2026-08-30",
  },
  {
    slug: "honey-packets",
    title: "That $5 'horny honey' packet is unregulated Viagra",
    deck:
      "FDA tests found hidden ED drugs in specific products. The label alone cannot tell you what’s inside a packet.",
    summary:
      "The viral honey-packet trend, sold at gas stations and on TikTok, is honey plus hidden prescription drugs. FDA lab testing found sildenafil and tadalafil in dozens of named products, at unknown doses. What's actually in the packet, the documented injuries, and how to read the risk.",
    grade: "established",
    section: "Quality & safety",
    published: "2026-08-30",
    reviewed: "2026-08-30",
  },
  {
    slug: "trt-high-hematocrit",
    title:
      "High hematocrit on TRT: what to ask your prescriber",
    deck:
      "At 54% or higher, contact your prescriber promptly. A donation schedule cannot replace a review of your treatment.",
    summary:
      "A rising hematocrit on testosterone therapy needs a prescriber review. Learn what to ask about your blood count, other causes and the limits of blood donation.",
    grade: "emerging",
    section: "Treatment & pharmacology",
    published: "2026-09-05",
    reviewed: "2026-09-05",
  },
  {
    slug: "lying-to-your-urologist",
    title: "A brief history of men lying to their urologist",
    deck:
      "Tell your urologist about medicines, supplements and products you tried. Those details can change what’s safe to prescribe.",
    summary:
      "Most patients withhold something from a clinician, and men in an erectile dysfunction workup withhold the things that matter most: the real drug list, steroid history, poppers, the supplement bag, how often it actually fails. The nondisclosure literature on why, and the concrete cost of each omission (a mis-dosed Doppler, a hidden nitrate interaction, a missed hypogonadism, a wrong psychogenic label), ending with what to actually say.",
    grade: "established",
    section: "Choosing care",
    published: "2026-09-14",
    reviewed: "2026-09-14",
  },
  {
    slug: "withdrawn-erection-drugs",
    title: "Every erection drug that got pulled, ranked by how bad the idea was",
    deck:
      "Some products left the market, others never won approval, and some contained hidden drugs. The reasons matter.",
    summary:
      "Uprima, yohimbine, Vasomax, papaverine, Topiglan and Vitaros, the nasal apomorphine that never launched, Enzyte, ExtenZe, and the gas-station Rhino wave: what each was, why it sold, why it was pulled, and what we learned. Ranked against a printed rubric (evidence at launch, harm, honesty of marketing). The closing lesson is that PDE5 inhibitors, alprostadil, and implants are still here because trials and regulators did their job.",
    grade: "established",
    section: "Treatment & pharmacology",
    published: "2026-09-14",
    reviewed: "2026-09-14",
  },
  {
    slug: "proviron-underground",
    title: "The Proviron underground",
    deck:
      "Mesterolone fertility studies cannot tell you whether it improves libido. Forum reports leave that question open.",
    summary:
      "Mesterolone (Proviron) is a real 1960s Schering androgen, oral, non-aromatizing, weakly anabolic, a strong SHBG binder. Its two approved-era indications tested weak or null, no trial has ever tested it for erectile function, and the closest controlled evidence for its class (DHT gel trials) shows at most a transient effect in androgen-deficient men. Schedule III in the US with no legal channel. The honest version of the signal is a lab draw with a clinician, not a package.",
    grade: "anecdote",
    section: "Treatment & pharmacology",
    published: "2026-09-14",
    reviewed: "2026-09-14",
  },
  {
    slug: "wolverine-blend",
    title: "The Wolverine Blend: how two peptides became a meme",
    deck:
      "BPC-157 and TB-500 are different compounds. Human evidence is too limited to establish that the blend safely heals injuries.",
    summary:
      "A Croatian gastric-peptide lab, a racehorse-doping fragment, and a bodybuilding forum produced the internet's favorite \"healing stack.\" The rodent data is real and broad; controlled human evidence is essentially absent, no dose was ever established, WADA and USADA prohibit both, and the FDA compounding saga left the only supply gray-market. Why it shows up after enhancement injuries and next to trimix, and why the smart move is the conversation the forums always dodged.",
    grade: "anecdote",
    section: "Quality & safety",
    published: "2026-09-14",
    reviewed: "2026-09-14",
  },
  {
    slug: "pegym-decade",
    title: "Ten years of r/PEGym, so you don't have to",
    deck:
      "Forum accounts can describe an experience. Studies of supervised devices cannot establish that home techniques are safe.",
    summary:
      "Thunder's Place, MattersOfSize, PEGym, then Reddit: the vocabulary, the measuring rituals, the gains logs, the earned reputation, and the survivorship bias that wrote the FAQ. Set against the evidence: small-effect traction trials, no trials and a documented injury record for manual methods, and clinic data showing the men seeking enlargement were almost all already normal.",
    grade: "high-risk",
    section: "Quality & safety",
    published: "2026-09-14",
    reviewed: "2026-09-14",
  },
  {
    slug: "is-it-helping",
    title: "How to tell whether something is actually helping",
    deck:
      "Record what changed, what else was different and any side effects. A single good week rarely explains why you improved.",
    summary: "How to compare erectile function over time, separate weekly ratings from SHIM scores, and bring a clearer account of benefits and side effects to your clinician.",
    grade: "established",
    section: "The workup",
    published: "2026-12-14",
    reviewed: "2026-12-14",
    reviewer: null,
  },
];

export const articleCount = articles.length;
