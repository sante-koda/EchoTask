# Adopt shadcn/ui as Component Primitives Layer

The frontend has a single UI primitive (`components/ui/button.tsx`). Repeated patterns (cards, inputs, modals, badges) are built inline with Tailwind on each page, causing style drift and duplicated code.

We will install shadcn/ui as the base component layer. shadcn copies components into the project (not a package dependency), built on Radix UI primitives already in `package.json`. All new reusable UI goes into `components/ui/` following shadcn conventions.

This gives us accessible, composable primitives without adding a runtime dependency. Components are owned by the project and customizable via Tailwind tokens already defined in `ui-context.md`.
