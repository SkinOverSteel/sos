# After Hours homepage performance

Run `npm run build` followed by `npx playwright test e2e/budget.spec.ts`.
The production build runs on localhost with a fresh Chromium context at each
width. The browser logs the largest contentful paint in milliseconds, the
largest layout shift session during startup, and decoded resource bytes.
These are unthrottled lab observations. They do not establish field percentiles
or a Lighthouse score.

The loading budget covers 390 and 1440 pixel viewports. It requires startup
CLS below 0.05, cover bytes under 32 KiB, fonts under 290 KiB and CSS under
155 KiB. Track LCP against 2 seconds on a consistent device and network.
Runner load makes a single timing sample unsuitable as a merge gate.

The cover is a local [room photograph](after-hours.md). Next Image preloads
the responsive cover and serves AVIF or WebP when supported. Article images
use the same component without the cover preload. Newsreader is preloaded,
and IBM Plex Sans loads on demand. The browser test also checks that the
homepage avoids fetching map geometry, Log code and the full search index.
No performance observer or test reporting ships to readers.
