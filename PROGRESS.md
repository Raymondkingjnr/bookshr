# Progress

Durable state for agents and humans. Keep it short; newest first in each section.

## Facts

- Scripts: `pnpm test` runs once (`vitest run`); `pnpm test:watch` is watch mode. `pnpm typecheck` = `next typegen && tsc --noEmit` (typegen creates the global `LayoutProps`/`PageProps` route types that `app/layout.tsx` uses, which a fresh checkout lacks). `pnpm format` = Prettier (printWidth 120, double quotes, semicolons, Tailwind class sorting).
- Most of the Supabase schema isn't versioned in the repo; `types/database.types.ts` is the main local record of it. From 2026-12-16 new schema changes go in `supabase/migrations/` (first one: `20261216100000_exchange_notifications.sql`, already applied to the remote project).
- `cacheComponents: true` in `next.config.ts`: dynamic reads need a `<Suspense>` boundary.
- Route protection lives in `PROTECTED_PREFIXES` in `lib/supabase/proxy.ts` (Next.js 16 `proxy.ts`, not `middleware.ts`).

## Decisions

- 2026-12-18 — Notification emails (Resend) hang off the `notifications` table: trigger `notifications_after_insert_email` (`email_notification`, SECURITY DEFINER) posts `exchange_requested` (owner), `exchange_accepted` / `exchange_declined` (requester) and `auction_won` (winner) to `https://bookshr.site/api/emails/notification` via `pg_net`, with a Bearer secret read from Vault (`notification_email_secret`). The route checks it against `NOTIFICATION_EMAIL_SECRET` and sends with `RESEND_API_KEY` (from `EMAIL_FROM`, default `Bookshr <notifications@contact.bookshr.site>`), idempotency key per notification. Email failures never block the underlying write. Only the deployed site receives these calls (not localhost); delivery responses are in `net._http_response`.
- 2026-12-18 — Auction notifications are also trigger-written: `bids_after_insert_notify` tells the owner about each bid; `books_after_winner_notify` fires when `close_ended_auctions` (pg_cron, every minute) sets `winner_id` and tells winner + owner. `notifications.exchange_id` is now nullable with a `book_id` column (one of the two required).
- 2026-12-16 — Notifications are written by a Postgres trigger on `exchanges` (`notify_exchange_change`, SECURITY DEFINER), not by the client, so every request/accept/reject path (including the auto-declines in `respond_to_exchange`) is covered. Clients can only read their own rows and set `read_at` (RLS + column grant). Live delivery uses Supabase Realtime on `public.notifications`.
- 2026-12-10 — Git initialised on `main` (no remote yet). Added Husky + lint-staged pre-commit, GitHub Actions CI, PR template (change-receipt sections) and Dependabot.
- 2026-12-18 — Removed Dependabot (`.github/dependabot.yml`); dependency updates are manual.
- 2026-12-10 — Added Prettier with `prettier-plugin-tailwindcss`; settings match the existing style (double quotes, semicolons, ~120-char lines). `.claude/`, `.agents/`, generated types and the lockfile are ignored.
- 2026-12-10 — `test` script changed from watch mode to `vitest run` so agents and CI don't hang.
- 2026-12-10 — Added an agent harness (AGENTS.md, CLAUDE.md, .harness/, harness-* skills). `bookshr-conventions` stays the authority for project conventions.

## Progress

### Done

- 2026-12-18 — Email notifications: `lib/email/notification-email.ts` (payload parsing + templates, HTML-escaped), `app/api/emails/notification/route.ts` (secret check, Resend send), tests in `__tests__/lib/notification-email.test.ts` and `__tests__/app/api/notification-email.test.ts`. Migration `20261218120000_notification_emails.sql` applied to remote (enables `pg_net`); no new advisor warnings. Needs the Vault secret plus env vars on the host before emails flow.
- 2026-12-18 — Bidding requires a WhatsApp number: signed-in readers without `phone_number` see an "Add WhatsApp number" prompt (link to /profile) instead of the bid form in `AuctionPanel`, matching the add-book rule. UI-only; the `bids` insert isn't checked in the database.
- 2026-12-18 — Swap returns: nothing ends a swap automatically when `due_at` passes (the only cron job is `close-ended-auctions`), so books stayed `on_exchange` forever. Either party can now "Mark as returned", which calls the existing `complete_exchange` RPC and frees both books. `ActiveSwap` (`features/exchanges/active-swap.tsx`) shows the due date or **Overdue** with a confirm step, under the profile book card and in the book page's swap panel; RLS only returns the swap to its two parties (`getActiveSwap`). The owner's accepted request card shows an Overdue badge. `isSwapOverdue` lives in `features/exchanges/rules.ts` so automocked API tests don't stub it. Profile status badges now use labels (incl. "On exchange").
- 2026-12-18 — Book page: the owner of an available auction that ended with no bids now sees Withdraw listing (with a note pointing to the profile's "Set new end time"); before, `AuctionPanel` rendered nothing for ended, unsold auctions. `OwnerActions` takes an optional `note`.
- 2026-12-18 — Profile book management: each card in "Your books" has Update / Delete buttons under it (stacked on mobile, side by side from `sm`). Delete opens a confirm dialog and only works for withdrawn books (`deleteBook` filters on `status = withdrawn`; FK error 23503 gets a plain message). Update opens a modal for title, author, description and cover; status can only go withdrawn → available (`updateBook` adds an `eq("status","withdrawn")` guard). Auctions that ended with no bids show "Ended with no bids · Set new end time" on the card, and the same end-time field appears in Update (`restartAuction` sends only `auction_ends_at`; the `books_guard` trigger rejects client writes to `auction_closed_at` and reopens the auction itself when the end time moves into the future). New shared `components/ui/dialog.tsx`; rules in `features/books/rules.ts`. Remote RLS (read 2026-12-18): owners may delete a book that isn't `on_exchange` and has no bids; `books_guard` also blocks restarting or withdrawing an auction once it has bids.
- 2026-12-18 — Auctions: owner of a sold auction sees "Won by …" with a WhatsApp button to the winner; winner sees "You won this auction". Bell shows bid placed / auction won / auction sold. Migration `20261218100000_auction_notifications.sql` applied to remote; types patched to match generated output (Supabase CLI not installed locally).
- 2026-12-16 — Notifications: header bell (signed-in only) with unread badge, panel listing swap requests received and accepted/rejected replies, mark one/all read, live updates + toast via Realtime. `features/notifications/` (api, hooks, notification-bell), `timeAgo` in `lib/format.ts`, migration in `supabase/migrations/`.
- 2026-12-16 — WhatsApp: phone required at email signup; book page links signed-in readers to the owner's WhatsApp (`whatsappUrl` in `lib/format.ts`, owner phone via `useProfile`); accepted swap requests show a WhatsApp button to the requester.
- Harness files generated (see `.harness/CHECKLIST.md` for gaps)

### In progress

- Add-book listings require a profile WhatsApp number; the responsive footer explains the requirement. Logo component uses the brand wordmark SVG assets.

### Blocked

-

### Next

- Work through the "Top 5 fixes" in `.harness/CHECKLIST.md`

## Lessons

<!-- Failures that should change future behaviour; promote repeat ones into AGENTS.md or a check -->

-
- 2026-12-17 — Added a centered clubs coming-soon progress bar; /books remains the browse route.

- 2026-12-17 — Replaced the generic native options popup with a custom styled shared dropdown for app selects.
