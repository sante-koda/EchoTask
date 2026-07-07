# Unit 03 — Authentication System + App Shell Specification

Read `context/AGENTS.md` before starting
---

# Goal

Implement a secure JWT-based authentication system in Django and connect it to a protected Next.js 15 application shell. Users must be able to register, log in, maintain sessions, and access a role-aware dashboard layout (admin/member) after authentication.

The system must enforce access control across both frontend and backend while implementing the production UI established by the Unit 2 mockup library.

---

# Design

## Authentication Architecture

Authentication follows a token-based model:

```text
User Credentials
      ↓
Django Auth API
      ↓
JWT Access Token + Refresh Token
      ↓
HTTP-only Cookies
      ↓
Protected API Requests
      ↓
Django Permission Layer
```

---

## Session Model

* Access Token: short-lived (15–60 minutes)
* Refresh Token: long-lived
* Refresh token stored in HTTP-only cookies
* Automatic token refresh
* Logout invalidates refresh token
* Session restored automatically on page refresh

---

## Role Model

Two roles are supported.

### Admin

* Full access to all meetings
* Full access to all users
* Full access to system administration
* Can manage all generated tasks
* Can override ownership permissions

### Member

* Access to owned meetings
* Access to invited meetings
* Access to assigned tasks
* Cannot access administration features

---

## UI Design Continuity

This unit begins the implementation of the authenticated product interface.

The mockups created during **Unit 2** are no longer conceptual—they become the production design specification.

All authenticated screens must closely match the approved mockups.

The following mockups serve as implementation references:

* LoginMockup
* DashboardMockup
* BrowserFrame
* Sidebar Navigation
* Top Navigation
* Statistics Cards
* Recent Meetings
* AI Insights Summary
* Activity Feed
* Notification Preview

Visual consistency must be maintained across:

* spacing
* typography
* color tokens
* iconography
* animations
* border radius
* elevation
* responsive behavior

No redesigns should occur unless required by new functionality.

---

## Frontend App Shell Layout

The application shell is persistent after authentication.

```text
+-----------------------------------------------------------+
| Sidebar | Top Navigation                                 |
|         |------------------------------------------------|
|         |                                                |
|         |             Main Workspace                     |
|         |                                                |
|         |                                                |
+-----------------------------------------------------------+
```

### Sidebar

Contains:

* EchoTask logo
* Dashboard
* Meetings
* Tasks
* Insights
* Notifications
* Search
* Settings

### Top Navigation

Contains:

* Global search
* Notification center
* Theme switcher
* User avatar
* Profile menu
* Logout

### Dashboard Workspace

The default authenticated page should implement the DashboardMockup.

It contains:

* Greeting section
* Statistics cards
* Recent meetings
* AI Insights Summary
* Activity feed
* Upcoming tasks

---

## Routing Model

```text
/
├── Landing Page (public)

├── /login

├── /register

└── /app
    ├── dashboard
    ├── meetings
    ├── tasks
    ├── insights
    ├── notifications
    ├── settings
```

---

# Implementation

---

## 1. Backend — Django Authentication System

### 1.1 Install Authentication Dependencies

Configure Django REST Framework authentication using JWT.

---

### 1.2 User Model

Extend Django's authentication model.

Fields:

* id
* email
* password
* first_name
* last_name
* role
* is_active
* created_at
* updated_at

Email is the unique login identifier.

---

### 1.3 Authentication Endpoints

Create:

```text
POST /api/auth/register

POST /api/auth/login

POST /api/auth/logout

POST /api/auth/refresh

GET /api/auth/me
```

---

### 1.4 Authentication Logic

Implement:

* User registration
* Password validation
* JWT generation
* Refresh token generation
* Secure logout
* Session restoration

Passwords must always be hashed using Django's built-in password hashing system.

---

### 1.5 Permission System

Create reusable permission classes.

Minimum:

* IsAuthenticated
* IsAdminUser
* IsMeetingParticipant
* IsTaskOwner

Every protected endpoint must use permission classes.

---

## 2. Frontend — Authentication Flow

---

### 2.1 Authentication State

Manage authentication using:

* HTTP-only cookies
* React Context or Zustand

State includes:

* authenticated user
* loading state
* role
* permissions
* authentication status

---

### 2.2 Login Flow

