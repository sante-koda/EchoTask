# Unit 03 — Authentication System + App Shell Specification

Read `context/AGENTS.md` before starting
---

# Goal

Implement a secure JWT-based authentication system in Django and connect it to a protected Next.js 15 application shell. Users must be able to register, log in, maintain sessions, and access a role-aware dashboard layout (admin/member) after authentication.

The system must enforce access control across both frontend and backend, ensuring no protected resource is accessible without valid authentication.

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
Next.js Client Storage (HTTP-only cookies)
      ↓
Protected API Requests
      ↓
Django Permission Layer