/**
 * Pseudonymous handles. Members pick one at signup; we prefill a generated
 * suggestion so nobody is pushed toward typing their real name.
 *
 * The word lists are deliberately plain: weather, terrain, instruments. Hard
 * content line #5 (no innuendo) is enforced here by curation; reviewers
 * should read any additions with that rule in mind.
 */

export const HANDLE_RE = /^[a-z0-9][a-z0-9_-]{2,23}$/;

const ADJECTIVES = [
  "quiet", "steady", "north", "amber", "slate", "cedar", "harbor", "level",
  "clear", "patient", "silver", "inland", "even", "true", "late", "early",
  "coastal", "plain", "brisk", "mild", "open", "still", "broad", "keen",
];
const NOUNS = [
  "signal", "compass", "meridian", "ledger", "beacon", "harbor", "ridge",
  "current", "lantern", "atlas", "sextant", "orbit", "relay", "basin",
  "delta", "summit", "valley", "channel", "gauge", "marker", "pilot", "field",
];

/** Handles a member may not take: staff-looking names and route words. */
const RESERVED = new Set([
  "admin", "administrator", "moderator", "mod", "staff", "support", "sos",
  "skinoversteel", "system", "official", "clinician", "doctor", "vault",
  "root", "help", "null", "undefined", "anonymous", "deleted",
]);

export function normalizeHandle(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, "-");
}

export type HandleCheck = { ok: true; handle: string } | { ok: false; reason: string };

export function checkHandle(input: string): HandleCheck {
  const handle = normalizeHandle(input);
  if (handle.length < 3 || handle.length > 24) {
    return { ok: false, reason: "3 to 24 characters." };
  }
  if (!HANDLE_RE.test(handle)) {
    return { ok: false, reason: "Letters, numbers, hyphen and underscore only; start with a letter or number." };
  }
  if (RESERVED.has(handle.replace(/[-_]/g, ""))) {
    return { ok: false, reason: "That handle is reserved." };
  }
  // A handle that looks like an email or phone number defeats pseudonymity.
  if (/\d{7,}/.test(handle)) {
    return { ok: false, reason: "Avoid long number runs; they can read as a phone number." };
  }
  return { ok: true, handle };
}

/** `rand` is injectable so tests are deterministic. */
export function suggestHandle(rand: () => number = Math.random): string {
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length) % xs.length];
  const n = Math.floor(rand() * 90) + 10;
  return `${pick(ADJECTIVES)}-${pick(NOUNS)}-${n}`;
}
