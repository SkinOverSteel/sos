/**
 * Per-article FAQs. Rendered as a visible "Common questions" section AND
 * emitted as FAQPage JSON-LD from the same source (Google requires the Q&A to
 * be visible on the page). Answers are plain text: concise, evidence-consistent
 * with the article, on a harm-reduction footing (numbers where published
 * handouts already carry them, framed as literacy, never as a do-it-yourself
 * instruction).
 */
export type Faq = { q: string; a: string };

export const faqs: Record<string, Faq[]> = {
  "what-is-chemsex": [{
    q: "What does chemsex mean?",
    a: "It means intentionally using drugs in connection with sex. The term alone doesn’t tell you what someone took or what happened. [1]",
  }],
  "after-chemsex": [{
    q: "When should I ask about possible HIV exposure?",
    a: "Ask a clinician, urgent care service or emergency department right away. If HIV post-exposure prophylaxis is indicated, it must begin within 72 hours of exposure. Earlier is better. [1]",
  }],
  "chemsex-and-your-clinician": [{
    q: "How can I bring this up at a visit?",
    a: "You can start with what you remember, what you’re worried about and what you want help with. One opening is “I used drugs during sex and I’d like to talk about testing.” [2]",
  }],
  "how-to-shave-beard-back": [
    {
      q: "Should I shave against the grain for a closer finish?",
      a: "Not if you get razor bumps. Shaving against the grain can let the cut hair pull back below the skin and grow inward. Go with the grain, use light strokes and accept a little stubble. [2, 4, 6]",
    },
    {
      q: "What guard length should I use on my back?",
      a: "Start longer than you think you need, then step down. If you get ingrown hairs, stop at about 1 mm. Dermatology leaflets suggest 0.5–1 mm for the beard, and we found no study that tested lengths for back hair. [4–6]",
    },
    {
      q: "Is it healthier to remove body hair or keep it?",
      a: "Removing it is a personal choice. Shaving, waxing and plucking can all cause cuts, irritation or ingrown hairs. Growing the hair out removes the cause of razor bumps. [3, 4, 11]",
    },
    {
      q: "Can my partner and I share a razor or trimmer?",
      a: "Keep your own. Hair removal causes tiny breaks in the skin, and a shared razor can pass on hepatitis B and other infections. [17, 19]",
    },
  ],
  "acid-lineup": [
    {
      q: "Can I take an antacid with my other reflux medicine?",
      a: "Usually, yes. An antacid neutralizes acid already in your stomach. Other medicines can reduce how much acid you make. Ask a pharmacist how far apart to take your medicines because an antacid can change what you absorb. [1, 2]",
    },
    {
      q: "Why does my PPI work better some days than others?",
      a: "Check timing and consistency first. Most once-daily PPIs work best 30–60 minutes before your first meal and take about three to four days to reach full effect. Skipping a dose or taking it with breakfast can leave more acid pumps active. [1]",
    },
    {
      q: "Is vonoprazan just a stronger PPI?",
      a: "No. It belongs to a different class. It works without acid activation or a timed meal. Your CYP2C19 metabolizer status has little effect on drug exposure, though vonoprazan can still affect other medicines. Most people start with a less expensive option. [2, 5, 12]",
    },
    {
      q: "Can I stop my PPI suddenly?",
      a: "Sometimes. Check why you take it first. If your prescriber agrees you can stop, either tapering or stopping at once may be reasonable. Some people notice extra burning for a week or two. Ask what to do if symptoms persist. [1, 16]",
    },
  ],
  "high-testosterone-low-desire": [
    {
      q: "Does a high testosterone result mean the problem is psychological?",
      a: "No. One measurement can’t distinguish a medication effect, a hormonal change, depression or relationship strain. Several can be present together.",
    },
  ],
  "alcohol-exception": [
    {
      q: "Does being muscular change what counts as a standard drink?",
      a: "No. The US measure describes the alcohol in the glass. It doesn’t predict how impaired a particular person will feel or whether they can drive.",
    },
  ],
  "south-beach-at-35": [
    {
      q: "Is 35 a turning point for recovery after a night out?",
      a: "There’s no special cutoff here. Thirty-five is the age in the story. The CDC recommends at least seven hours of daily sleep for adults aged 18 to 60.",
    },
  ],
  "bodybuilders-bedroom-paradox": [
    {
      q: "Can I still want sex and have trouble keeping an erection?",
      a: "Yes. Desire and erections can change independently. Say which changed first and whether it happens alone, with a partner or both.",
    },
  ],
  "cialis-generation": [
    {
      q: "Does occasional recreational use prove I’ve become dependent on tadalafil?",
      a: "No. A survey found lower confidence among recreational users of ED medicines. It could not establish which came first or diagnose dependence.",
    },
  ],
  "sex-on-drugs": [
    {
      q: "What if we agreed to sex before we went out?",
      a: "Either person can change their mind. Stop if someone is too impaired to understand, choose or communicate. If they can’t be awakened, call emergency services immediately.",
    },
  ],
  "original-biohackers": [
    {
      q: "Was GHB sold as a replacement for a different supplement?",
      a: "Yes. The CDC documented sellers pitching GHB as a replacement for L-tryptophan. That sales claim established neither equivalent effects nor safety.",
    },
  ],
  "fertility-bill": [
    {
      q: "Can a normal testosterone result confirm my sperm count has recovered?",
      a: "No. A semen analysis measures sperm count directly. Even that result alone can’t predict whether or when a pregnancy will happen.",
    },
  ],
  "ghb-supplement-years": [
    {
      q: "Did the FDA approve GHB as a bodybuilding supplement?",
      a: "No. Sales through health-food stores document where people encountered it. The FDA warned about GHB in 1990. The prescription sodium oxybate label discussed here covers narcolepsy symptoms.",
    },
  ],
  "sober-at-space": [
    {
      q: "Do I owe people an explanation for skipping a round?",
      a: "No. “I’m good with this” works. If you’re hosting, include a drink without alcohol in the first order and keep the cost of bottles separate.",
    },
  ],
  "six-am-physique-check": [
    {
      q: "Can Monday’s A1C tell me what Saturday night did?",
      a: "A1C reflects average blood sugar over roughly three months. It cannot isolate one meal or one night.",
    },
  ],
  "alcohol-free-bodybuilder": [
    {
      q: "Does one drink erase a workout?",
      a: "The often-quoted experiment studied heavy alcohol consumption after exercise. It cannot estimate the effect of a single drink on long-term gains.",
    },
  ],
  "other-side-of-the-pump": [
    {
      q: "Can a normal heart rate on my watch rule out a heart attack?",
      a: "No. Call 911 for possible heart attack symptoms, including chest pressure or pain, especially with shortness of breath, nausea or a cold sweat.",
    },
  ],
  "poppers-and-ed-pills": [
    {
      q: "Does tadalafil for urinary symptoms still count?",
      a: "Yes. The reason for the prescription doesn’t change the interaction. Tadalafil taken for prostate symptoms still matters when discussing poppers or nitrates.",
    },
  ],
  "sunday-crash": [
    {
      q: "Should I wait two weeks before getting help?",
      a: "No. Duration is one clue. Get help sooner if symptoms worsen, interfere with daily life or feel unsafe. Immediate danger requires emergency help.",
    },
  ],
  "what-was-in-the-pill": [
    {
      q: "Can a friend vouch for the contents of a pill?",
      a: "A friend can tell you what they believe it is. Appearance and a familiar name cannot confirm the ingredients or strength.",
    },
  ],
  "afterparty-consent": [
    {
      q: "Does an erection mean someone wants sex?",
      a: "No. Physical arousal can be involuntary. Consent requires a freely made, ongoing choice by someone able to make it.",
    },
  ],
  "recovery-score": [
    {
      q: "Is a higher HRV always better?",
      a: "No universal number makes a person ready to train. Breathing, recording length and measurement conditions can change the result. Trends under comparable conditions are easier to interpret.",
    },
  ],
  "overdose-on-a-night-out": [
    {
      q: "What if I don’t know what they took?",
      a: "Call 911 for a suspected overdose. Give the location, describe responsiveness and breathing, and tell the dispatcher what you know. You don’t need to identify a drug first.",
    },
  ],
  "miami-vegas-after-dark": [
    {
      q: "How do I skip the bottle split without making it a whole thing?",
      a: "Say it in the group chat before anyone puts a card down. “I’m in for dinner and the show. Count me out of the bottle split.” If the table has a minimum, agree on your share before you commit.",
    },
    {
      q: "Does a bigger build make it safe to mix poppers and Viagra?",
      a: "No. The sildenafil label rules out combining it with organic nitrites, including poppers. The combination can cause a dangerous drop in blood pressure. There’s no exception for body size or fitness.",
    },
    {
      q: "Can I drive home after an all-nighter if I skipped alcohol?",
      a: "Being alcohol-free doesn’t tell you how alert you are. If you’re struggling to keep your eyes open, don’t drive. Arrange a ride with a rested, sober driver.",
    },
  ],
  "atx-304": [
    {
      q: "How can I tell if two headlines describe the same trial?",
      a: "Look for a shared trial registration number, then compare enrollment dates and sample sizes. A conference abstract and a company announcement can describe the same participants.",
    },
  ],
  "retatrutide": [
    {
      q: "Where can I check whether a recruitment offer is genuine?",
      a: "Search ClinicalTrials.gov for the trial number and contact the site through the registry entry. Use that contact to verify the invitation before sharing personal information.",
    },
  ],
  "free-testosterone": [
    {
      q: "What is free vs bioavailable testosterone?",
      a: "Most testosterone in your blood is bound (tightly to SHBG and loosely to albumin) and unavailable to tissues. Free testosterone is the small fraction (usually around 1.5–2.5% of total) circulating unbound. Bioavailable testosterone is that free fraction plus the loosely albumin-bound portion your body can still use. This calculator estimates both.",
    },
    {
      q: "Why calculate free testosterone instead of using total testosterone?",
      a: "Because SHBG changes the gap between them. When SHBG is high, total testosterone can look normal while the usable free fraction is low; when SHBG is low, the reverse. Calculated free testosterone estimates the usable fraction from total T, SHBG, and albumin: often closer to how you actually feel than the total alone.",
    },
    {
      q: "How accurate is the Vermeulen calculation?",
      a: "For most people it tracks well with the gold-standard equilibrium dialysis, and it is more reliable than the older direct ‘analog’ free-testosterone immunoassays. It is still an estimate. Labs and calculators use slightly different binding constants, so use it as context for a conversation with your clinician, not as a diagnosis.",
    },
    {
      q: "What albumin value should I use?",
      a: "If you don’t have an albumin result, the standard default of 4.3 g/dL (43 g/L) is fine. Albumin varies little between healthy people and changes the result only modestly. If you have your own value, use it.",
    },
    {
      q: "What is a normal free testosterone level?",
      a: "Reference ranges vary by lab, assay, and age, which is why there is no single cutoff here. Bring the number to a clinician who can read it against your total testosterone, your symptoms, and the lab’s own range.",
    },
    {
      q: "Are my numbers stored or sent anywhere?",
      a: "Calculating your own labs saves the values, estimates and date in the Clinician Prep Packet in this browser. Clear them there. Examples and research results stay out of the packet. The calculation runs locally.",
    },
  ],
  "treatment-cost": [
    {
      q: "How much does testosterone replacement therapy cost per month?",
      a: "Add the medication, supplies, appointments and tests for a year. Divide by twelve and compare that amount with a membership covering the same services. Use current quotes for your location.",
    },
    {
      q: "Is testosterone cheaper through a compounding pharmacy?",
      a: "Prices vary. Get quotes for the same prescription and supply period. The discount in the estimator is an editable assumption. Ask the prescriber why a compounded formulation is appropriate.",
    },
    {
      q: "How do I compare an ED subscription with a pharmacy quote?",
      a: "Some subscriptions include visits, shipping or follow-up. Ask for the same number of tablets at the same strength and compare the full annual cost.",
    },
    {
      q: "Do the defaults apply outside the United States?",
      a: "The defaults illustrate US pricing. Enter your own quotes in dollars and check which fees are included before comparing totals.",
    },
    {
      q: "Are my numbers stored or sent anywhere?",
      a: "The estimator runs in your browser. Save to Prep Packet stores a dated cost summary locally and replaces the previous estimate. Saved scenarios are labeled as examples. You can remove the summary in the packet.",
    },
  ],
  "erectile-function-score": [
    {
      q: "What is a normal score on this test?",
      a: "A score of 22 to 25 out of 25 falls in the range that does not indicate erectile dysfunction. 17–21 suggests mild difficulty, 12–16 mild-to-moderate, 8–11 moderate, and 5–7 severe. The score is a starting point for a conversation with a clinician, not a diagnosis.",
    },
    {
      q: "What is a SHIM score?",
      a: "A SHIM score is the five-item International Index of Erectile Function (IIEF-5), also called the Sexual Health Inventory for Men: a validated screening questionnaire developed by Rosen and colleagues in 1999 and used widely in clinical practice. This page is that instrument.",
    },
    {
      q: "Does a low score mean something is wrong with my heart?",
      a: "Not on its own, but it can be an early flag. Erectile tissue depends on healthy blood flow, so erectile difficulty sometimes appears years before a vascular or metabolic problem is diagnosed. That is a reason to get a workup, which also screens for those risks.",
    },
    {
      q: "Are my answers saved or sent anywhere?",
      a: "They never leave your device and are not sent anywhere. Showing your result saves the score, severity band, and date in this browser’s Clinician Prep Packet so you can bring them to a visit; you can clear that copy on the packet page. The individual answers are not kept once you leave the tool.",
    },
    {
      q: "I got a reassuring score but something still feels off. What now?",
      a: "Trust that. The screen is a snapshot of the last six months, not a full evaluation. If something feels wrong, a workup is still the way to be sure. The score doesn’t override your own experience.",
    },
  ],
  "erectile-function-signal": [
    {
      q: "What do I put in the appointment portal if I’m short on space?",
      a: "Try “New trouble keeping an erection since March. Can we review my cardiovascular risk and medications at this visit?”",
    },
  ],
  "read-your-labs": [
    {
      q: "My portal shows two results for the same date. Which one do I bring?",
      a: "Save both reports with their specimen numbers and check whether one is marked corrected or final. The lab can confirm whether they came from the same sample.",
    },
  ],
  "testosterone-therapy": [
    {
      q: "What happens if I change prescribers mid-treatment?",
      a: "Ask the outgoing practice to send your original diagnostic results and treatment history. Confirm who will review any pending tests during the handoff.",
    },
  ],
  "pde5-long-term": [
    {
      q: "How can I flag a new prescription between visits?",
      a: "Ask the pharmacist to add your occasional medicines to your active list, including prescriptions filled elsewhere. Bring that list to each refill review.",
    },
  ],
  "apomorphine-troches": [
    {
      q: "What if the online product name differs from my pharmacy label?",
      a: "Ask the dispensing pharmacist for the full ingredient list and the amount of each ingredient per troche. Use that list when discussing the product with your prescriber.",
    },
  ],
  "bremelanotide-pde5": [
    {
      q: "How do I check whether a study actually tested the combination?",
      a: "Read the intervention column for each trial arm. A study comparing two drugs in separate groups cannot tell you how people fared taking them together.",
    },
  ],
  "urologist-visit": [
    {
      q: "Can I speak privately if someone comes with me?",
      a: "Tell the intake nurse you’d like the first few minutes alone. You can invite your companion back for the discussion of next steps.",
    },
  ],
  "telemedicine-visit": [
    {
      q: "What if my video visit disconnects during a sensitive conversation?",
      a: "Agree on a callback number and whether it’s safe to leave voicemail before you start. Ask how to rejoin the visit securely.",
    },
  ],
  "assay-grader": [
    {
      q: "What makes one testosterone panel better than another?",
      a: "Mostly the assay method, not the price. For total testosterone, mass spectrometry (LC-MS/MS) or a CDC HoSt–certified assay is the most reliable at the low levels where a diagnosis is made; older direct immunoassays are weakest there. For free testosterone, a calculated value or equilibrium dialysis beats the cheaper direct analog immunoassay.",
    },
    {
      q: "Is a direct free testosterone test accurate?",
      a: "The cheap direct (analog) free-testosterone immunoassay is widely considered unreliable. A calculated free testosterone from total T, SHBG and albumin is more trustworthy and costs nothing extra to work out, which is why panels that include SHBG are more useful than ones selling a direct free-T number.",
    },
    {
      q: "Do I need SHBG on my panel?",
      a: "It is worth having. SHBG lets free testosterone be estimated when a total result is borderline, and low SHBG is also a metabolic signal tied to insulin resistance. It is often sold as an add-on, so check whether your panel includes it.",
    },
    {
      q: "Does this tool diagnose low testosterone?",
      a: "No. It grades whether a blood panel can support a workup — whether it uses the right tests and methods — not what any result means. Interpreting a value is a clinician’s job, based on your symptoms, the trend, and your lab’s reference range.",
    },
  ],
  "testosterone-test-cost": [
    {
      q: "What happens to my payment if the sample can’t be processed?",
      a: "Ask the seller for its redraw policy in writing before checkout. Check whether it covers both the replacement test and the collection fee.",
    },
  ],
  "what-it-costs": [
    {
      q: "How do I compare a prepaid package with monthly billing?",
      a: "Ask for the total you’d owe if you stopped after three months. Include any nonrefundable deposits and the cost of obtaining records.",
    },
  ],
  "generic-pde5-value": [
    {
      q: "Does a pharmacy discount count toward my deductible?",
      a: "Ask your insurer whether it accepts receipts for cash purchases and what paperwork it needs. Save the itemized pharmacy receipt.",
    },
  ],
  "product-forms": [
    {
      q: "What should I check before traveling with a compounded medicine?",
      a: "Ask the pharmacist for written storage limits and what to do after a temperature excursion. Keep the original labeled container with you.",
    },
  ],
  "nocturnal-tumescence-testing": [
    {
      q: "What if I work nights and sleep during the day?",
      a: "Tell the testing center your usual sleep hours before booking. Ask whether its equipment can record during that window.",
    },
  ],
  "penile-doppler-ultrasound": [
    {
      q: "Can a second specialist review the scan without repeating it?",
      a: "Ask the imaging center for the images, measurement worksheet, and signed interpretation. The receiving office can tell you which file formats it accepts.",
    },
  ],
  "cavernosography": [
    {
      q: "What should I request if I’m getting a second opinion elsewhere?",
      a: "Ask for the full imaging series in DICOM format and the procedure report. Confirm the receiving center can open the files before your visit.",
    },
  ],
  "ed-workup": [
    {
      q: "How can I avoid repeating blood work I just had?",
      a: "Have your primary care office send the actual lab reports before the appointment. Ask the urology office which results are recent enough to use.",
    },
  ],
  "premature-ejaculation": [
    {
      q: "How do I explain the impact if I don’t know the exact timing?",
      a: "Describe what you’ve started avoiding or changing because of it. One example from a recent encounter can make the problem clearer than a guess in seconds.",
    },
  ],
  "psychogenic-ed": [
    {
      q: "What should I ask a therapist before booking?",
      a: "Ask how often they work with erection concerns and whether they offer individual and partner sessions. You can also ask how they coordinate with a urologist.",
    },
  ],
  "shockwave-therapy": [
    {
      q: "How can I check a clinic’s advertised success rate?",
      a: "Ask how many people started treatment, how many returned for follow-up, and how the clinic counted those who dropped out. Ask to see results at the time point you care about.",
    },
  ],
  "post-prostatectomy-rehabilitation": [
    {
      q: "What should I take to a new rehabilitation clinic?",
      a: "Request the operative report and the surgeon’s activity restrictions. Ask which team will handle questions between surgical and rehabilitation visits.",
    },
  ],
  "xiaflex-collagenase": [
    {
      q: "What should I ask my insurer before the first appointment?",
      a: "Check whether authorization covers the medication and the office procedure separately. Ask when the authorization expires and keep the reference number.",
    },
  ],
  "peyronies-disease": [
    {
      q: "How do I share a photo if the specialist requests one?",
      a: "Ask the office which secure upload system it uses and who can see attachments. Check whether a proxy has access to your patient portal.",
    },
  ],
  "venous-leak": [
    {
      q: "How do I compare two conflicting scan reports?",
      a: "Ask the second clinician to review the original images and the time stamps for each measurement. A summary line alone leaves out the sequence of the exam.",
    },
  ],
  "low-desire-vs-ed": [
    {
      q: "What if my partner and I disagree about when this started?",
      a: "Write down both timelines and a specific change each of you noticed. You can bring both accounts without settling on a single date.",
    },
  ],
  "delayed-ejaculation": [
    {
      q: "Should I mention that we’re trying to conceive when I book?",
      a: "Yes. Ask whether the practice handles both ejaculation concerns and fertility so you can schedule with the right clinician.",
    },
  ],
  "hard-flaccid": [
    {
      q: "What if the scheduling form doesn’t list hard flaccid?",
      a: "Use the symptom that bothers you most, such as persistent firmness at rest or pelvic pain. Include when it began and whether there was an injury.",
    },
  ],
  "pde5-lineup": [
    {
      q: "How do I check which options my insurance covers?",
      a: "Look up the generic names in your plan’s formulary and check quantity limits. Ask whether the limit applies per fill or per month.",
    },
  ],
  "training-for-erections": [
    {
      q: "How do I record exercise if I don’t use a fitness tracker?",
      a: "A calendar entry with the activity, minutes, and how hard it felt is enough for a visit. Mark breaks for illness or injury so gaps make sense later.",
    },
  ],
  "how-an-erection-works": [
    {
      q: "How can I describe what changes during sex?",
      a: "Separate what happens at the start from what happens after a pause. For example, “I get firm during touch and lose firmness while we change positions.”",
    },
  ],
  "morning-erections": [
    {
      q: "How do I record mornings when I can’t remember?",
      a: "Use separate entries for “none noticed” and “unsure.” Otherwise a week of missing observations can look like a week of absent erections.",
    },
  ],
  "pelvic-floor-and-erections": [
    {
      q: "How do I find a therapist who treats men?",
      a: "Ask the clinic whether its pelvic health team sees men with sexual symptoms and pelvic pain. Ask what the first assessment involves before you consent to an exam.",
    },
  ],
  "sleep-and-erections": [
    {
      q: "What sleep information can I bring if I already use CPAP?",
      a: "Ask your sleep clinic for a recent usage report. Mark the dates of mask changes or travel so your clinician can interpret any gaps.",
    },
  ],
  "trt-fertility": [
    {
      q: "What should I ask a sperm bank about future costs?",
      a: "Request separate prices for collection, storage, transfer to another facility, and release for treatment. Ask what happens if you move or miss a renewal.",
    },
  ],
  "penile-injections": [
    {
      q: "How do I plan for travel across time zones?",
      a: "Ask your prescribing team for written travel and storage instructions and an after-hours contact. Identify the nearest emergency department at your destination.",
    },
  ],
  "priapism-clock": [
    {
      q: "What if I woke up with an erection and don’t know when it started?",
      a: "Tell emergency staff when you last knew it was absent and when you woke up. Seek emergency care promptly if it may already have lasted four hours or is severely painful.",
    },
  ],
  "cialis-pre-workout": [
    {
      q: "Why does my clinician need to see the whole pre-workout label?",
      a: "Different versions of the same brand can have different ingredients. A photo of the exact container lets your pharmacist check what you actually used.",
    },
  ],
  "death-grip": [
    {
      q: "How can I raise this without using a slang label?",
      a: "Try “My sensation changes depending on the kind of stimulation, and I’d like to understand why.” Mention whether that change happens alone, with a partner, or both.",
    },
  ],
  "stuck-cock-ring": [
    {
      q: "What do I say at triage if I’m embarrassed?",
      a: "Say “A ring is stuck around my penis and I can’t get it off.” Go to the emergency department now and tell staff immediately if the color or sensation has changed.",
    },
  ],
  "semen-retention": [
    {
      q: "How can I tell whether a study measured the benefit being advertised?",
      a: "Look for the outcome named in the ad, such as strength or mood, in the study’s results table. A hormone measurement alone cannot answer either question.",
    },
  ],
  "honey-packets": [
    {
      q: "How do I report a suspicious packet after getting medical care?",
      a: "In the US, use FDA MedWatch and include the product name, lot number, and place of purchase if available. A photo of the wrapper can help distinguish similar products.",
    },
  ],
  "enhancement": [
    {
      q: "What should a written procedure quote include?",
      a: "Ask who covers follow-up, complication care, and any revision. Check whether those terms still apply if the original clinician leaves the practice.",
    },
  ],
  "trt-high-hematocrit": [
    {
      q: "My blood count was flagged while my prescriber was away. Who do I call?",
      a: "Ask the practice for the covering clinician and confirm they can see the full report. Follow any urgent instructions from the lab immediately.",
    },
  ],
  "lying-to-your-urologist": [
    {
      q: "Can I correct something I said after the visit?",
      a: "Send a secure message identifying the visit date and the detail you want corrected. If it affects a prescription you’re about to take, call the office or pharmacist promptly.",
    },
  ],
  "withdrawn-erection-drugs": [
    {
      q: "How can I check whether a warning applies to an old prescription?",
      a: "Match the manufacturer, product identifier, and lot number against the regulator’s notice. A pharmacist can help identify a repackaged product.",
    },
  ],
  "proviron-underground": [
    {
      q: "How do I list a product when I’m unsure what was in it?",
      a: "Record the name as printed and mark the contents unverified. Show the packaging to your clinician instead of guessing the active ingredient.",
    },
  ],
  "wolverine-blend": [
    {
      q: "How can I check whether a paper studied the blend in the ad?",
      a: "Compare the substances named in the methods section with every ingredient listed on the product. Findings about a single ingredient leave the combination untested.",
    },
  ],
  "pegym-decade": [
    {
      q: "How do I check whether a forum success story held up?",
      a: "Read the poster’s later updates in chronological order. Check whether the final measurement used the same method as the first.",
    },
  ],
  "is-it-helping": [
    {
      q: "How should I record a week when I didn’t try to have sex?",
      a: "Mark it “no opportunity” and leave the outcome unscored. A zero could make a gap look like a failed attempt.",
    },
  ],
};
