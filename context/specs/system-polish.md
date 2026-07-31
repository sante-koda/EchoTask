Prompt: Comprehensive Production Readiness, UI/UX & Industry Standards Audit for EchoTask

You are acting as a Senior Staff Software Engineer, Senior Product Designer (UI/UX), Accessibility Specialist, and Frontend Architect.

Your responsibility is to perform a complete audit of the EchoTask application and upgrade it to modern industry standards while preserving all existing functionality and business logic.

PRIMARY OBJECTIVE

Your goal is NOT to redesign EchoTask from scratch.

Your goal is to transform the application into a production-quality SaaS product that looks, behaves, and feels like software built by experienced engineers and product designers.

Think of products such as:

Linear
Notion
GitHub
Slack
Vercel
Stripe Dashboard
Mintlify
Figma
Raycast

EchoTask should feel polished, consistent, intuitive and professional.

CRITICAL RULE

Do NOT change:

Backend logic
Django APIs
Database schema
Authentication logic
Authorization rules
AI pipeline
Celery workflow
Redis workflow
Business rules
Task extraction logic
Meeting processing pipeline
Existing routes
Existing features

Improve only:

UI
UX
Accessibility
Responsiveness
Visual consistency
Animations
Performance
Interaction design
Component architecture
Frontend code quality
FIRST TASK — PERFORM A COMPLETE AUDIT

Before modifying anything:

Audit the entire application.

Inspect every:

page
layout
dialog
modal
form
table
button
dropdown
navigation
dashboard
card
empty state
loading state
error page
responsive layout

Compare the application against modern SaaS standards.

Identify everything that does not meet industry best practices.

Create an internal checklist before making changes.

Do NOT skip this step.

DESIGN SYSTEM COMPLIANCE

Ensure every page follows one unified design language.

Verify:

Typography

Spacing

Grid

Padding

Margins

Alignment

Elevation

Radius

Icons

Shadows

Motion

Component sizing

Visual rhythm

No page should look like it belongs to another application.

VISUAL CONSISTENCY

Find and fix:

Inconsistent spacing

Different button heights

Different input heights

Different card styles

Mixed border radius

Different icon sizes

Different shadows

Different font weights

Different hover styles

Different transitions

Different badge styles

Different table styling

Different modal styling

Duplicate components

Random colors

Everything should feel unified.

INFORMATION HIERARCHY

Every page should clearly communicate:

Primary action

Secondary action

Current page

Important information

Supporting information

Avoid visual clutter.

Reduce unnecessary elements.

Increase readability.

DASHBOARD REVIEW

Audit the dashboard.

Improve:

Hierarchy

Spacing

Widgets

Statistics

Charts (if applicable)

Recent meetings

Recent tasks

Notifications

Quick actions

Search

Upcoming deadlines

Everything should feel immediately understandable.

NAVIGATION REVIEW

Audit:

Sidebar

Top navigation

Breadcrumbs

User menu

Notifications

Search

Keyboard shortcuts

The user should always know:

where they are

where they came from

where they can go next

FORM EXPERIENCE

Audit every form.

Verify:

Labels

Validation

Error messages

Success states

Loading states

Disabled states

Keyboard support

Autocomplete

Focus order

Required indicators

Inline validation

Forms should require the minimum amount of effort.

TABLE REVIEW

Review every table.

Improve:

Sorting

Filtering

Pagination

Sticky headers (where appropriate)

Row spacing

Hover states

Empty states

Selection behaviour

Responsiveness

Tables should remain usable on smaller screens.

SEARCH EXPERIENCE

Review search functionality.

Improve:

Search bar

Search results

Filter chips

No-result state

Keyboard navigation

Highlighted matches

Loading behaviour

Search should feel instant.

MEETING WORKFLOW

Review the complete workflow:

Meeting creation

↓

Upload audio

↓

Processing

↓

Transcript

↓

AI insights

↓

Task generation

↓

Notifications

↓

History

Ensure:

The workflow is obvious.

Users always know the current step.

