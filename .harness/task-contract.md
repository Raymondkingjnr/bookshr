objective: Put a polished, responsive coming-soon experience on /clubs and preserve the /books browse route.
scope:

- app/(main)/clubs/page.tsx
- app/(main)/books/page.tsx
- PROGRESS.md
  constraints:
- Use existing Bookshr tokens and local assets.
- Do not add packages, fabricated listings, or backend behavior.
  acceptance:
- /clubs explains the upcoming book clubs and provides a working route back home.
- /books retains the existing browse experience.
- Layout adapts from 375px through desktop widths.
  approval_required: []
  budget:
  max_attempts_per_failure: 3
  stop_and_report_when: same error twice with no new approach
