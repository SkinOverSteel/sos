import type { Grade } from "@/assets/brand/signals";

export const ESTABLISHED_DEFINITION =
  "Supported by major clinical guidelines, strong and consistent peer-reviewed research, or authoritative public-health and regulatory evidence within its scope. Individual findings still have limits.";

export const GRADES: { grade: Grade; def: string }[] = [
  {
    grade: "established",
    def: ESTABLISHED_DEFINITION,
  },
  {
    grade: "emerging",
    def: "Early or mixed research. Biologically plausible and promising, but not yet settled. Weigh it as provisional, and expect it to move.",
  },
  {
    grade: "anecdote",
    def: "Lived experience, fenced off as exactly that: a member's n=1, never generalized into a recommendation for anyone else.",
  },
  {
    grade: "high-risk",
    def: "Practices where the evidence points to injury. Flagged so you can see the danger and the warning signs, never written as a how-to.",
  },
];
