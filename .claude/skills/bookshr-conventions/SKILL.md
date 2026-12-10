---
name: bookshr-conventions
description: Project-specific engineering instructions for bookshr (Next.js, Tailwind CSS v4, Supabase, React Query, Sonner and lucide icon). Use when implementing or modifying UI, forms, styling, design tokens, authentication, access control, data fetching, mutations, or tests in this repository.
---

# Bookshr Engineering Skill

This skill defines the project-specific rules an AI coding agent must follow when working in the bookshr repository. Treat these instructions as the project's working conventions—not generic suggestions.

The goal is to make changes that are consistent with the existing architecture, visually coherent, secure, maintainable, and verified before they are reported as complete.

## 1. Working principles

### 1.1 Inspect before changing

Before implementing a task:

- Inspect the relevant page, feature, component, API, hook, type, and test files.
- Check whether the functionality or UI already exists before creating another implementation.
- Read the relevant project documentation when it exists and is applicable.
- Confirm the actual file paths, exports, dependencies, scripts, and existing patterns in the repository. Do not assume they exist just because this skill mentions them.
- Understand the existing flow before modifying it, including how data enters the UI, how mutations are performed, and how access is enforced.

Do not invent project files, APIs, database columns, dependencies, scripts, or capabilities. If an expected file or capability is missing, verify that it is genuinely missing before deciding how to proceed.

Do not create any demo data as all the data should be coming from supabase instead show the empty state

### 1.2 Ask when a decision is genuinely blocked

Do not guess about requirements that materially affect the implementation. Ask the user when an important detail is missing and cannot be established by inspecting the repository or existing project documentation—for example:

- The intended page, flow, or target component is unclear.
- Required fields, business rules, or expected behavior are unspecified.
- A change would require a new database schema, security policy, architectural pattern, or dependency and the intended direction is unclear.
- Two requirements conflict and there is no safe, established project convention to resolve them.

Do not interrupt the user with questions whose answers can be determined by inspecting the codebase. When a safe, established pattern already exists, follow it.

### 1.3 Make focused changes

- Implement the requested scope; avoid unrelated refactors.
- Prefer extending an existing pattern or component over introducing a competing pattern.
- Keep the change as small as reasonably possible without sacrificing correctness, accessibility, or maintainability.
- Do not leave dead code, unused imports, temporary debugging statements, or unfinished TODOs introduced by the change.
- Do not silently change existing behavior outside the requested scope.

## 2. Project architecture and documentation

This project uses Next.js, Tailwind CSS v4, Supabase, React Query (`@tanstack/react-query`), and Sonner. Verify the repository's current setup before relying on any specific implementation detail.

### 2.1 Respect existing boundaries

Use the project's established separation of concerns:

| Layer                                      | Responsibility                                                                              |
| ------------------------------------------ | ------------------------------------------------------------------------------------------- |
| UI components / pages                      | Render UI, compose components, handle user interaction, and consume hooks                   |
| Feature API functions (`api.ts`)           | Perform data operations; contain no React hooks                                             |
| Feature hooks (`hooks.ts`)                 | Wrap API functions with React Query, coordinate cache updates, and handle mutation feedback |
| Shared UI (`components/ui/`)               | Reusable, project-wide UI building blocks                                                   |
| Supabase clients (`lib/supabase/`)         | Use the appropriate client for client-side or server-side work                              |
| Database types (`types/database.types.ts`) | Shared generated/maintained database typing, when present                                   |

Do not bypass these boundaries without first checking the existing architecture and confirming a legitimate need.

### 2.2 Documentation must stay accurate

When project documentation exists:

- Consult the relevant document before making a change.
- Update documentation when a change affects architecture, conventions, feature behavior, APIs, data models, security/access rules, setup, testing, or documented project state.
- Remove or revise outdated statements when the implementation makes them false.
- Do not add documentation claims about files, scripts, dependencies, or capabilities that have not been verified.
- If a referenced document is unavailable, state that limitation rather than fabricating its contents.

## 3. Design system and styling

### 3.1 Design tokens are the source of truth

Project colors, font sizes, borders, and other shared design values are defined as CSS variables in `app/globals.css`, using the project's established naming convention.

Example:

```css
:root {
  --color-red-100: #fee2e2;
  --color-red-500: #ef4444;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --border-width-default: 1px;
  --radius-md: 0.5rem;
}

@theme inline {
  /* Map custom names Tailwind does not already provide. */
  --color-primary-600: var(--color-primary-600);
}
```

Follow these rules:

