# Spec: Frontend UI/UX Alignment with `ui-context.md`

Read `context/AGENTS.md` before starting

## Goal

Bring `apps/frontend` into full compliance with `ui-context.md`: audit every existing page and component, replace any component not built on ShadCN/Radix primitives (including the sidebar), remove hardcoded/arbitrary colors and fonts, and re-theme the entire app using the new design tokens — with a working light/dark toggle — so the product reads as one clean, professional SaaS system instead of a mix of ad-hoc styles.

---

## Design

### 1. Token architecture
- `ui-context.md` becomes the single source of truth. All colors, type scale, radii, shadows, and gradients are implemented as CSS variables in `globals.css`, scoped under `:root` (light) and `.dark` (dark), and exposed to Tailwind via `tailwind.config.ts` (`hsl(var(--token))` pattern or direct hex vars — see Implementation §1).
- No component may use a raw Tailwind color class (`bg-blue-500`, `text-gray-700`, etc.) or an inline hex value. Every color reference goes through a token (`bg-accent-primary`, `text-text-secondary`, etc.).
- Same rule for radius (`rounded-radius-md`, not `rounded-lg`) and shadow (`shadow-shadow-md`, not ad-hoc `shadow-[...]`).

### 2. Typography
- `Poppins` (headings/display) and `Nunito Sans` (body/UI) loaded via `next/font/google`, applied as CSS variables (`--font-display`, `--font-primary`) and wired into Tailwind's `fontFamily`.
- `JetBrains Mono` retained for transcript timestamps, logs, and AI raw-output display (`--font-mono`).
- Any component currently using `Inter`, system fonts, or another typeface is switched over. Heading elements map to `heading-01…05` scale, body text to `body-01…04`, per the mapping table already documented in `ui-context.md` §3.

### 3. Component strategy — ShadCN as the only primitive layer
- Full audit of `apps/frontend/components` (or wherever UI lives) against ShadCN's component set. For every custom-built primitive that duplicates a ShadCN component (buttons, inputs, selects, dialogs, dropdowns, tabs, tooltips, avatars, badges, cards, skeletons, toasts), **delete the custom version and replace it with the ShadCN component**, themed via the CSS variables from §1.
- **Sidebar**: rebuilt using ShadCN's `Sidebar` component (`sidebar`, `sidebar-provider`, `sidebar-trigger`, etc. from the ShadCN blocks registry), configured for: collapsible, icon-only collapsed state, max 6–7 primary nav items (Meetings, Tasks, Insights, Notifications, Settings), matching the "Sidebar (Navigation Layer)" rules in `ui-context.md`.
- **AI Context Panel**: implemented as a ShadCN `Sheet` (right-side drawer), collapsible, auto-triggerable after processing completes, styled with `ai-accent-*` tokens and `shadow-ai`.
- Anything genuinely domain-specific (no ShadCN equivalent — `MeetingCard`, `TranscriptViewer`, `TaskExtractorPanel`, `AIInsightDrawer`) stays custom but is composed from ShadCN primitives internally (e.g. `MeetingCard` is a styled ShadCN `Card`), per the "Feature Component Rule" already in `ui-context.md`.

### 4. Layout shell
Rebuilt (or refactored, if it already roughly matches) to the "Command Center Layout Pattern":
```
┌──────────────────────────────────────────┐
│ Top Navigation (search, new meeting, user)│
├───────────────┬──────────────────────────┤
│ Sidebar       │ Main Workspace           │
│ (collapsible) │ (per-page content)       │
├───────────────┴──────────────────────────┤
│ Contextual AI Panel (Sheet, collapsible) │
└──────────────────────────────────────────┘
```
- Desktop-first; tablet collapses the sidebar to icon-only; mobile becomes single-column with the sidebar moved into a `Sheet`-based drawer nav.
- Meeting Detail page uses the "Meeting Timeline Split View" (Transcript stream 60% left / Timeline mini-map + AI extraction panel right), matching `ui-context.md` §3.

### 5. Dark mode
- Implemented with `next-themes`, class-based strategy (`.dark` on `html`), system-preference default, user override persisted.
- Toggle lives in the Top Navigation bar (sun/moon icon button, ShadCN `DropdownMenu` or simple toggle button using Lucide `Sun`/`Moon` icons).
- Every token in `ui-context.md`'s dark-mode table must resolve correctly — no component may look correct only in light mode.

