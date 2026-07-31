# 🎨 EchoTask — Design Token System

---

## 1. Color Palette (Semantic Tokens)

### 🌞 Light Mode

| Token            | Hex       | Usage                  |
| ---------------- | --------- | ---------------------- |
| `bg-primary`     | `#F7FAFF` | Main background        |
| `bg-secondary`   | `#EEF4FF` | Secondary panels/cards |
| `surface-1`      | `#FFFFFF` | Cards / modals         |
| `surface-2`      | `#EAF0FF` | Elevated surfaces      |
| `text-primary`   | `#0B1220` | Main text              |
| `text-secondary` | `#4A5A73` | Muted text             |
| `border-primary` | `#D6E2FF` | Default borders        |
| `border-strong`  | `#A9BCEB` | Emphasis borders       |
| `accent-primary` | `#2F6BFF` | Primary actions        |
| `accent-hover`   | `#1F55D6` | Hover state            |
| `accent-soft`    | `#DCE7FF` | Background highlights  |
| `success`        | `#1FA971` | Success states         |
| `warning`        | `#F5A524` | Warnings               |
| `error`          | `#E5484D` | Errors                 |
| `info`           | `#2D7FF9` | Info states            |

---

### 🌙 Dark Mode (Blue-Dominant Theme)

| Token            | Hex       | Usage                       |
| ---------------- | --------- | --------------------------- |
| `bg-primary`     | `#0B1220` | Main background (deep navy) |
| `bg-secondary`   | `#101A2E` | Panels / layout surfaces    |
| `surface-1`      | `#14213D` | Cards                       |
| `surface-2`      | `#1A2A4A` | Elevated components         |
| `text-primary`   | `#EAF1FF` | Main text                   |
| `text-secondary` | `#A9B7D0` | Muted text                  |
| `border-primary` | `#223555` | Default borders             |
| `border-strong`  | `#2F4A78` | Emphasis borders            |
| `accent-primary` | `#4C8DFF` | Primary action              |
| `accent-hover`   | `#2F6BFF` | Hover                       |
| `accent-soft`    | `#1B2D52` | Subtle highlight bg         |
| `success`        | `#2EE59D` | Success                     |
| `warning`        | `#FFB020` | Warning                     |
| `error`          | `#FF5A5F` | Error                       |
| `info`           | `#4DA3FF` | Info                        |

---

## 2. Gradient System (Industry-Level Polish)

| Token              | Gradient                                                      | Usage              |
| ------------------ | ------------------------------------------------------------- | ------------------ |
| `gradient-primary` | `linear-gradient(135deg, #2F6BFF, #4C8DFF)`                   | Buttons, CTAs      |
| `gradient-deep`    | `linear-gradient(135deg, #0B1220, #14213D)`                   | Background depth   |
| `gradient-glow`    | `radial-gradient(circle, rgba(76,141,255,0.25), transparent)` | Hover effects      |
| `gradient-success` | `linear-gradient(135deg, #1FA971, #2EE59D)`                   | Success indicators |

---

## 3. Typography System

| Token          | Font             | Usage                         |
| -------------- | ---------------- | ----------------------------- |
| `font-primary` | `Inter`          | UI text (default)             |
| `font-mono`    | `JetBrains Mono` | Logs, AI outputs, transcripts |
| `font-display` | `Sora`           | Headings / branding           |

### Type Scale

| Token       | Size | Weight | Usage           |
| ----------- | ---- | ------ | --------------- |
| `text-xs`   | 12px | 400    | captions        |
| `text-sm`   | 14px | 400    | secondary text  |
| `text-base` | 16px | 400    | body            |
| `text-md`   | 18px | 500    | emphasis        |
| `text-lg`   | 22px | 600    | section headers |
| `text-xl`   | 28px | 700    | page titles     |
| `text-2xl`  | 36px | 800    | hero text       |

---

## 4. Border Radius Scale

| Token         | Value   | Usage            |
| ------------- | ------- | ---------------- |
| `radius-sm`   | `6px`   | inputs, tags     |
| `radius-md`   | `10px`  | buttons, cards   |
| `radius-lg`   | `16px`  | modals           |
| `radius-xl`   | `24px`  | large containers |
| `radius-full` | `999px` | pills, avatars   |

---

## 5. Accent System (AI-Driven Feel)

| Token                | Hex                                         | Usage                |
| -------------------- | ------------------------------------------- | -------------------- |
| `ai-accent-primary`  | `#4C8DFF`                                   | AI highlights        |
| `ai-accent-glow`     | `rgba(76,141,255,0.35)`                     | glow animations      |
| `ai-accent-soft`     | `#1B2D52`                                   | background AI blocks |
| `ai-accent-gradient` | `linear-gradient(135deg, #4C8DFF, #7AA7FF)` | AI responses         |