- Use existing tokens instead of hardcoding hex colors, font sizes, border widths, or equivalent design values inside components.
- If Tailwind already recognizes a token name, define its value in `:root`; do not add unnecessary `@theme` mappings.
- Custom names that need Tailwind utility generation must be mapped in `@theme inline`, according to the existing project setup.
- If a required token does not exist, add it in the appropriate place following the current token structure.
- Do not invent a token value when the design intent is unclear; ask or use an established value from the design system.
- Use the project's existing font: Supreme, configured as `--font-sans`. Do not introduce additional fonts unless the user explicitly approves a change.

### 3.2 Styling consistency

- Follow the existing Tailwind v4 and component styling conventions.
- Prefer existing design tokens and shared components over one-off styles.
- Avoid creating conflicting styles, duplicate token definitions, or unnecessary custom CSS.
- Keep layouts responsive and check relevant mobile and desktop behavior.
- Preserve the visual language of the surrounding screen: spacing, typography, color, border, radius, and interaction patterns.
- If the task is based on a supplied or generated design, treat that design as the reference, but adapt it to the project's components and tokens. Improve polish where needed without changing the requested intent.

## 3.3 Figma AI-generated designs: polish beyond the reference

Many UI references supplied to this project are generated with Figma AI. Treat these designs as a starting point for the intended layout, visual direction, content hierarchy, and feature requirements—not as a strict limit on the quality of the implementation.

The coding agent is expected to use sound UI/UX judgment to refine and elevate the design so the finished interface feels intentional, modern, complete, and production-ready.

### What may be improved

When implementing a generated design, assess and improve details such as:

- **Visual hierarchy:** Make headings, supporting text, primary actions, secondary actions, metadata, and content groups visually distinct and easy to scan.
- **Spacing and alignment:** Correct inconsistent spacing, awkward gaps, cramped layouts, misalignment, and uneven padding. Use a consistent spacing rhythm.
- **Typography:** Establish appropriate text sizes, weights, line heights, widths, and contrast. Avoid overly large text, long unbroken lines, or hierarchy that is difficult to read.
- **Surface and component styling:** Refine cards, panels, borders, dividers, radii, shadows, and backgrounds. Avoid excessive decoration or applying cards to everything.
- **Content quality:** Use clear, realistic interface copy and appropriately structured labels, helper text, metadata, and empty-state messaging. Do not add fabricated product facts, user data, or business claims.
- **Icons and visual details:** Use icons consistently and only where they clarify meaning or improve usability. Avoid arbitrary icon use, emoji decoration, and mismatched icon styles.
- **Interaction feedback:** Make interactive elements feel interactive with coherent hover, focus, active, selected, disabled, loading, and success/error states as appropriate.
- **Responsive behavior:** Make the design work well across desktop, tablet, and mobile. Reflow content intelligently rather than simply shrinking the desktop layout.
- **Accessibility:** Use semantic HTML, clear labels, keyboard accessibility, visible focus states, sensible contrast, and appropriate accessible names.
- **Micro-interactions and motion:** Add subtle, purposeful transitions or animation when they improve feedback or make the experience feel smoother. Avoid distracting motion, unnecessary animation, or effects that slow down interaction.
- **Completeness:** Generated designs may omit important states or details. Consider loading, empty, error, success, validation, and confirmation states where relevant to the feature.

### Preserve the intended design

Polish does not mean redesigning the feature arbitrarily.

- Preserve the reference's core layout, purpose, information architecture, brand direction, and intended user flow unless the user asks for a redesign.
- Do not introduce a new color palette, typography system, visual style, or major layout direction that conflicts with the reference or the existing project design system.
- Use the project's existing design tokens and shared components. Do not hardcode new styles just to imitate a generated screenshot.
- Add visual enhancements only when they serve hierarchy, usability, consistency, clarity, or quality.
- Do not add new functionality, content sections, actions, or business behavior simply because they might look good. If a meaningful product decision is required, ask the user.
- If the generated reference contains an obvious usability or responsive problem, fix it thoughtfully while keeping the original intent.

### UI quality bar

Do not settle for a literal, bare-bones translation of the generated design. Before considering UI work finished, ask:

> Does this look and behave like a polished, intentionally designed product interface—or merely like the first draft produced by a generator?

If it looks unfinished, improve it. Pay attention to the small details that distinguish high-quality interfaces from generic AI-generated UI: consistent spacing, balanced composition, readable hierarchy, restrained visual emphasis, clear states, purposeful interactions, and responsive layouts.

After implementation, inspect the rendered UI and refine the result. A design reference is not proof that the implementation is visually correct.

## 5. Reusable UI components

### 4.1 Shared components

Reusable UI components live in `components/ui/`. Inspect this directory before implementing a new control or pattern.

