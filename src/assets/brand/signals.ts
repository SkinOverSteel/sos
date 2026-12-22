/** The CSS token follows the active theme. Static share images use the corresponding literal inks. */
export const evidence = {
  established: { label: "Established", token: "--sos-grade-established", path: "M2 8l4 4 8-9" },
  emerging: { label: "Emerging", token: "--sos-grade-emerging", path: "M8 2a6 6 0 1 1 0 12A6 6 0 1 1 8 2Z" },
  anecdote: { label: "Anecdote", token: "--sos-grade-anecdote", path: "M2 8Q2 4 6 3L4 7H6V12H2ZM10 8Q10 4 14 3L12 7H14V12H10Z" },
  "high-risk": { label: "High risk", token: "--sos-grade-high-risk", path: "M8 2 15 14H1z" },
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
  signal: "M2 12h5l3-9 4 18 3-9h5",
  labs: "M7 3h10M9 3v15a3 3 0 0 0 6 0V3M9 12h6M12 7h3",
  treatment: "M4.5 12.5l8-8a5 5 0 0 1 7 7l-8 8a5 5 0 0 1-7-7ZM8.5 8.5l7 7",
  cost: "M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21ZM9 8h6M9 12h4",
  urgent: "M12 3 22 21H2zM12 9v5m0 3v.25",
} as const;