---

## 6. Interaction & UI Feel Guidelines

* Hover transitions: `150–220ms ease-out`
* Buttons: subtle scale (`1.01–1.03`) on hover only
* Cards: soft lift shadow (no heavy shadows)
* Animations: minimal, functional, not decorative
* AI responses: slight glow pulse (very subtle)
* Avoid over-animation (no bouncing, no excessive motion)

---

## 7. Shadow System (Subtle, Modern)

| Token       | Value                            | Usage         |
| ----------- | -------------------------------- | ------------- |
| `shadow-sm` | `0 2px 8px rgba(0,0,0,0.08)`     | inputs        |
| `shadow-md` | `0 6px 18px rgba(0,0,0,0.12)`    | cards         |
| `shadow-lg` | `0 12px 30px rgba(0,0,0,0.18)`   | modals        |
| `shadow-ai` | `0 0 20px rgba(76,141,255,0.25)` | AI highlights |

---

# Layout Pattern System

## Core Layout Philosophy

EchoTask uses a **“Command Center Layout Pattern”**.

This is a hybrid of:
- Dashboard-centric SaaS layout (Notion / Linear style)
- AI-first conversational workspace (ChatGPT-style panels)
- Execution tracking system (Jira-like structure, but simplified)

The goal is to make every screen feel like a **control room for meetings and execution**, not a traditional app.

---

## Layout Structure Pattern

### 1. Global App Layout (Primary Shell)

```

┌──────────────────────────────────────────┐
│ Top Navigation (Context + Global Actions)│
├───────────────┬──────────────────────────┤
│ Sidebar       │ Main Workspace           │
│ (Navigation)  │ (Dynamic Content Area)   │
│               │                          │
│               │                          │
├───────────────┴──────────────────────────┤
│ Contextual AI Panel (Collapsible Drawer) │
└──────────────────────────────────────────┘

```

---

## 2. Layout Zones

### 🧭 Sidebar (Navigation Layer)
- Meetings
- Tasks
- Insights
- Notifications
- Settings

Rules:
- Always collapsible
- Must support icon-only mode
- Never more than 6–7 primary items

---

### 🧠 Main Workspace (Core Interaction Layer)

This is the **primary focus area**.

Used for:
- Meeting view
- Transcript view
- Task extraction view
- AI-generated insights

Rules:
- Must support split views
- Must support timeline + structured panels
- Must prioritize readability over density

---

### 🤖 AI Context Panel (Right Drawer)

This is a defining feature of EchoTask.

Used for:
- Live AI explanations
- Task suggestions
- Meeting summaries
- Confidence breakdowns

Rules:
- Always collapsible
- Can be auto-triggered after processing
- Must feel lightweight, not intrusive

---

### ⬆️ Top Navigation Bar

Used for:
- Global search (meetings/tasks)
- Quick “New Meeting” action
- User profile
- System status indicators

Rules:
- Minimal height
- No clutter
- Must remain consistent across all pages

---

## 3. Unique Layout Pattern: “Meeting Timeline Split View”

For meeting pages, EchoTask uses a specialized layout:

```

┌──────────────────────────────────────────────┐
│ Transcript Stream (Left - 60%)              │
│                                              │
│  Live / Historical transcript                │
│                                              │
├──────────────────────┬───────────────────────┤
│ Timeline (Mini Map)  │ AI Extraction Panel   │
│ (time navigation)    │ tasks, decisions, etc │
└──────────────────────┴───────────────────────┘

```

### Why this exists:
- Lets users “see thinking evolve over time”
- Links AI outputs directly to conversation
- Makes meeting intelligence auditable

---

# Icon System

## Primary Icon Library

Use:

### ✅ Lucide React (Primary)

Why:
- Clean, modern, technical aesthetic
- Matches AI + SaaS product style
- Lightweight and consistent stroke style

---

## Secondary Icon Sources

### 🧩 Tabler Icons (Fallback / Specialized UI)
- Use only for:
  - dense dashboards
  - analytics-heavy UI
  - secondary visual indicators

---

### 🚫 Not Allowed

- Font Awesome (too generic, outdated SaaS feel)
- Material Icons (too Google-standard, not unique)
- Emoji as UI icons (except reactions)

---

## Icon Usage Rules

- Always use outline style icons
- Filled icons only for active states
- Icons must never exceed text importance
- Icon size scale:
  - small: 16px
  - default: 20px
  - large: 24px

---

## AI Icon Language (Special Rule)