Known component conventions (verify current implementations before relying on them):

| Component             | Project-specific behavior                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`              | `variant: "primary" \| "secondary" \| "danger"`; supports `loading`, which disables it and displays “Loading…”; defaults to `type="button"` |
| `Input`               | Requires `label`; supports `error` and `required`; renders its label, required indicator, and field error                                   |
| `Textarea`            | Uses the same field conventions as `Input`                                                                                                  |
| `Field` (`field.tsx`) | Internal shared label, required-indicator, and error handling for form controls                                                             |

### 4.2 Component usage rules

- Use the shared components instead of raw `<button>`, `<input>`, or `<textarea>` in pages and feature UI.
- In forms, explicitly set `type="submit"` on the shared `Button` when it submits the form. Otherwise, rely on its default button type or explicitly set `type="button"` as appropriate.
- Before creating a component, search `components/ui/` and relevant feature folders for an existing solution.
- If a shared component is missing, create one only when needed and follow the existing component API, styling, and token conventions. Do not create a duplicate component for the same purpose.
- Prefer adding a well-designed prop or extending the existing component over copying its implementation.
- Keep shared components generic. Feature-specific business rules belong in feature components or feature logic, not in a global UI component.
- Use `Field` when building a new form control so label, required, and error behavior remain consistent.

## 6. Forms and validation

### 5.1 Required fields

For `Input` and `Textarea`:

- Pass `required` when the field is required.
- The component handles the required indicator and its required-field error behavior (including the field-level accessibility attributes) according to its implementation.
- Do not duplicate the required-field logic or render a second required error manually.

### 5.2 Field-level errors

- Use the component's `error` prop for validation messages such as invalid email or invalid format.
- Display field validation errors beside the relevant field using the shared field component.
- Field validation errors belong at the field level. Do not use a toast as a substitute for an inline field validation message.
- Do not show duplicate validation messages.

### 5.3 Form behavior

- Use appropriate form semantics and labels.
- Ensure keyboard users can navigate and submit forms.
- Prevent duplicate submissions while a request is pending by using the established loading/disabled behavior.
- Preserve user input when an error occurs unless the existing flow or requirement specifies otherwise.
- Validate data before submitting, and do not treat client-side validation as a replacement for server/database validation.

## 7. User feedback and notifications

Use Sonner (`toast` from `sonner`) for application feedback caused by API results and mutations.

```ts
import { toast } from "sonner";

toast.success("Book saved");
toast.error(error.message ?? "Something went wrong");
toast.info("Changes will sync shortly");
```

Rules:

- Do not use `alert()`.
- Do not introduce custom inline success/error banners for API results when the project uses toast feedback.
- Field validation errors remain under their fields; API and mutation feedback belongs in toasts.
- Handle success and failure at the mutation hook's `onSuccess` / `onError` when following the feature-hook pattern. Avoid scattering toast logic across UI components.
- Use useful, user-readable messages. Do not expose raw technical errors or sensitive data unnecessarily.
- The global `<Toaster />` and `QueryClientProvider` are mounted once in `app/providers.tsx`, wrapped by `app/layout.tsx` (verify current setup). Do not mount duplicate providers or toaster instances.

## 8. Data fetching and mutations

### 7.1 Feature structure

The established feature pattern separates API functions from React Query hooks:

```text
features/<feature>/
  api.ts      # Plain asynchronous data/API functions; no React
  hooks.ts    # React Query hooks that call api.ts
```

Use the actual existing feature directory structure if it differs; do not create folders solely to match this illustration.

### 7.2 API functions

API functions should:

- Perform the data operation (for example, Supabase queries) and contain no React hooks.
- Return the relevant data.
- Throw when the operation fails so React Query can handle the error state.
- Keep responsibilities focused and avoid mixing presentation concerns into API functions.

Example:

```ts
// features/books/api.ts
import { createClient } from "@/lib/supabase/client";

export async function getBooks() {
  const { data, error } = await createClient().from("books").select("*");

  if (error) throw error;
  return data;
}
```

Use the correct typed Supabase client for the context:

- `lib/supabase/client.ts` for client-side work.
- `lib/supabase/server.ts` for server-side work.

Use database types from `types/database.types.ts` when that file is the project's current source of database types.

### 7.3 React Query hooks

Components and pages consume feature hooks; they must not call `api.ts` functions or Supabase directly.

Example:

```ts
// features/books/hooks.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getBooks, createBook } from "./api";

export const bookKeys = {
  all: ["books"] as const,
};

export const useBooks = () =>
  useQuery({
    queryKey: bookKeys.all,
    queryFn: getBooks,
  });