Flow:

```text
User

↓

Login Form

↓

POST /api/auth/login

↓

JWT Tokens

↓

Store Session

↓

Redirect

↓

Dashboard
```

---

### 2.3 Registration Flow

Flow:

```text
User

↓

Registration Form

↓

POST /api/auth/register

↓

Account Created

↓

Automatic Login

↓

Dashboard
```

---

### 2.4 Protected Routes

Protect:

```
/app/*
```

Unauthenticated users are redirected to:

```
/login
```

---

### 2.5 Session Validation

On application startup:

* validate JWT
* restore session
* load user profile
* load permissions

---

## 3. Production UI Implementation

The mockups created in Unit 2 now become production components.

Do not redesign existing interfaces.

Instead:

* Replace static mockup data with live application state.
* Maintain component hierarchy.
* Preserve spacing and visual rhythm.
* Reuse component patterns established in the mockup library.

The mockup library becomes the permanent visual reference for the authenticated application.

---

## 4. App Shell

Create:

```
app/
layout.tsx
```

This layout remains persistent throughout authenticated navigation.

Implement:

### Sidebar

* EchoTask branding
* Navigation
* Active route indicator
* Collapsible mode

### Top Navigation

* Search
* Notifications
* Theme toggle
* User menu

### Dashboard Content

Implement the DashboardMockup using production components.

Include:

* Statistics cards
* Recent meetings
* AI Insights Summary
* Activity feed
* Upcoming tasks

All widgets should initially use placeholder/demo data until later units introduce backend integration.

---

## 5. Logout Flow

Logout should:

* invalidate refresh token
* clear cookies
* clear frontend state
* redirect to Login page

---

## 6. Security Rules

* Never store tokens in localStorage.
* Store refresh tokens in HTTP-only cookies.
* Validate JWT on every protected request.
* Enforce role-based authorization on all protected endpoints.
* Never expose passwords or sensitive authentication data.
* Protect against unauthorized route access.
* Apply CSRF protection where appropriate.

---

# Dependencies

## Backend

Install:

* Django REST Framework
* djangorestframework-simplejwt
* django-cors-headers

---

## Frontend

Install:

* axios
* zustand
* react-hook-form
* zod
* @hookform/resolvers
* next-themes

Optional:

* jwt-decode

---

# Verification Checklist

## Backend

* [ ] User registration works.
* [ ] Login returns valid JWT tokens.
* [ ] Refresh endpoint works.
* [ ] Logout invalidates sessions.
* [ ] `/api/auth/me` returns authenticated user.
* [ ] Permission classes function correctly.

---

## Frontend

* [ ] Login page implemented.
* [ ] Registration page implemented.
* [ ] Protected routes work.
* [ ] Session persists after refresh.
* [ ] User state hydrates correctly.
* [ ] Automatic redirects function correctly.

---

## App Shell

* [ ] Sidebar implemented.
* [ ] Top navigation implemented.
* [ ] Dashboard workspace implemented.
* [ ] Navigation persists across pages.
* [ ] Role-based navigation works.
* [ ] Logout works correctly.

---

## UI Verification

* [ ] Login page matches the approved LoginMockup.
* [ ] Dashboard matches the approved DashboardMockup.
* [ ] Sidebar matches the approved design.
* [ ] Top navigation matches the approved design.
* [ ] Component spacing follows the UI context.
* [ ] Colors use semantic design tokens.
* [ ] Icons use the approved icon library.
* [ ] Typography follows the design system.
* [ ] Dark mode renders correctly.
* [ ] Light mode renders correctly.
* [ ] Responsive layouts match the design system.

---

## Security

* [ ] No authentication tokens stored in localStorage.
* [ ] Unauthorized API requests rejected.
* [ ] Protected pages inaccessible without authentication.
* [ ] Role restrictions enforced correctly.

---

# Completion Criteria

Unit 03 is complete when:

* Users can register and authenticate successfully.
* JWT authentication functions securely.
* Protected routes are enforced.
* The authenticated application shell is operational.
* The Login page matches the approved LoginMockup.
* The Dashboard matches the approved DashboardMockup.
* The application maintains complete visual consistency with the Unit 2 design system and mockup library.
* The system is ready for Unit 4 (Meeting Management) without requiring UI redesign.
