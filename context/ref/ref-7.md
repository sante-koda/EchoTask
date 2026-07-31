# refinement 7 UI Redesign Task — Migrate EchoTask to Mintlify Design System

Read `context/AGENTS.md` before starting
Read `context/DESIGN-mintlify.md` before starting

Your task is to completely redesign the EchoTask frontend using the `context/DESIGN-mintlify.md` as the visual design source of truth.

## CRITICAL RULE

This is **NOT** a feature implementation task.

Do **NOT** modify:

* backend
* Django code
* API routes
* database
* models
* authentication
* permissions
* AI pipeline
* Celery
* AssemblyAI
* Whisper fallback
* search
* notifications
* task logic
* meeting logic
* business rules

The **entire functionality must remain identical**.

Only the UI/UX, styling, component library usage, layout consistency, spacing, typography, color system and animations should change.

---

# Source of Truth

Use the 

`context/DESIGN-mintlify.md`

as the design specification.

Follow its:

* typography
* spacing
* color tokens
* border radius
* shadows
* layout rhythm
* navigation
* component styling
* documentation-style layouts
* responsive behaviour

Do not invent your own visual language unless necessary.

---

# Overall Goal

EchoTask should feel like a premium SaaS product similar to Mintlify while remaining a meeting intelligence platform.

The application should communicate:

* AI
* productivity
* intelligence
* professionalism
* enterprise quality

The application should NOT resemble an admin template.

---

# Preserve Existing Functionality

Every screen must continue working exactly as before.

Examples:

Meeting Upload

↓

Processing Timeline

↓

Transcript

↓

AI Insights

↓

Tasks

↓

Search

↓

Notifications

↓

Settings

Nothing in this workflow should break.

---

# Typography

Adopt the typography hierarchy from DESIGN-mintlify.md.

Use:

* Inter
* Geist Mono where appropriate

Maintain the documented hierarchy.

---

# Spacing

Replace inconsistent spacing with the design token spacing scale.

No arbitrary margins.

No random paddings.

Everything should align to the documented spacing system.

---

# Border Radius

Adopt the documented radius system.

Buttons

→ pill

Cards

→ consistent

Inputs

→ consistent

No mixed corner radii.

---

# Color System

Replace the existing color palette.

Use the Mintlify design tokens while adapting them to EchoTask.

Important:

Do NOT turn EchoTask into a clone.

Use the design language.

Not the branding.

Keep EchoTask branding.

---

# Navigation

Redesign:

Sidebar

Top navigation

Dashboard navigation

Meeting navigation

Search

Breadcrumbs

User menu

Notifications menu

Settings menu

Use the layout principles defined in DESIGN-mintlify.md.

---

# Dashboard

Redesign the dashboard into a premium analytics interface.

Include:

Meeting statistics

Recent meetings

Recent tasks

AI processing status

Quick actions

Search

Upcoming deadlines

Recent notifications

Everything should feel spacious and consistent.

---

# Meeting Pages

Improve:

Meeting cards

Meeting detail page

Upload area

Processing timeline

Transcript viewer

AI insights

Task panels

Participant list

Summary

Use proper visual hierarchy.

---

# AI Insights

Redesign:

Summary cards

Decisions

Risks

Questions

Follow-ups

Confidence indicators

Status badges

These should be visually grouped with clean cards.

---

# Task System

Improve:

Task cards

Priority indicators

Status chips

Deadline badges

Owner avatars

Filters

Search

Empty states

Loading states

---

# Search

Modern search experience.

Improved filter chips.

Better result cards.

Keyboard-friendly search.

---

# Notifications

Improve:

Notification dropdown

Unread badges

Timeline

Icons

Read states

Grouping

---

# Forms

Apply consistent styling to:

Login

Registration

Meeting creation

Settings

Profile

Search inputs

Task editing

Everything should share one visual language.

---

# Loading States

Replace generic spinners with:

Skeleton loaders

Content placeholders

Progress indicators

Smooth transitions

---

# Empty States

Every empty page should include:

Illustration or icon

Helpful explanation

Primary CTA

No blank pages.

---

# Error States

Create polished error components for:

Upload failures

Network errors

AI failures

Permission errors

404

500

Retry actions

---

# Animations

Animations should remain subtle.

Use Framer Motion.

Examples:

Page transitions

Cards

Dropdowns

Dialogs

Tabs

Upload progress

Notifications

Processing updates

Do NOT over-animate.

---

# Dark Mode

Implement a complete dark mode.

Maintain accessibility.

Maintain contrast.

Every page must support both themes.

---

# Responsive Design

Verify:

Mobile

Tablet

Desktop

Ultra-wide

Sidebar behaviour

Navigation

Cards

Tables

Dialogs

Upload flow

Transcript viewer

Everything must remain usable.

---

# Accessibility

Verify:

Keyboard navigation

Focus states

ARIA labels

Contrast

Reduced motion

Screen reader compatibility

---

# Performance

Do not introduce unnecessary re-renders.

Use memoization where appropriate.

Lazy load heavy components.

Optimize animations.

---

# Component Consistency

Audit every reusable component.

Buttons

Cards

Inputs

Badges

Tables

Dialogs

Dropdowns

Tooltips

Modals

Skeletons

Avatars

Replace duplicates with a single reusable implementation.

---

# Final Validation

After completing the redesign:

1. Compare every screen against the Mintlify design language.

2. Ensure all functionality still works.

3. Run the application.

4. Test:

* login
* meeting upload
* transcription
* AI insights
* task generation
* notifications
* search
* profile
* dark mode
* responsive layouts

5. Fix any visual regressions.

6. Ensure there are no TypeScript errors.

7. Ensure there are no ESLint errors.

8. Ensure there are no console errors.

9. Ensure there are no hydration warnings.

10. Ensure all existing tests still pass.

The final result should feel like a polished, production-ready SaaS application that adopts the Mintlify design language while preserving EchoTask's identity and all existing functionality.
