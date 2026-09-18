# Spec: Dashboard Page Redesign

## Goal

Rebuild the Dashboard page's layout and widgets to match the visual structure of the reference design (sidebar + top bar + stat cards + analytics/list widgets), with every widget mapped to real EchoTask data (meetings, tasks, AI insights) instead of the reference's generic project-management content — using the tokens already established in `ui-context.md` and respecting the system invariants in `architecture.md` (no standalone task creation, etc.). The sidebar and top navigation bar specifically must match `dashboard.webp` exactly: non-collapsible, rounded, no divider line against the main content.

---

## Design

### 1. Colors used in this spec (from `ui-context.md`)

| Token | Hex | Used for |
| --- | --- | --- |
| `accent-primary` | `#8976FD` (Crocus Purple) | Primary CTA ("New Meeting"), active nav item, ring chart accent |
| `accent-hover` | `#6E58E8` | Button/CTA hover |
| `accent-soft` | `#EDE9FE` | Card icon badges, chart highlight bars |
| `success` | `#27AE60` | Completed status, positive trend indicators |
| `warning` | `#E2B93B` | Pending / in-progress status |
| `info` | `#2F80ED` | Open status, informational badges |
| `error` | `#EB5757` | Overdue items, recording-active indicator |
| `text-primary` | `#332C5C` | Headings, primary numbers on stat cards |
| `text-secondary` | `#5E587A` | Subtext, trend labels, metadata |
| `bg-primary` | `#FFFFFF` | Page background |
| `bg-secondary` | `#F3F1FE` | Sidebar background |
| `surface-1` | `#FFFFFF` | Cards |
| `surface-2` | `#EDE9FE` | Elevated widgets, chart track background |
| `border-primary` | `#E4E0FA` | Card borders |
| `gradient-primary` | `#8976FD → #C06EF3` | Primary button, progress ring active arc |
| Dark-mode `bg-primary` | `#1E1B2E` | Live Recording card (always-dark, per Design §7) |
| Dark-mode `text-primary` | `#F5F3FF` | Live Recording card text |

### 2. Layout structure
Same shell as the token-alignment spec (Sidebar + Top Nav + Main Workspace), with the Dashboard as the Main Workspace content for the home route:

```
┌──────────────────────────────────────────────────┐
│ Sidebar │ Top bar: search · notifications · user │
│         ├─────────────────────────────────────────┤
│         │ Page header: title, subtitle, actions   │
│         ├─────────────────────────────────────────┤
│         │ Stat cards row (4-up)                   │
│         ├───────────────────┬─────────────────────┤
│         │ Meeting Activity  │ Upcoming Meeting     │
│         │ chart             │ Recent Tasks         │
│         ├───────────────────┼─────────────────────┤
│         │ Team Activity     │ Task Completion ring │
│         │                   │ Live Recording card  │
└─────────┴───────────────────┴─────────────────────┘
```

### 3. Sidebar
- Reuses the ShadCN `Sidebar` primitive from the token-alignment spec, but **non-collapsible** — this overrides that spec's icon-only collapse behavior for the sidebar specifically. No collapse toggle, no icon-only state; it always renders full-width and expanded, matching `dashboard.webp`.
- No divider/border line between the sidebar and the main content area — the sidebar sits as its own rounded panel instead of a bordered column.
- Sidebar corner radius bumped up to `radius-lg` (`16px`) — reads as a rounded floating panel, not a hard-edged sidebar, matching `dashboard.webp`.
- Sidebar width increased slightly from the original token-alignment sizing — match the sidebar-to-content proportions shown in `dashboard.webp`.
- One addition: a **Dashboard** item is added at the top of the nav list (the reference's home/overview page didn't exist as a distinct destination in the original 5-item list). Updated nav order: **Dashboard, Meetings, Tasks, Insights, Notifications, Settings** — 6 items, still within the "max 6–7 primary items" rule.
- No **Calendar** or **Team** nav items — EchoTask has no standalone calendar view (Google Calendar is an integration, not a page) or team-management page in scope, so these aren't added.
- The reference's "Download our Mobile App" promo card at the sidebar bottom is **dropped** — EchoTask has no mobile app to promote.