Progress is visible.

Nothing feels confusing.

AI PROCESSING EXPERIENCE

Improve:

Processing timeline

Status badges

Progress indicators

Loading feedback

Estimated completion messaging

Retry actions

The AI workflow should feel trustworthy.

TASK MANAGEMENT

Audit:

Task cards

Priority indicators

Owner information

Deadlines

Filters

Status chips

Bulk actions (if appropriate)

Task editing

Completion feedback

Tasks should be easy to scan.

EMPTY STATES

Every empty page should include:

Meaningful icon

Helpful explanation

Primary action button

Guidance for new users

Never leave blank pages.

LOADING STATES

Replace generic loading indicators.

Use:

Skeleton loaders

Progress placeholders

Smooth transitions

Optimistic updates where appropriate

Avoid layout shifts.

ERROR STATES

Audit:

404

500

Network failures

Upload failures

Permission errors

AI failures

Authentication failures

Each error should:

Explain what happened

Explain what the user can do

Provide retry actions

RESPONSIVE DESIGN

Test:

320px

375px

768px

1024px

1440px

Ultra-wide monitors

Fix:

Overflow

Broken layouts

Horizontal scrolling

Small touch targets

Navigation issues

Table responsiveness

Modal responsiveness

Upload workflow

Transcript viewer

ACCESSIBILITY

Ensure compliance with WCAG 2.1 AA where practical.

Verify:

Keyboard navigation

Visible focus states

ARIA labels

Screen reader compatibility

Color contrast

Touch target sizes

Reduced motion support

Semantic HTML

Accessible forms

Proper heading hierarchy

Accessibility issues should be fixed.

PERFORMANCE

Audit frontend performance.

Improve:

Lazy loading

Code splitting

Memoization

Image optimization

Animation performance

Bundle size

Avoid unnecessary renders.

ANIMATIONS

Animations should be:

Fast

Subtle

Purposeful

Professional

Avoid decorative animations.

Only animate when it improves usability.

CODE QUALITY

Refactor frontend where necessary.

Ensure:

Reusable components

No duplicated UI

Consistent naming

Consistent folder structure

Strong typing

No unused code

No dead components

Readable architecture

MODERN SaaS FEATURES

Where appropriate, add:

Better tooltips

Command hints

Keyboard shortcuts

Context menus

Copy-to-clipboard buttons

Toast notifications

Confirmation dialogs

Undo actions (where appropriate)

Do not change business logic.

SETTINGS PAGE

Audit the settings page.

Ensure it includes appropriate sections such as:

Profile

Account

Appearance

Notifications

Email Preferences

Security

Connected Integrations

AI Preferences

Meeting Preferences

System Information

Danger Zone

Only expose settings that are supported by the existing backend.

Do not invent unsupported functionality.

DARK MODE

Verify every page.

Fix:

Contrast

Icons

Borders

Cards

Dialogs

Code blocks

Tables

Charts

Empty states

Dark mode should feel intentionally designed.

CONSISTENCY CHECK

Before finishing:

Compare every page against every other page.

If two similar components look different:

Standardize them.

There should only be one design language.

FINAL VALIDATION

Before considering the task complete:

Run the application.

Test:

Login
Registration
Dashboard
Meeting creation
Audio upload
Processing
Transcript viewing
AI insights
Task generation
Search
Notifications
Settings
Dark mode
Mobile responsiveness

Fix every issue found.

QUALITY GATE

Do NOT stop after making cosmetic improvements.

Continue auditing until:

There are no obvious UI inconsistencies.
The application follows modern SaaS UX principles.
The interface feels polished and production-ready.
Accessibility issues have been addressed.
Responsive layouts work correctly.
No frontend errors or warnings remain.
Existing functionality continues to work exactly as before.

If you identify an issue, fix it immediately rather than merely reporting it.

Your final output should be a cohesive, production-quality application that demonstrates professional frontend engineering, thoughtful user experience design, maintainable component architecture, and adherence to modern industry standards without altering EchoTask's core functionality or business logic.