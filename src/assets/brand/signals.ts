/** The CSS token follows the active theme. Static share images use the Journal paper swatch. */
export const evidence = {
  established: { label: "Established", token: "--sos-grade-established", ink: "#37704F", path: "M2 8l4 4 8-9" },
  emerging: { label: "Emerging", token: "--sos-grade-emerging", ink: "#805a17", path: "M2 13V9m5 4V6m5 7V2" },
  anecdote: { label: "Anecdote", token: "--sos-grade-anecdote", ink: "#515d68", path: "M2 3h12v8H7l-4 3v-3H2z" },
  "high-risk": { label: "High risk", token: "--sos-emergency-hot", ink: "#981a0f", path: "M8 1.5 15 14H1zM8 6v3m0 2v.3" },
} as const;
export type Grade = keyof typeof evidence;

export const morseUnits = [1, 1, 1, 3, 3, 3, 1, 1, 1] as const;

export const stages = {
  understand: { step: "01", verb: "Understand" },
  measure: { step: "02", verb: "Measure" },
  care: { step: "03", verb: "Find care" },
  track: { step: "04", verb: "Track" },
} as const;

export const situationPaths = {
  signal: "M3 22h11c8 0 7-15 15-15s6 15 15 15h16",
  labs: "M4 10h52M4 23h52M18 6v8m22 5v8",
  treatment: "M4 17h13c10 0 9-10 19-10h19M18 17c10 0 9 10 18 10h19",
  cost: "M4 26h52M11 21h38M18 16h24M25 11h10",
  urgent: "M29 4 43 28H15zM29 12v7m0 4v.4",
} as const;
