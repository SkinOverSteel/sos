# 168 · Reader journeys

**The largest gap is between a symptom and a visit.** The homepage and library share five starting points in [routes.ts](../../../src/lib/routes.ts). The first promises a workup, but the first article links directly to a score and a cost explainer. The reader can reach the workup through the score tool. Someone who already wants an appointment should be able to skip that step.

| Reader question | What works today | First change and completion check |
|---|---|---|
| “I can get an erection but I lose it.” | The first-sign article opens the SHIM tool. The workup is already a homepage feature. The venous leak article also links back to the workup. | Add “What a clinician will check” to the first-sign article. In the workup, offer “Prepare for the visit” linking to the appointment sheet. Test both hops with no score entered. Avoid routing this symptom directly to a vascular diagnosis. |
| “I have results but no explanation.” | Read your labs opens the calculator, the checklists and the cost article. The calculator links to the Prep Packet. | Add “Which method did the lab use?” alongside the assay discussion, linking to the assay grader. The reader should be able to verify the report before using the calculator. Label hypothetical examples clearly. |
| “I’m weighing treatment.” | The PDE5 comparison links to long-term use, telemedicine, product forms and prices. Its suggested reading starts with two investigational compounds. | Offer the urologist visit before long-term tracking. For readers already taking prescribed treatment, connect “Is it helping?” to the Log and the packet. Preserve safety warnings before every commercial link. |
| “What does this quote cover?” | The cost explainer opens the treatment estimator. Saved estimates can feed the packet. | Replace the directory panel’s stale promise of labs with “Compare telemedicine providers and compounding pharmacies.” Keep the lab comparison on Hormone Panel. Test the cost article, generic pricing article and testosterone test cost page. |
| “Something went wrong.” | Both starting points link directly to Support. Its emergency instruction appears on the first phone screen. | Keep that route. Replace the promise of a “rescue ladder” with “When to get emergency care and where to find crisis support.” On the three urgent article pages show the action before the artwork. Suppress routine ZIP search, costs and tracking in urgent contexts. |

## Preserve two distinct visit tools

The [appointment sheet](https://skinoversteel.com/tools/appointment-sheet) helps a reader start from a blank history. The [Prep Packet](https://skinoversteel.com/prep-packet) assembles saved details for review and printing. The sheet shows a packet link after a successful save. A reader can also print directly. Keep both choices and the shared-device warning. The [Log](https://skinoversteel.com/log) already links to the packet.

Only one of 50 articles, “Is it helping?”, includes a direct content link to the packet. That is a reason to add a few contextual routes, not to put a generic packet button on every page. On the first visit, favor the blank sheet. After a score, lab estimate or follow-up, favor the packet.

## Acceptance walk

1. From the first-sign article, reach the workup, then the sheet. Print without saving. Repeat with a synthetic entry and confirm that the saved packet shows the same words.
2. Open a sample lab scenario. Confirm it stays hypothetical until the reader enters their own numbers. Clearing the example must restore blank inputs.
3. Compare costs without entering private details. Confirm that a saved quote retains its units and time span in print.
4. From each urgent article, read the first action with the phone at 390 × 844. No form, expansion, registration or detour through a directory should be required.
5. Confirm no symptoms, free text, test results or ZIP values are added to analytics. These are future acceptance criteria, not observed conversion metrics.
