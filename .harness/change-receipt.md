# Change receipt

```
OBJECTIVE:        Put the coming-soon experience on /clubs and restore /books browsing.
CHANGED:          components/ui/select.tsx; app/(main)/books/books-browser.tsx; PROGRESS.md
VERIFIED:         Not run. `pnpm` fails with `ERROR: SecItemCopyMatching failed -50`.
NOT VERIFIED:     Format, lint, typecheck, tests, build, and browser/responsive inspection.
DECISIONS:        Added a custom white dropdown panel with selected state, keyboard opening, and shared form integration.
RISKS:            Pre-existing unrelated working-tree changes were left untouched.
APPROVAL NEEDED:  None.
```
