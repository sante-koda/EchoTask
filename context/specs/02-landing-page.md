# Unit 02 — Public Landing Page Specification

Read `context/AGENTS.md` before starting
---

# Goal

Design and implement a premium, responsive public landing page that establishes EchoTask as an intelligent meeting execution platform. The implementation must follow an incremental approach, where the page structure is created first, reusable product mockups are developed next, and the final experience is completed through branding, animations, accessibility, and performance optimization.

The completed landing page should communicate EchoTask's value immediately while serving as the foundation for future marketing, onboarding, documentation, and product demonstrations.

---

# Design

## Design Philosophy

The landing page communicates one message:

> **Every meeting should end with clear actions, accountability, and execution.**

The experience should feel:

* Modern
* Premium
* Friendly
* Technical without being overwhelming
* Fast
* Rich in interaction
* Minimal but informative

The page must not resemble a generic AI product website. It should immediately establish EchoTask as a meeting-first AI platform.

---

## Layout Structure

The page follows a vertical storytelling structure.

```text
Navigation
        ↓
Hero
        ↓
Meeting Workflow
        ↓
AI Intelligence
        ↓
Product Preview
        ↓
Core Features
        ↓
Why EchoTask
        ↓
Platform Architecture
        ↓
FAQ
        ↓
Call To Action
        ↓
Footer
```

Every section should naturally guide users toward the next.

---

## Visual Identity

The landing page must follow the project's design system.

Use:

* Color tokens from `ui-context.md`
* Typography scale
* Border radius scale
* Glass surfaces where appropriate
* Soft shadows
* Premium gradients
* Large whitespace
* Layered layouts

Animations should reinforce understanding rather than distract.

---

## Navigation

Sticky navigation.

Contains:

* Logo
* Platform
* How It Works
* AI Intelligence
* Documentation
* GitHub
* Login
* Start Free

Behavior:

* Sticky
* Transparent initially
* Blur while scrolling
* Active section indicator
* Mobile drawer navigation

---

## Hero Section

The hero should immediately explain EchoTask.

Include:

* Main headline
* Supporting description
* Primary CTA
* Secondary CTA
* Interactive workflow animation

Workflow:

```text
Meeting

↓

Transcript

↓

AI Intelligence

↓

Tasks

↓

Execution
```

---

## Product Preview

Instead of screenshots, use reusable illustrated product mockups.

Mockups represent future application screens and are shared across:

* Landing page
* Documentation
* Onboarding
* Presentations
* Marketing materials

---

# Implementation

The landing page is implemented in four sequential phases.

Each phase must be completed and verified before moving to the next.

---

## Phase 1 — Landing Page Foundation

### Goal

Create the complete landing page structure and navigation without implementing detailed visuals or product mockups.

### Build

Create:

* Sticky navigation
* Hero
* Workflow section
* AI section
* Product preview placeholders
* Features
* Comparison section
* Platform architecture
* FAQ
* CTA
* Footer

### Requirements

* Responsive layout
* Typography system
* Layout containers
* Spacing system
* Placeholder cards for future mockups

### Visible Result

A complete landing page skeleton with every section present.

---

## Phase 2 — Product Mockup Library

### Goal

Develop reusable illustrated UI mockups representing future EchoTask screens.

### Create

```
components/
└── mockups/
```

Implement:

* BrowserFrame
* DashboardMockup
* MeetingMockup
* TranscriptMockup
* AIInsightsMockup
* TaskBoardMockup
* NotificationMockup
* MockupCard
* MockupSection
* sample-data.ts
* README.md

### Requirements

Mockups:

* Use static data only
* Match future application styling
* Have no backend dependencies
* Support responsive layouts
* Support optional animation

### Visible Result

Reusable product illustrations ready for use throughout the application.

---

## Phase 3 — Landing Page Integration

### Goal

Replace all placeholders with real content and integrate the reusable mockup components.

### Implement

Replace placeholder sections with:

* Dashboard mockup
* Transcript mockup
* AI insights mockup
* Task board mockup
* Notification preview

Populate all sections with production-quality marketing content.

Connect navigation to page sections.

Implement:

* CTA buttons
* Internal links
* Product messaging
* Feature descriptions

### Visible Result

A complete marketing website showcasing EchoTask through realistic product previews.

---

## Phase 4 — Polish & Optimization

### Goal

Prepare the landing page for production use.

### Implement

Animations

* Fade-in
* Scroll reveal
* Hover effects
* Workflow animations
* Card interactions

Theme

* Dark mode
* Light mode
* Theme persistence

Accessibility

* Keyboard navigation
* Focus states
* WCAG AA compliance
* Semantic HTML

SEO

* Metadata
* Open Graph
* Twitter cards
* Structured data
* Sitemap support

Performance

* Image optimization
* Font optimization
* Lazy loading
* Bundle optimization
* Code splitting

### Visible Result

Production-ready landing page suitable for deployment and demonstrations.

---

# Dependencies

## Frontend

Install:

* Framer Motion
* Lucide React
* next-themes
* shadcn/ui
* Radix UI primitives
* clsx
* tailwind-merge
* class-variance-authority
* react-intersection-observer

---

## Development

Reuse all tooling configured during Unit 1:

* TypeScript
* Tailwind CSS
* ESLint
* Prettier

No backend dependencies are introduced in this unit.

---

# Verification Checklist

## Phase 1

* [ ] Navigation implemented.
* [ ] All landing page sections created.
* [ ] Responsive layout complete.
* [ ] Placeholder product preview area implemented.

---

## Phase 2

* [ ] Mockup component library created.
* [ ] Shared BrowserFrame implemented.
* [ ] Sample data centralized.
* [ ] Components are reusable.
* [ ] No backend dependencies.

---

## Phase 3

* [ ] Mockups integrated into landing page.
* [ ] Navigation fully functional.
* [ ] Marketing content completed.
* [ ] Product messaging reviewed.
* [ ] CTA buttons configured.

---

## Phase 4

* [ ] Dark mode works correctly.
* [ ] Light mode works correctly.
* [ ] Responsive behavior verified.
* [ ] Animations perform smoothly.
* [ ] Accessibility requirements satisfied.
* [ ] Lighthouse Performance ≥ 95.
* [ ] Lighthouse Accessibility ≥ 95.
* [ ] Lighthouse Best Practices ≥ 95.
* [ ] Lighthouse SEO ≥ 95.

---

# Completion Criteria

Unit 2 is complete only when:

* The landing page accurately communicates EchoTask's meeting-first philosophy.
* All sections contain polished content and reusable product mockups.
* The mockup library is reusable throughout the project.
* The page is fully responsive, accessible, and optimized.
* The landing page is suitable for production deployment, demonstrations, presentations, documentation, and future marketing use.
