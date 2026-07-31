# Unit 18 — Settings & User Preferences System

Read `context/AGENTS.md` before starting

## Unit Overview

### Unit Name
Settings & User Preferences System

### Unit Goal

Implement a complete user settings system for EchoTask that provides users with control over their account, appearance, notifications, meeting behavior, AI processing preferences, integrations, security, and data preferences.

This unit focuses on creating the settings experience as a production SaaS feature while maintaining EchoTask's existing business logic and architecture.

The implementation must follow the Mintlify-inspired design system currently adopted by EchoTask.

---

# System Boundary

This unit owns:

- Settings frontend pages
- User preference management
- Settings navigation structure
- Preference storage
- Settings API endpoints
- Notification preferences
- AI preference configuration
- Appearance preferences
- Integration settings UI
- Security settings UI structure

This unit does NOT own:

- Authentication implementation
- OAuth provider integrations
- AI pipeline changes
- Meeting processing logic
- Task generation logic
- Email sending implementation
- Billing
- Team collaboration features

---

# Core Objective

Transform the Settings area from a basic configuration page into a centralized user control center.

The final experience should feel like a modern SaaS application similar to:

- Linear
- Notion
- GitHub
- Slack

while preserving EchoTask's identity.

---

# User Flow

## Access Settings

User

↓

Profile Menu

↓

Settings

↓

Settings Dashboard

↓

Select Category

↓

Modify Preference

↓

Save Changes

↓

Preference Applied

---

# Settings Architecture

The Settings page should use a category-based navigation system.

Structure:

Settings

├── General
│ ├── Profile
│ └── Appearance
│
├── Meetings
│ ├── Meeting Preferences
│ └── AI Preferences
│
├── Notifications
│ ├── Email Notifications
│ └── In-App Notifications
│
├── Integrations
│ ├── Google Meet
│ ├── Zoom
│ ├── Microsoft Teams
│ └── Calendar
│
├── Security
│ ├── Password
│ ├── Sessions
│ └── Two-Factor Authentication
│
└── Data
├── Export Data
├── Retention Settings
└── Delete Account


---

# Backend Implementation

## Create Settings Application

Create a dedicated Django application:


apps/

settings/
models.py
serializers.py
views.py
urls.py
services.py


The settings app should contain user preference logic.

Business rules should not be placed inside views.

---

# Database Design

## UserPreference Model

Create a model:


UserPreference

id

user

theme

language

timezone

interface_density

animation_enabled

created_at

updated_at


---

## NotificationPreference Model


NotificationPreference

id

user

email_meeting_completed

email_task_assigned

email_deadline_reminder

email_ai_failure

email_weekly_summary

in_app_updates

created_at

updated_at


---

## MeetingPreference Model


MeetingPreference

id

user

auto_process_meetings

auto_generate_summary

auto_extract_tasks

detect_decisions

detect_risks

default_language

created_at

updated_at


---

## AIPreference Model


AIPreference

id

user

summary_style

processing_mode

task_confidence_threshold

require_task_confirmation

created_at

updated_at


---

# API Design

## Retrieve Settings


GET /api/v1/settings/


Returns:

```json
{
 "profile": {},
 "appearance": {},
 "notifications": {},
 "meeting_preferences": {},
 "ai_preferences": {}
}
Update Settings
PATCH /api/v1/settings/

Updates user preferences.

Update Notifications
PATCH /api/v1/settings/notifications/
Update AI Preferences
PATCH /api/v1/settings/ai/
Update Meeting Preferences
PATCH /api/v1/settings/meetings/
Frontend Implementation
Settings Layout

Create:

src/

settings/

components/

SettingsSidebar.tsx

SettingsHeader.tsx

SettingsSection.tsx

PreferenceCard.tsx

SaveButton.tsx
Settings Pages
Profile Settings

Features:

Avatar
Full name
Email
Role
Organization
Timezone
Language
Appearance Settings

Features:

Theme:

Light

Dark

System

Additional:

Interface density
Animations
Accessibility preferences

Must support:

Existing light mode
Existing dark mode
Notification Settings

Allow users to control:

Email:

Meeting completed

Task assigned

Deadline reminder

AI processing failure

Weekly summary

In-app:

Task updates

Processing updates

Integration alerts
Meeting Preferences

Controls:

Auto process meetings

Generate summaries automatically

Extract tasks automatically

Detect decisions

Detect risks

Default language
AI Preferences

Controls:

Summary style:

Professional

Detailed

Executive

Bullet points

Processing:

Fast

Balanced

Detailed

Task creation:

Confidence threshold

Require approval before creating tasks
Integrations Settings

Create integration cards.

Example:

Google Meet

Connected

Account:
user@gmail.com

[Disconnect]


Zoom

Not Connected

[Connect]

The UI should support future integrations:

Google Meet
Zoom
Microsoft Teams
Calendar
Slack

Actual OAuth implementation belongs to the integrations unit.

Security Settings

UI only for this unit.

Include:

Password
Change password form
Sessions

Display:

Active sessions
Browser
Device
Last activity
Two Factor Authentication

Placeholder:

Coming soon
Data & Privacy Settings

Include:

Export Data

Button:

Export My Data

Future export:

Meetings
Transcripts
Tasks
Insights
Retention Settings

Options:

30 days

90 days

Never delete
Delete Account

Danger zone component.

Must include confirmation dialog.

Design Requirements

Follow DESIGN-mintlify.md.

Typography

Use:

Inter
Geist Mono where technical information appears
Layout

Requirements:

Spacious layout
Strong hierarchy
Minimal clutter
Consistent spacing tokens
Components

Use reusable components:

Cards
Buttons
Inputs
Switches
Selects
Tabs
Dialogs
Badges
Dark Mode

Every settings page must support:

Light theme
Dark theme
Responsive Behaviour

Must support:

Desktop:

Sidebar + Content

Tablet:

Collapsible sidebar

Mobile:

Stacked navigation
Validation Rules

Before completing this unit verify:

Functionality

✓ User can open settings

✓ User can update preferences

✓ Changes persist after refresh

✓ API validation works

✓ Unauthorized users cannot access settings

UI

✓ Matches Mintlify design language

✓ Responsive

✓ Accessible

✓ Dark mode works

✓ Loading states exist

✓ Error states exist

Code Quality

✓ No TypeScript errors

✓ No ESLint errors

✓ No console errors

✓ No duplicated components

✓ Business logic separated from UI

Documentation Updates Required

Update:

docs/

architecture.md

database-design.md

api-specification.md

frontend-architecture.md

design-system.md

testing-specification.md

Document:

New settings models
API endpoints
User preference flow
Component structure
Data ownership rules
Testing Requirements
Backend Tests

Test:

Preference creation
Preference updates
Authentication checks
Validation
Frontend Tests

Test:

Settings navigation
Form submission
Theme switching
Error handling
Responsive layouts
Completion Criteria

This unit is complete when:

✓ Settings navigation exists

✓ User preferences are stored

✓ Settings APIs work

✓ Frontend settings pages are implemented

✓ Dark/light mode works

✓ Notification preferences work

✓ AI preferences work

✓ Meeting preferences work

✓ Integration placeholders exist

✓ Documentation updated

✓ All tests pass

Future Extensions

Not part of this unit:

Organization management
Team permissions
Billing
API keys
Webhooks
OAuth integrations
Advanced analytics