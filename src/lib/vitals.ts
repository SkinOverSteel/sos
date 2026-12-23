// Only report coarse grades for public landing pages. Never send the raw
// PerformanceEntry, DOM target, query string, identifier, or user timing.
const landingPages = new Set(["/", "/learn", "/tools"]);
export function vitalGrade(name: string, value: number, initial: string, current: string) {
  if (!landingPages.has(initial) || current !== initial || !Number.isFinite(value) || value < 0) return null;
  const limits = name === "LCP" ? [2500,4000] : name === "INP" ? [200,500] : name === "CLS" ? [0.1,0.25] : null;
  if (!limits) return null;
  return { metric: name, grade: value <= limits[0] ? "good" : value <= limits[1] ? "needs-improvement" : "poor" };
}