### 4. Top bar
- Rebuilt to match `dashboard.webp` exactly — same layout, spacing, and element order.
- Search input with `⌘K` (or `⌘F`) shortcut hint — searches meetings and tasks (Search & History feature). Placeholder: `"Search meetings, tasks..."`.
- Notification bell (unread-count badge), linking to the Notifications page.
- User avatar + name + email, opening the existing account/user dropdown.
- The reference's mail icon is **dropped** — EchoTask has no messaging/inbox feature (explicitly out of scope).
- Same rounding/spacing treatment as the sidebar — no hard divider line beneath the top bar; it should read as part of the same rounded shell.

### 5. Page header
- Title: **"Dashboard"**.
- Subtitle: **"Track your meetings, tasks, and AI insights at a glance."**
- Primary button: **"New Meeting"** — `gradient-primary`, `radius-md`, opens the meeting creation/upload flow.
- Secondary button: **"Sync Calendar"** — outline style (`border-border-primary`, `text-text-primary`), triggers/links to the Google Calendar integration (already in the architecture as `integrations` app).

### 6. Stat cards (4-up row)
Real, per-user computed metrics — not marketing numbers, so this is a legitimate use of live data (unlike the landing page's fabricated global stats):

| Card | Value shown | Trend note |
| --- | --- | --- |
| Total Meetings | count of all the user's meetings | "+N from last month" |
| Tasks Extracted | count of AI-generated tasks (all-time) | "+N from last month" |
| Open Tasks | count of tasks with status `open`/`in progress` | "N due this week" |
| Pending Review | count of AI-generated items awaiting approve/edit/reject | "Needs your attention" (only shown if > 0) |

Each card: ShadCN `Card` component (`CardHeader`, `CardContent`), `surface-1` background, `border-primary` border, `radius-md`, small icon badge top-right in `accent-soft` background with `accent-primary` icon, number in `heading-05` scale, label in `body-03`, trend note in `body-04`/`text-secondary`.

### 7. Widgets

Every widget below is a ShadCN `Card` at its root (consistent with the token-alignment spec's rule that ShadCN is the only primitive layer) — no bespoke `<div>`-based card shells.

**Meeting Activity (replaces "Project Analytics")**
- ShadCN `Card` wrapping a `recharts` bar chart, days of week on the x-axis, meeting count per day on the y-axis.
- Bars use `accent-primary`/`accent-soft` (active day highlighted in `accent-primary`, others in `accent-soft`), rounded bar caps to match the reference's pill-shaped bars, using `radius-full` on the bar ends.
- Optional tooltip on the highlighted day (ShadCN/`recharts` `Tooltip` component) showing meeting count, matching the reference's floating "74%"-style callout.

**Upcoming Meeting (replaces "Reminders")**
- ShadCN `Card` showing the next scheduled meeting's title and time.
- CTA: **"Join Meeting"** — ShadCN `Button` (`accent-primary` filled). If no upcoming meeting exists, show an empty state: "No upcoming meetings" + a `Button` (variant `outline`) for the "New Meeting" action.

**Recent Tasks (replaces "Project" list)**
- ShadCN `Card` containing a list of recently extracted tasks: icon, title, due date, each row optionally using ShadCN `Separator` between items.
- The reference's "+ New" quick-add is a ShadCN `Button` (`size="sm"`) **repointed to "New Meeting"** rather than a direct task-add — per `architecture.md` §7, tasks can only originate from a meeting, so there is no standalone "add task" action anywhere in the product.

**Team Activity (replaces "Team Collaboration")**
- ShadCN `Card` containing a list of assigned users, each row using ShadCN `Avatar` (image + fallback initials), name, the task they're working on, and a ShadCN `Badge` for status.
- Badge colors (via `Badge` `variant`/custom class mapped to tokens): `info` (Open), `warning` (In Progress), `success` (Completed) — matching the task status system in `project-overview.md` §4.4.
- The reference's "+ Add Member" button is **dropped** — team/participant management isn't a stated dashboard feature; this widget is read-only activity, not a place to manage membership.

**Task Completion (replaces "Project Progress")**
- ShadCN `Card` wrapping a `recharts` `RadialBarChart` (or an SVG-based ring if simpler), wired to real completed/total task counts.
- Active arc: `gradient-primary`. Track: `surface-2`. Center label: percentage in `heading-04`, "Tasks completed" in `body-04`.
- Legend below: Open (`info`), In Progress (`warning`), Completed (`success`) — small colored dot + label, matching the reference's legend row.

**Live Recording (replaces "Time Tracker")**
- ShadCN `Card`, repurposed per your direction to show live recording status instead of a generic timer.
- **Always-dark card** regardless of the app's light/dark theme (a deliberate "spotlight" treatment, same pattern the reference uses) — dark-mode tokens: `bg-primary` (`#1E1B2E`), text in `#F5F3FF`.
- **Active state**: recording duration counting up (`font-mono` for the timer digits), a pulsing `error` (`#EB5757`) dot indicating "live", Pause and Stop controls as ShadCN `Button` (`size="icon"`, `variant="secondary"`/`"destructive"`).
- **Idle state** (no meeting currently recording): "No active recording" message + a "Start Recording" ShadCN `Button` (`accent-primary`) that kicks off the live meeting recording flow.

---

## Implementation

### 1. Sidebar update
- [x] **Remove collapsible behavior**: delete the `SidebarTrigger`/collapse toggle and the icon-only collapsed state from the ShadCN `Sidebar` implementation. Sidebar is always full-width, always expanded — this supersedes the collapsible behavior specified in the token-alignment spec.
- [x] Remove the divider/border line between the sidebar and main content.
- [x] Apply `radius-lg` to the sidebar's corners so it renders as a rounded floating panel per `dashboard.webp`.
- [x] Increase sidebar width to match the proportions in `dashboard.webp`.
- [x] Add **Dashboard** as the first nav item, routing to `/dashboard` (or your app's home route).
- [x] Remove the mobile-app promo card from the sidebar bottom, if a stub for it exists.
- [x] Confirm nav item count stays within the 6–7 item rule (now 6: Dashboard, Meetings, Tasks, Insights, Notifications, Settings).

### 2. Top bar
- [x] Rebuild layout, spacing, and element order to match `dashboard.webp` exactly.
- [x] Add/confirm the search input with keyboard shortcut hint, wired to the existing meeting/task search (ShadCN `Command`/`CommandDialog` if using a command-palette style search, or a plain `Input` if a simpler inline search is preferred).
- [x] Confirm notification bell links to `/notifications` and shows an unread-count badge.
- [x] Remove any mail/inbox icon if one currently exists in the top bar.
- [x] Remove any divider line beneath the top bar, consistent with the sidebar's borderless treatment.

### 3. Page header
- [ ] Add title + subtitle text block.
- [ ] Add "New Meeting" primary button (ShadCN `Button`, `gradient-primary`) and "Sync Calendar" secondary button (ShadCN `Button` `variant="outline"`), each wired to their respective flows.

### 4. Stat cards
- [ ] Build a reusable `StatCard` component wrapping ShadCN `Card` (icon, value, label, trend note) per Design §6.
- [ ] Wire each card to its real backend value (meeting count, task count, open task count, pending-review count) — no hardcoded placeholder numbers in the shipped version.
- [ ] "Pending Review" card only renders/highlights when its count is > 0.

### 5. Meeting Activity chart
- [ ] Build with `recharts` (already an available charting library) inside a ShadCN `Card`, bar chart, 7 days on x-axis.
- [ ] Style bars with `accent-primary`/`accent-soft`, `radius-full` bar caps.
- [ ] Wire to real per-day meeting counts for the current week.

### 6. Upcoming Meeting card
- [ ] Query the next scheduled meeting (from Google Calendar sync or internally scheduled meetings).
- [ ] Build both the populated and empty states using ShadCN `Card` + `Button`.

### 7. Recent Tasks list
- [ ] List the N most recent AI-extracted tasks with title + due date, inside a ShadCN `Card` (ShadCN `Separator` between rows).
- [ ] Point the header action button (ShadCN `Button`) at the "New Meeting" flow, not a task-creation form (none exists — see Design §7).

### 8. Team Activity list
- [ ] List currently-assigned users (ShadCN `Avatar` + `Badge` per row) with their active task and status badge.
- [ ] Do not add a member-management action here — read-only widget.

### 9. Task Completion ring
- [ ] Build with `recharts`' `RadialBarChart` (or an SVG-based ring if simpler) inside a ShadCN `Card`, wired to real completed/total task counts.
- [ ] Add the 3-item legend below the ring.

### 10. Live Recording card
- [ ] Build as its own component wrapping a ShadCN `Card`, with two states (active/idle) per Design §7.
- [ ] Hard-code this card's colors to the dark-mode token values regardless of the app's current theme (don't let it flip light in light mode).
- [ ] Wire Pause/Stop controls (ShadCN `Button`, `size="icon"`) to the actual recording pipeline (Celery/audio capture flow described in `architecture.md` §6).

### 11. Cleanup
- [ ] Remove any leftover generic "Project"-oriented dashboard copy/components from the current implementation once replaced.
- [ ] Confirm every card/list/button/badge/avatar on the page is a ShadCN component (or composed from ShadCN primitives) — no bespoke, non-ShadCN equivalents left in place.
- [ ] Confirm no raw hex values, default Tailwind colors, or arbitrary radius/shadow values were introduced — everything traces to `ui-context.md` tokens (same rule as the other two specs).

---

## Dependencies

- `recharts` — already listed as an available charting library; used for the Meeting Activity bar chart and the Task Completion radial/ring chart.
- No other new packages required beyond what the token-alignment spec already introduces (ShadCN components, `next-themes`, `lucide-react`).

---

## Verification Checklist

- [x] Sidebar shows Dashboard, Meetings, Tasks, Insights, Notifications, Settings — no Calendar, no Team, no mobile-app promo card.
- [x] Sidebar is non-collapsible (no collapse toggle, no icon-only state), has no divider line against the main content, uses `radius-lg` corners, and is sized/proportioned to match `dashboard.webp`.
- [x] Top bar layout, spacing, and element order match `dashboard.webp` exactly; search + notification bell + user menu present, no mail/inbox icon, no divider line beneath it.
- [ ] Page header shows "Dashboard" title, subtitle, "New Meeting" primary button, "Sync Calendar" secondary button.
- [ ] All 4 stat cards render real backend-driven numbers, not placeholders; "Pending Review" only shows when count > 0.
- [ ] Meeting Activity chart renders real per-day meeting counts with token-based bar colors.
- [ ] Upcoming Meeting card shows the real next meeting or the correct empty state.
- [ ] Recent Tasks list shows real extracted tasks; its action button links to "New Meeting", not a task-creation form.
- [ ] Team Activity list is read-only — no add-member action present.
- [ ] Task Completion ring reflects real completed/total task data with the 3-item status legend.
- [ ] Live Recording card correctly reflects active/idle recording state, stays dark-themed regardless of app theme, and Pause/Stop are wired to the real recording pipeline.
- [ ] No raw hex values, default Tailwind colors, or arbitrary radius/shadow values anywhere in the new dashboard code — everything traces to `ui-context.md` tokens.
- [ ] Every card, button, badge, avatar, and list separator on the page is a ShadCN component (or built from ShadCN primitives) — no bespoke non-ShadCN equivalents remain.
- [ ] Dashboard is responsive: stat cards wrap/stack on tablet, single-column widget stack on mobile. Since the sidebar no longer collapses on desktop, define what happens on mobile (recommend: sidebar moves into a `Sheet`-based drawer, as already specced for mobile in the token-alignment spec — non-collapsible only applies to the desktop/tablet inline sidebar).
