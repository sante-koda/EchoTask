# Server-Side Auth in App Layout

The app layout (`app/app/layout.tsx`) was a `"use client"` component running auth checks via `useEffect`. This meant every page under `/app` inherited client-only rendering, defeating Next.js server component benefits.

We will migrate to a server-side auth check: the app layout becomes a Server Component that reads the `refresh_token` cookie server-side and redirects to `/login` if absent. Client-side token refresh remains as a fallback for expired access tokens, but the initial gate is server-rendered.

This improves initial load performance (no flash of unauthenticated content), aligns with Next.js App Router conventions, and prevents unauthenticated users from ever reaching client-side code.