AI-related UI must use:
- spark / star / brain / waveform motifs
- subtle glow effect in accent blue
- never use robotic cliché icons

---

# UI Library Conventions

## Component Library Standard

Use a **hybrid component system**:

### Core Stack:
- Next.js 14 (App Router)
- Tailwind CSS (styling)
- Radix UI (headless primitives)
- ShadCN UI (base components)

---

## Component Design Rules

### 1. Atomic Structure

All UI must follow:

```

/components
/ui        → base primitives
/layout    → structural components
/features  → domain-specific components

```

---

### 2. UI Component Rules

- All components must be reusable
- No inline styling outside Tailwind
- No duplicated UI logic
- UI components must be stateless unless required
- Business logic must NEVER live in UI components

---

### 3. Feature Component Rule

Feature components must map to domain:

- MeetingCard
- TranscriptViewer
- TaskExtractorPanel
- AIInsightDrawer

No generic naming like:
- Component1
- DataBox
- WidgetContainer

---

### 4. Styling Rules

- Tailwind only (no CSS files except globals)
- Use design tokens from `ui-context.md`
- No arbitrary colors outside token system
- No shadow overrides outside defined scale

---

### 5. Interaction Rules

- Hover effects must be subtle
- Focus states must always be visible
- Loading states must use skeleton UI
- AI-generated content must have distinct styling (soft glow + border accent)

---

## 6. Layout Responsiveness Rules

- Desktop-first design
- Tablet layout collapses sidebar
- Mobile layout becomes single-column with drawer navigation

---

## 7. AI UI Differentiation Rule

AI-generated sections must always:

- Be visually distinct (soft blue tint or glow border)
- Include confidence indicator (subtle, not dominant)
- Support collapsible details
- Never feel like static text blocks

---

## Summary

EchoTask UI is designed as:

> A **command center for meetings**, not a traditional SaaS dashboard.

It blends:
- structured dashboards
- AI conversational panels
- timeline-based meeting exploration
- execution tracking interfaces
```

---

If you want next, I can generate:

👉 **complete Next.js folder structure (App Router + feature-based architecture)**
👉 or **actual UI component blueprint for your first screen (Meeting Page layout)**

## 8. Transcript UI Standards

### Timeline Layout

The transcript timeline is the primary content area on the Meeting Detail page, positioned below the audio player and search controls.

```
Transcript Statistics (metadata cards)
Audio Player (sticky, playback controls)
Transcript Search (input + match counter)
Transcript Timeline (ordered segment list)
```

### Segment Cards

Each transcript segment renders as an independent card-like element:

- Background: `bg-surface-1` (default) or `bg-accent-soft/60` with `border-l-accent-primary` (active)
- Border: `border-l-2`, `border-l-border-primary` (default) or `border-l-accent-primary` (active)
- Padding: `px-4 py-3`
- Border radius: `rounded-r-xl`
- Transition: `transition-colors duration-200`
- Groups: `group` for hover interactions

### Timestamp Styling

Timestamps render as inline clickable elements:

- Font: `font-mono` for consistent numeric alignment
- Size: `text-xs`
- Color: `text-accent-primary` with `hover:bg-accent-soft`
- Border radius: `rounded-md`
- Padding: `px-2 py-0.5`
- Focus: `focus-visible:ring-2 focus-visible:ring-accent-primary/50`
- Format: `MM:SS` for meetings under one hour, `HH:MM:SS` for one hour or longer

### Active Playback States

During audio playback, the currently spoken segment is highlighted:

- Only one segment active at a time
- Active segment uses `bg-accent-soft/60` background and `border-l-accent-primary` left border
- Active segment auto-scrolls into view via `scrollIntoView({ behavior: "smooth", block: "center" })`
- Transition uses `duration-200` for smooth visual updates

### Search Highlighting Behavior

Search operates on loaded transcript segments:

- Case-insensitive matching
- Matched text wrapped in `<mark>` with `bg-accent-primary/20 text-text-primary rounded-sm px-0.5`
- Match counter shows "X of Y matches"
- Navigation buttons cycle through matching segments and scroll them into view
- Clear button resets search state
- Search input uses Search icon as prefix and X icon for clear

---

## 9. Design Identity Summary

EchoTask’s UI should feel:

* ⚡ Intelligent (AI-first visual language)
* 🌌 Deep and focused (dark blue core theme)
* 🧠 Structured (clean hierarchy, no chaos)
* 🤝 Friendly but technical (not playful, not corporate boring)
* ✨ Subtly alive (minimal motion, meaningful feedback)

---

If you want next step, I can generate:

👉 a **full Tailwind config mapping these tokens**
👉 or a **Next.js theme provider setup (dark/light switch ready)**