### 6. Transcript UI & AI content styling
- Segment cards, timestamp styling, active playback highlighting, and search-match highlighting implemented exactly per `ui-context.md` §8 (classes, transition timings, `scrollIntoView` behavior all specified there already — no deviation).
- AI-generated content (summaries, extracted tasks, confidence scores) always visually distinct: soft `ai-accent-soft` background or `border-l-accent-primary`, subtle `shadow-ai` glow, collapsible details, confidence indicator that is present but not dominant.

---

## Implementation

### 1. Design tokens & Tailwind setup
- [ ] Add CSS variables for every token in `ui-context.md` §1, §2, §4, §5, §7 to `app/globals.css` under `:root` and `.dark`.
- [ ] Extend `tailwind.config.ts`: `colors`, `borderRadius`, `boxShadow`, `backgroundImage` (gradients), `fontFamily` all pull from the CSS variables — no hardcoded hex in the config.
- [ ] Add `next/font/google` config for Poppins (weights 500/600/700) and Nunito Sans (weights 400/700), export as CSS variables, apply on `<html>`/`<body>` in `app/layout.tsx`.
- [ ] Add a `fontSize`/`lineHeight` scale in Tailwind config matching `heading-01…05` / `body-01…04` exactly (size, line-height, weight).

### 2. ShadCN audit & setup
- [ ] Confirm/init ShadCN (`npx shadcn@latest init`) if not already configured; verify `components.json` points at the token-based Tailwind config from step 1.
- [ ] Inventory every existing component in `apps/frontend`. For each, classify as: (a) has a direct ShadCN equivalent → replace, (b) domain-specific → keep, rebuild internals on ShadCN primitives, (c) truly custom with no ShadCN overlap (e.g. transcript timeline) → keep, re-theme with tokens.
- [ ] Add needed ShadCN components: `button`, `input`, `select`, `dialog`, `sheet`, `dropdown-menu`, `tabs`, `tooltip`, `avatar`, `badge`, `card`, `skeleton`, `sonner` (toast), `sidebar`, `separator`, `scroll-area`.
- [ ] Delete the old custom implementations once their ShadCN replacement is verified in place (no dead code left behind).

