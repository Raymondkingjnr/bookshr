# Task contract

Copy this into the task description (or PROGRESS.md "In progress") before starting non-trivial work.

```yaml
objective: <one-sentence outcome>
scope:
  - <folders / features in scope>
constraints:
  - <what must not change>
acceptance:
  - <command that must pass, e.g. pnpm vitest run __tests__/app/books.test.tsx>
  - <flow or screenshot that proves it, e.g. add-book flow works at 375px and 1280px>
approval_required:
  - <deploy, migration, package install, …>
budget:
  max_attempts_per_failure: 3
  stop_and_report_when: same error twice with no new approach
```