export function useCreateBook() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: createBook,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bookKeys.all });
      toast.success("Book created");
    },
    onError: (error: Error) => toast.error(error.message),
  });
}
```

Rules:

- Define query keys centrally within the feature (for example, `<feature>Keys`) and reuse them. Avoid scattering duplicate query-key literals throughout the app.
- Invalidate or update the relevant cache after successful mutations so the UI stays in sync.
- Handle mutation success and failure consistently in the hook.
- Components should consume hook state (`isPending`, `isError`, `data`, etc.) and render the appropriate UI.
- API functions should throw errors rather than silently returning a successful-looking value.
- Do not add unnecessary fetching logic or duplicate requests when an existing hook already provides the needed data.

## 9. Authentication and authorization

### 8.1 Product access model

Bookshr supports public browsing while requiring sign-in for actions and private information.

| Signed-out visitors can                                                     | Signing in is required to                                                                                      |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Browse and search books, swap and auction listings                          | List a book (swap or auction), edit or withdraw it                                                             |
| Open book details, view the auction countdown, highest bid, and bid history | Request, accept, decline, cancel, or complete a swap                                                           |
| Browse book clubs and open a club page                                      | Place a bid                                                                                                    |
| View a club's finished books and member count                               | Join or leave a club; create, edit, or delete a club; confirm payments; remove members; add finished books     |
| —                                                                           | View personal contact details (phone, email, socials, member names); see swap requests; edit their own profile |

Treat this table as the documented access model. If a task requires changing it, confirm the intended behavior and update the relevant documentation and security enforcement.

### 8.2 Database security is authoritative

- Supabase Row Level Security (RLS) is the real security boundary. UI visibility is not authorization.
- The documented current policies allow `anon` to read `books`, `bids`, `book_clubs`, `club_members`, and `club_finished_books`; writes are blocked, as are reads of `profiles` and `exchanges`.
- Never weaken or bypass RLS to make a UI flow work.
- Do not expose private profile data, contact details, or restricted records to signed-out users.
- If a requested change appears to require a policy/schema/security change, inspect the existing policies and ask for approval before changing them unless the user explicitly requested that security change.
- Never rely solely on hiding, disabling, or conditionally rendering a button to protect a sensitive operation.

### 8.3 Signed-out action handling

- Keep action buttons visible to signed-out visitors when the access model calls for sign-in to act.
- Clicking an action such as “Request swap”, “Place bid”, “Join club”, “List a book”, or “Create a club” should route the visitor to `/login?next=<current path>` so they can return to the page after authentication.
- Do not hide the action or disable it without a clear explanation when the intended behavior is to prompt for authentication.
- Do not make an API call for an action that must first redirect a signed-out visitor to login.

### 8.4 Current-user access

The established pattern is:

- `features/auth/api.ts`: `getCurrentUser`, using `supabase.auth.getUser()`.
- `features/auth/hooks.ts`: `useCurrentUser`, using `authKeys.user`.

Verify these files and their current exports before use.

- Components should read auth state through the established hook; do not call `supabase.auth` directly in components.
- If the expected auth API or hook is missing, inspect the repository and documentation first. Ask before introducing a new auth pattern or creating duplicate auth infrastructure.

### 8.5 Server-side route protection

Pages that are action-only or contain private user data must be protected on the server using the established project approach.

The documented pattern includes:

- `lib/supabase/proxy.ts` and `PROTECTED_PREFIXES` for protected route prefixes.
- Server components for dynamic routes (for example, `/books/[id]/edit`) using `getClaims()` where required.

When adding a protected page, implement its protection in the same change. Verify the current proxy and server-auth implementation rather than assuming the example is unchanged.

### 8.6 Public pages and nullable data

- Public browsing pages must work for signed-out visitors.
- Private profile fields may be `null` for signed-out visitors because `profiles` is restricted.
- Handle nullable fields explicitly. Render an intentional fallback such as “Sign in to see who listed this” where appropriate.
- Never render `undefined`, crash because a profile is missing, or leak private fields to make the public UI appear complete.

### 8.7 Session expiry and mutation failures

- Mutations must fail cleanly when a session expires.
- API functions should throw; mutation hooks should handle the error and show feedback.
- Where the flow requires it, the UI should provide a login path.
- Do not add redundant auth checks before every mutation if the existing session, RLS, API error, and UI flow already handle the case.

## 10. Testing requirements

A change is not complete until it has been tested to the extent supported by the project.

### 9.1 Test location and organization

Tests live in `__tests__/` and mirror the source structure, according to the established setup:

```text
components/ui/button.tsx  -> __tests__/components/ui.test.tsx
features/books/hooks.ts   -> __tests__/features/books.test.tsx
app/books/page.tsx       -> __tests__/app/books.test.tsx
```

Verify the actual test organization before adding tests; follow existing patterns where they differ.

### 9.2 Test behavior, not snapshots

- Do not use `toMatchSnapshot` or `toMatchInlineSnapshot`.
- Do not commit snapshot files (`.snap`).
- Assert on user-visible content, interaction, and outcomes.
- Test behavior that matters: required-field errors, loading/disabled states, success/error feedback, returned data, navigation, and permission-dependent behavior.

### 9.3 React Query test setup

When testing React Query features:

- Mock the feature API layer, not React Query itself.
- Use a fresh `QueryClient` for each test.
- Disable retries in the test client to avoid slow or unpredictable failures.
- Render the component/hook within a `QueryClientProvider`.
- Mock Sonner's `toast` when asserting feedback.

Example configuration:

```ts
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});
```

Example API mock:

```ts
vi.mock("@/features/books/api");
```

### 9.4 Authentication tests

For every new or changed action that depends on authentication, test both states:

**Signed out:**

- The action routes to `/login?next=<current path>`.
- No protected API call is made.

**Signed in:**

- The expected API function is called.
- The resulting UI and feedback are correct.

Mock the auth API to control signed-in and signed-out states, following the existing test conventions.

### 9.5 Run the tests

The documented command is:

```bash
pnpm vitest run
```

The project test setup is documented as:

- `vitest.config.mts` uses jsdom.
- `__tests__/setup.ts` handles automatic cleanup.
- Vitest globals are disabled, so import `describe`, `it`, `expect`, and `vi` from `vitest`.

Verify these details against the repository before relying on them.

Before reporting completion:

1. Run the relevant tests.
2. Run the full test suite when practical, using the project's verified test command.
3. Report the actual result—pass/fail counts and any failures.
4. If tests cannot be run, say why. Never claim they passed without executing them.

## 11. UI and interaction verification

When a change affects the UI:

- Verify the rendered result, not just the source code.
- Check the affected screen's important states: normal, loading, empty, error, and success where applicable.
- Verify the primary interactions, form submission, navigation, and disabled/loading behavior.
- Check responsive behavior at relevant screen sizes.
- Use the project's available screenshot or browser-verification workflow if one is configured and accessible.
- If visual verification is unavailable, state that limitation clearly; do not claim to have inspected a screenshot.

## 12. Completion checklist

Before reporting a task as complete, review the following applicable items:

- [ ] I inspected the relevant existing code and followed the established patterns.
- [ ] I kept the implementation within the requested scope.
- [ ] I reused existing UI components and design tokens where applicable.
- [ ] I kept UI, API functions, hooks, and business logic in their intended boundaries.
- [ ] I handled loading, empty, error, and success states where applicable.
- [ ] I respected authentication, authorization, RLS, and privacy requirements.
- [ ] I added or updated tests for the behavior changed.
- [ ] I ran the tests and reported their actual results.
- [ ] I verified UI behavior and responsiveness where applicable.
- [ ] I updated relevant documentation and removed obsolete statements where applicable.
- [ ] I did not leave debugging code, unused code, or unrequested changes.

## 13. Reporting work

When summarizing completed work, be concise but specific. Include:

- What changed and which key files were affected.
- Important implementation or behavior decisions.
- Tests run and their actual results.
- Any verification not performed, blockers, or remaining work.

Do not report a task as fully complete if required tests or verification remain undone. Distinguish completed implementation from unverified work.

### UI Surface and Container Styling

- **Do not use plain white backgrounds for banners, cards, panels, or content containers by default.** Avoid generic dashboard-style designs where every section is placed inside a white card.
- Prefer transparent, subtly tinted, or theme-aware surface backgrounds that complement the application's existing color palette.
- Use soft, diffused shadows to create depth and separation between elements.
- If a border is necessary, use a very faint, low-contrast border that is barely noticeable. Avoid prominent outlines or harsh borders.
- Do not rely on shadows alone to create visual hierarchy. Use appropriate spacing, typography, background variations, and subtle elevation.
- Maintain a clean, modern, premium appearance without excessive shadows, borders, or unnecessary nested cards.
- Follow the existing design system and theme tokens. Do not introduce arbitrary background colors that conflict with the application's visual identity.

**Design preference:** Containers should feel lightweight, subtle, and integrated into the page rather than looking like separate white boxes floating on top of it.

## 14. For more Frontend designs use the skill in this directory: [Frontend designs skill]

-- .agents/skills/frontend-designs/SKILL.md
