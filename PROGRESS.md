# Progress

Durable state for agents and humans. Keep it short; newest first in each section.

## Facts

- Scripts: `pnpm test` runs once (`vitest run`); `pnpm test:watch` is watch mode. `pnpm typecheck` = `next typegen && tsc --noEmit` (typegen creates the global `LayoutProps`/`PageProps` route types that `app/layout.tsx` uses, which a fresh checkout lacks). `pnpm format` = Prettier (printWidth 120, double quotes, semicolons, Tailwind class sorting).
- The Supabase schema isn't versioned in the repo (`supabase/` holds only CLI link metadata); `types/database.types.ts` is the only local record of it.
- `cacheComponents: true` in `next.config.ts`: dynamic reads need a `<Suspense>` boundary.
- Route protection lives in `PROTECTED_PREFIXES` in `lib/supabase/proxy.ts` (Next.js 16 `proxy.ts`, not `middleware.ts`).

## Decisions

- 2026-12-10 — Git initialised on `main` (no remote yet). Added Husky + lint-staged pre-commit, GitHub Actions CI, PR template (change-receipt sections) and Dependabot.
- 2026-12-10 — Added Prettier with `prettier-plugin-tailwindcss`; settings match the existing style (double quotes, semicolons, ~120-char lines). `.claude/`, `.agents/`, generated types and the lockfile are ignored.
- 2026-12-10 — `test` script changed from watch mode to `vitest run` so agents and CI don't hang.
- 2026-12-10 — Added an agent harness (AGENTS.md, CLAUDE.md, .harness/, harness-* skills). `bookshr-conventions` stays the authority for project conventions.

## Progress

### Done

- Harness files generated (see `.harness/CHECKLIST.md` for gaps)

### In progress

-

### Blocked

-

### Next

- Work through the "Top 5 fixes" in `.harness/CHECKLIST.md`

## Lessons

<!-- Failures that should change future behaviour; promote repeat ones into AGENTS.md or a check -->

-