### 3. Sidebar rebuild
- [ ] Replace current sidebar with ShadCN `Sidebar` block: `SidebarProvider`, `Sidebar`, `SidebarHeader`, `SidebarContent`, `SidebarMenu`, `SidebarTrigger`.
- [ ] Wire the 5 nav items (Meetings, Tasks, Insights, Notifications, Settings) with Lucide icons, active-state styling via `accent-soft`/`accent-primary` tokens.
- [ ] Icon-only collapsed mode; collapse state persisted (cookie or localStorage, per ShadCN's own pattern).

### 4. Theme provider & dark mode toggle
- [ ] Install and wire `next-themes`: `ThemeProvider` wrapping the app in `app/layout.tsx`, `attribute="class"`, `defaultTheme="system"`, `enableSystem`.
- [ ] Build `ThemeToggle` component (Lucide `Sun`/`Moon`, animated swap) placed in Top Navigation.
- [ ] Verify no flash-of-unstyled-theme on load (standard `next-themes` suppressHydrationWarning handling).

### 5. Layout shell
- [ ] Build/refactor `app/(dashboard)/layout.tsx` (or equivalent route group) to the Top Nav + Sidebar + Main Workspace + AI Panel structure.
- [ ] Top Nav: global search input (ShadCN `Input` + `Command`/`CommandDialog` for the search palette), "New Meeting" button (`Button` with `gradient-primary`), user menu (`DropdownMenu` + `Avatar`), system status indicator.
- [ ] AI Context Panel as a `Sheet`, triggered manually via icon button and auto-opened after AI processing completes (hook into whatever event/state signals processing done).
- [ ] Responsive breakpoints: verify tablet (sidebar icon-only) and mobile (sidebar → `Sheet` drawer, single column) per §6 of `ui-context.md`.

### 6. Page-by-page pass
For each existing page/route, audit against tokens and replace non-conforming components:
- [ ] Meetings list / dashboard
- [ ] Meeting detail (Transcript Stream + Timeline mini-map + AI Extraction Panel split view)
- [ ] Tasks (list + status tracking, using `success`/`warning`/`error`/`info` tokens for status)
- [ ] Insights
- [ ] Notifications
- [ ] Settings (appearance, notifications, meeting, AI preferences — appearance tab hosts the theme toggle too)
- [ ] Auth pages (login/logout) if styled separately from the dashboard shell

### 7. Transcript UI standards
- [ ] Segment cards: implement exact classes from `ui-context.md` §8 (`bg-surface-1`/`bg-accent-soft/60`, `border-l-2`, `rounded-r-xl`, `transition-colors duration-200`, `group`).
- [ ] Timestamps: `font-mono`, `text-accent-primary`, `hover:bg-accent-soft`, `rounded-md`, focus ring, `MM:SS`/`HH:MM:SS` formatting logic.
- [ ] Active playback: single active segment, auto-scroll via `scrollIntoView({behavior:"smooth", block:"center"})`.
- [ ] Search: `<mark>` highlighting with `bg-accent-primary/20 text-text-primary rounded-sm px-0.5`, match counter, next/prev navigation, clear button.

### 8. Cleanup
- [ ] Remove any leftover blue-dominant/old color references, old font imports (Inter, Sora if unused elsewhere), unused CSS files outside `globals.css`.
- [ ] Run a repo-wide search for arbitrary Tailwind color/radius/shadow utilities (`bg-[#`, `text-[#`, `rounded-[`, `shadow-[`) and eliminate any that aren't token-backed.
- [ ] Confirm `/components/ui`, `/components/layout`, `/components/features` atomic structure from `ui-context.md` §"Atomic Structure" is respected — no orphaned components outside this structure.

---

## Dependencies

To install in `apps/frontend`:
- `next-themes` — light/dark mode
- `lucide-react` — icon set (already specified as primary icon library)
- `class-variance-authority`, `clsx`, `tailwind-merge` — required by ShadCN component variants (installed automatically by `shadcn` CLI if missing)
- `tailwindcss-animate` — ShadCN component transitions (Sheet, Dialog, Dropdown, etc.)
- `@radix-ui/*` primitives — pulled in automatically per ShadCN component as it's added via the CLI, not installed manually
- ShadCN components added via `npx shadcn@latest add <component>` (not an npm package — generates local files in `components/ui`)
- Fonts (Poppins, Nunito Sans, JetBrains Mono) via `next/font/google` — no separate package needed

No changes required on the Django/backend side — this is frontend-only.

---

## Verification Checklist

- [ ] Every color used anywhere in `apps/frontend` traces back to a token defined in `ui-context.md` — zero raw hex/Tailwind default colors in component code.
- [ ] Light and dark mode both render correctly on every page; toggling is instant with no flash or broken contrast.
- [ ] All headings use Poppins at the correct `heading-01…05` size/weight/line-height; all body text uses Nunito Sans at the correct `body-01…04` size/weight/line-height.
- [ ] Sidebar is the ShadCN `Sidebar` component: collapsible, icon-only mode works, max 7 nav items, active state uses accent tokens.
- [ ] No custom-built component exists where a ShadCN equivalent was available (button, input, dialog, dropdown, tabs, tooltip, avatar, badge, card, skeleton, toast all confirmed as ShadCN).
- [ ] AI Context Panel is a collapsible `Sheet`, auto-triggers post-processing, uses `ai-accent-*` tokens and `shadow-ai`.
- [ ] Meeting Detail page implements the Transcript Stream (60%) / Timeline + AI Extraction split view.
- [ ] Transcript segment cards, timestamps, active-playback highlighting, and search highlighting match `ui-context.md` §8 exactly (classes, transitions, scroll behavior).
- [ ] Border radius and shadow usage everywhere maps to the defined scale (`radius-sm…xl`/`full`, `shadow-sm…lg`, `shadow-ai`) — no one-off values.
- [ ] Responsive behavior verified at desktop, tablet (sidebar collapses), and mobile (sidebar → drawer, single column) breakpoints.
- [ ] Focus states are visible on every interactive element (keyboard nav check), motion is subtle (150–220ms) and non-decorative, no bounce/excess animation.
- [ ] Old design remnants (Inter/Sora fonts, old blue accent colors, custom non-ShadCN primitives) fully removed from the codebase — confirmed via repo-wide search, not just visually.
- [ ] `/components` folder follows the `/ui`, `/layout`, `/features` atomic structure with no orphaned or duplicated components.
