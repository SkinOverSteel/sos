import type { Grade } from "@/assets/brand/signals";

export const ESTABLISHED_DEFINITION =
  "Supported by major clinical guidelines, strong and consistent peer-reviewed research, or authoritative public-health and regulatory evidence within its scope. Individual findings still have limits.";

export const GRADES: { grade: Grade; short: string; def: string }[] = [
  {
        grade: "established",
    short: "Supported by major guidelines, strong and consistent research, or authoritative public-health evidence.",
    def: ESTABLISHED_DEFINITION,
  },
  {
        grade: "emerging",
    short: "Early or mixed research. Promising, not settled.",
    def: "Early or mixed research. Biologically plausible and promising, but not yet settled. Weigh it as provisional, and expect it to move.",
  },
  {
        grade: "anecdote",
    short: "Individual reports, kept separate from clinical evidence. Never a recommendation.",
    def: "Lived experience, including forum accounts and other individual reports. We keep it separate from clinical evidence and never turn it into a recommendation for anyone else.",
  },
  {
        grade: "high-risk",
    short: "Evidence points to injury. Covers the danger and warning signs, never a how-to.",
    def: "Practices where the evidence points to injury. Flagged so you can see the danger and the warning signs, never written as a how-to.",
  },
];
