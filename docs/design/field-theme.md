# Field theme: the hardened direction

Status: **opt-in** (`<html data-theme="field">`). Warm is still canonical per
CLAUDE.md. Switching the site over is one line in `src/app/layout.tsx`
(`data-theme="field"`) plus `themeColor: "#090A0C"` there and in `manifest.ts`.
Reference rendering: `brand/brand-guide-v4-field.html`. Tokens: `brand/tokens.css`
(`[data-theme="field"]`). Components: `brand/field.css`.

## 1. Direction

A field manual set on cold steel. The steel is the structure: obsidian surfaces,
1px rules, mono numbers. The skin is the content: serif body text, warm italic
for the vulnerable lines, and copper Morse. Depth comes from rules, not shadows.
Nothing is filled except a medical emergency.

### Color roles (contrast against E0 / E2)

| Role | Token | Hex | Ratio |
|---|---|---|---|
| Floor / panel / card / well | `--sos-e0..e3` | #090A0C #0E1014 #15181E #1C2028 | n/a |
| Structural rule / ledger rule | `--sos-line` / `-soft` | #2C323C / #1E222A | decorative |
| Control border | `--sos-line-control` | #66707E | ≥3:1 (1.4.11) |
| Heading / body / meta | `--sos-text-hi/md/lo` | #ECEEF1 #B9C1CB #8E98A4 | 17.0/15.3 · 10.9/9.8 · 6.8/6.1 |
| Signal (links, active data) | `--sos-signal` (= `--sos-copper` role) | #5CC8E0 | 10.2/9.1 |
| Skin (Morse, italics) | `--sos-skin` | #D98A52 | 7.3/6.5 |
| Established / Emerging / Anecdote | grade tokens | #5FB58A #D9A84E #949FAB | 8.0 · 9.1 · 7.4 |
| High risk / emergency | `--sos-emergency(-hot)` | #FF4A3D / #FF6B5E | 5.9 / 7.1 |

Every existing component reads `--sos-copper` as "the accent", so in this theme
that role is remapped to signal cyan. No component changes are needed for links
and CTAs to turn cold. Copper moves to `--sos-skin`, which is the only warm
color. Crimson stays reserved for safety, which keeps the CLAUDE.md rule that a
safety signal never reads as a call to action.

### Type
- Display: Archivo at 78% width, weight 850, uppercase, line-height 0.98. H3 uses 88% width and weight 750.
- Body: Source Serif 4, unchanged. This is the human voice.
- Data: IBM Plex Mono with `tabular-nums slashed-zero` on `td`, `output`, `time`,
  `data` and `.sos-num`. Labels are 10.5–11px, uppercase, tracked 0.12–0.14em.

### Rhythm and geometry
The existing 4px spacing scale stays. Radii drop to 2–6px ("machined"), and
`--sos-radius-pill` becomes 2px, so grade pills become stamped tags.

### Motif, without gimmicks
- Morse `··· ––– ···` is square-cut, 3px high, in skin copper. It appears only as
  the header mark, as a section divider and as the loading state, which is static
  under reduced motion.
- Section index labels (`.sos-index`, e.g. "§ 02 · Measure").
- `.sos-frame` corner registration ticks show the calibrated plate the content
  sits on. That is what "skin over steel" looks like here.

## 2. Component and page plan

| Surface | Treatment | Class |
|---|---|---|
| Landing / situation router | Cards become a numbered ledger of rows (01–04). The urgent row gets a 3px crimson inset rule and a "ER now" lead. Hover shows a signal tint and nudges the arrow. | `.sos-router`, `--urgent` |
| Article header | The grade badge sits above a spec strip that shows grade, source count, review date and read time in mono. | `.sos-badge`, `.sos-spec` |
| Grade badges | 1px outline and a square dot. High risk uses a triangle glyph, so the grade isn't carried by color alone. Never filled. | `.sos-badge--*` |
| Calculators (SHIM, free T, assay) | Framed plate with a mono head bar that names the method and "local only". Wells use a ≥3:1 border. The readout sits in a recessed steel well with a large tabular number and a segmented range band. | `.sos-frame`, `.sos-field`, `.sos-readout` |
| Cost estimator / assay grader / log | Ledger tables: right-aligned tabular numbers, a heavy rule above the total, and amber or crimson flags tied to the source column. | `.sos-ledger` |
| Directory / map | Rows rather than cards: distance in mono, plus license, Rx and verification metadata. Map tiles get a grayscale-invert filter so they sit on the steel. The FTC disclosure is a visible audit line. | `.sos-listing`, `.sos-map`, `.sos-disclose` |
| /support | The only filled-red surface on the site, with an inset bar and a mono "4-hour mark" key. | `.sos-alarm` |
| Appointment sheet / print | Under `@media print` the field theme turns into black ink on white, with grades deepened to ≥7:1, external URLs printed and frames unbroken across pages. The clinician letterhead keeps forcing `data-theme="light"`. | print block in `field.css` |

## 3. Rollout
1. Preview: set `data-theme="field"` on one route's wrapper (e.g. `/tools`) and run a visual QA.
2. Migrate `AppointmentSheet`, `AssayGrader`, `FreeTestosteroneCalc` and `LogTool` markup onto `.sos-frame`, `.sos-ledger` and `.sos-readout`.
3. Run an axe pass on the field theme in Playwright.
4. Flip the site-wide default and update the palette section of CLAUDE.md.
