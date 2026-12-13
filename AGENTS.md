<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Repo-specific notes for agents

- Read `CLAUDE.md` first: the hard content lines there are enforced in code.
- The Log's storage goes through `LogRepository` (`src/lib/log-repo/`). Vault
  data access goes through `DbLogRepo`, built from the session's user id in a
  server action or server component; never query the Log tables (protocols,
  baselines, check_ins, outcomes) directly from a page or action.
- Schema changes: edit `src/db/schema.ts`, run `npx drizzle-kit generate`,
  commit the SQL and `drizzle/meta`. Unit tests apply those exact migrations.
- `next-size-adjust` meta in the HTML head is emitted by Next itself when
  `next/font` adjusts fallback metrics; it is not ours to remove.
