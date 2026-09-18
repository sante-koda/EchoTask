# Spec: Landing Page Nav + Hero Redesign

Read `context/AGENTS.md` before starting
read `context/screenshots/03_Home 03.jpg` before starting, this is the referenced image in the spec explaiantion.

## Goal

Rebuild the landing page's navigation bar and hero section to match the visual structure of the reference design (two-column hero, circled headline emphasis, floating decorative elements, product-screenshot composition on the right) — using EchoTask's own tokens and real product copy, with no stats/pricing/testimonial/trial content since the product has no users or pricing yet. Everything below the hero (Features, How it works, Footer, etc.) is left untouched.

---

## Design

### 1. What we're taking from the reference, and what we're not
Taking (structure/pattern only):
- Top nav layout: logo left, center nav links, Login + primary CTA button right.
- Hero layout: two-column — left column is headline + subtext + single CTA button; right column is a layered product-screenshot composition.
- Headline treatment: 3 short lines, one word/phrase circled with a hand-drawn-style ellipse for emphasis.
- Decorative elements: a dot-grid pattern in a top corner, a few small floating colored dots scattered around the hero, and a soft radial blob behind the image composition.

Not taking (explicitly excluded per your instructions):
- The stats bar (`115k+ Active users`, `88k User passive`, `30% Increase in user`, `>10k Good Testimonials`) — removed entirely. The product is new and unreleased; showing fabricated adoption numbers would be misleading.
- Any pricing reference (nav's "Pricing" link, or pricing mentions).
- Any testimonial/review content.
- Any trial language (`Start 14 Days Trial`) or "used by X people" framing.

### 2. Colors used in this spec (from `ui-context.md`)

| Token | Hex | Used for |
| --- | --- | --- |
| `accent-primary` | `#8976FD` (Crocus Purple) | Emphasized headline word, CTA gradient start, active nav states |
| `accent-hover` | `#6E58E8` | CTA hover state |
| `accent-secondary` | `#FCA61F` (Fuel Yellow) | Hand-drawn ellipse around the emphasized word |
| `accent-soft` | `#EDE9FE` | Radial backdrop blob behind the image placeholder |
| `secondary-sky` | `#6DCBFF` (Day Sky Blue) | Floating decorative dot |
| `secondary-turquoise` | `#6DEDC3` (Light Turquoise) | Floating decorative dot |
| `text-primary` | `#332C5C` (Bright Grey) | Headline (non-emphasized lines), nav logo text |
| `text-secondary` | `#5E587A` (Mid Grey) | Subtext, placeholder label text |
| `bg-primary` | `#FFFFFF` | Nav background, page background |
| `bg-secondary` | `#F3F1FE` | Hero section background wash (optional, if the hero needs a tinted backdrop) |
| `surface-2` | `#EDE9FE` | Placeholder block fill |
| `border-primary` | `#E4E0FA` | Nav bottom border (if used) |
| `border-strong` | `#C9C3E8` | Dot-grid pattern dots, placeholder block dashed border |
| `gradient-primary` | `linear-gradient(135deg, #8976FD, #C06EF3)` | Primary CTA button ("Get Started") |

Every color reference below uses these tokens by name — no new colors are introduced.

### 3. Navigation bar
| Reference element | EchoTask version |
| --- | --- |
| Logo ("SaaSto") | EchoTask logo/wordmark (existing) |
| Demos / Features / Pricing / Contact | **Features**, **How it Works**, **Contact** (Pricing dropped) |
| Login | Login (unchanged) |
| Sign up (pill, green) | **Get Started** — pill button, `gradient-primary` background (`#8976FD` → `#C06EF3`), `radius-full`, white text for contrast against the purple gradient |

Nav bar styling: `bg-primary` (`#FFFFFF`) background (or transparent over the hero's background), `border-b border-border-primary` (`#E4E0FA`) only if the existing nav already has a bottom border — otherwise keep it borderless like the reference. Height stays minimal per `ui-context.md` nav rules ("Minimal height, no clutter, consistent across all pages").

### 4. Hero copy (placeholder, drafted from `project-overview.md`)
Structured as 3 short lines to match the reference's line-break rhythm, with one phrase circled:

```
Turn Meetings
Into [Action]
Automatically
```

- "Action" is the circled/emphasized word — colored `accent-primary` (`#8976FD`, Crocus Purple), with a hand-drawn ellipse stroke around it in `accent-secondary` (`#FCA61F`, Fuel Yellow), matching the reference's green-text/yellow-circle treatment but in EchoTask's palette.
- Font: `heading-01` scale (Poppins, 56px/130%/Bold), `text-primary` (`#332C5C`) color for the non-emphasized lines.

Subtext (placeholder, drafted from the product overview's goals section):
> "EchoTask records and transcribes your meetings, then uses AI to extract tasks, decisions, and follow-ups automatically — so your team can move from discussion to execution without manual note-taking."

- Font: `body-01` (Nunito Sans, 20px/180%/Regular), `text-secondary` (`#5E587A`) color, max-width constrained to roughly the same wrap points as the reference (two lines).

CTA button: **"Get Started"** — no trial/day-count language. `gradient-primary` background (`#8976FD` → `#C06EF3`), `radius-full` or `radius-md` (pick whichever the existing button system already uses elsewhere for primary CTAs, for consistency), `shadow-md` on hover only, with `accent-hover` (`#6E58E8`) as the hover-state solid fallback if the gradient isn't animated on hover.

> This hero copy is a placeholder for you to review and swap in final wording — flag it in the PR/ticket as "copy pending approval," don't ship it as final marketing copy without a pass from you.

### 5. Image composition (placeholder)
The reference's right-side composition (two overlapping phone mockups + a floating balance card + a floating chart card) is replaced with a single placeholder block until you supply the real product screenshot(s):

- A rounded (`radius-lg`) container, roughly matching the reference's overall footprint and aspect ratio (~1:1.2, portrait-leaning, since it's mimicking phone screens).
- Dashed `border-2 border-border-strong` (`#C9C3E8`) outline, `bg-surface-2` (`#EDE9FE`) fill.
- Centered label text: `"Product screenshot — replace this placeholder"` in `body-03`, `text-secondary` (`#5E587A`).
- Keep the same relative position/scale the reference uses (roughly 45–50% of hero width, vertically centered, slightly right-aligned with a bit of overflow past the container edge like the reference's tilted phone).
- Behind it: a soft radial blob using `accent-soft` (`#EDE9FE`) or a radial gradient built from `accent-primary` (`#8976FD`) at low opacity, for depth — matching the reference's pale circular backdrop.

### 6. Decorative elements
- Dot-grid pattern: small dots in `border-strong` (`#C9C3E8`) or `accent-soft` (`#EDE9FE`), ~4px, 16px spacing, positioned top-left of the hero, matching the reference's placement. Purely decorative — `aria-hidden`.
- Floating accent dots: 3–4 small solid circles scattered around the hero at varying sizes (6–14px), using the secondary palette — `secondary-sky` (`#6DCBFF`), `secondary-turquoise` (`#6DEDC3`), `accent-secondary` (`#FCA61F`) — instead of the reference's red/blue/green mix, keeping it inside EchoTask's established palette rather than introducing new colors.
- Keep motion minimal: at most a very slow, subtle float/drift on the dots if animated at all (optional — static is fine and safer given the "avoid over-animation" rule in `ui-context.md`).

---

## Implementation

### 1. Navigation component
- [ ] Update nav links: remove "Demos" and "Pricing", add/keep "Features", "How it Works", "Contact".
- [ ] Restyle primary CTA button to "Get Started" using `gradient-primary` + ShadCN `Button` (per the token-alignment spec — this should already be a ShadCN button if that work has landed).
- [ ] Confirm nav is responsive: collapses to a mobile menu (ShadCN `Sheet` or existing mobile nav pattern) below the standard breakpoint.

### 2. Hero section — content column
- [ ] Replace existing hero headline with the 3-line placeholder headline, `heading-01` scale, with "Action" wrapped in a styled `<span>` + inline SVG ellipse (or a `::before`/background-image approach) for the circle.
- [ ] Replace subtext with the placeholder paragraph, `body-01` scale, `max-w-[~40ch]` or similar to control line wrap.
- [ ] Replace the CTA button with "Get Started" — remove any trial/day-count text and associated microcopy (e.g. "no credit card required" claims tied to a trial, if present).
- [ ] Remove the stats row component entirely (delete the component/section, not just hide it) if one currently exists on the landing page.

### 3. Hero section — image/placeholder column
- [ ] Build the placeholder block per Design §5: dashed border, `bg-surface-2`, centered instructional label, sized/positioned to match the reference composition's footprint.
- [ ] Add the radial backdrop blob behind it (`bg-accent-soft` or radial gradient) at low opacity.
- [ ] Structure this as its own component (e.g. `HeroImagePlaceholder`) so swapping in the real screenshot later is a one-file change — accept an optional `imageSrc` prop that, when provided, renders the real `<Image>` instead of the placeholder.

### 4. Decorative elements
- [ ] Add the dot-grid pattern (SVG or repeated `<div>`s) top-left of the hero, `aria-hidden="true"`.
- [ ] Add 3–4 floating accent dots using secondary-palette tokens, absolutely positioned around the hero at roughly the same spots as the reference.

### 5. Cleanup
- [ ] Delete the stats/testimonials section component and its data source (if hardcoded numbers like "115k+" exist anywhere, e.g. a constants file, remove them — not just the rendering).
- [ ] Search the hero and nav for any remaining trial/pricing/testimonial copy and remove it.
- [ ] Confirm all colors, fonts, radii, and shadows used in the new hero trace back to tokens from `ui-context.md` (same rule as the token-alignment spec — no raw hex/arbitrary Tailwind values).

---

## Dependencies

No new packages required beyond what's already used for the token-alignment work (ShadCN `Button`, Lucide icons if used for nav/CTA icons). If the circled-word effect is done via inline SVG, no dependency is needed; if you'd rather use a small hand-drawn-underline icon set, that's optional and not required.

---

## Verification Checklist

- [ ] Nav shows Features / How it Works / Contact / Login / Get Started — no Demos, no Pricing.
- [ ] Hero headline renders as 3 lines with the emphasized word circled in `accent-secondary` and colored `accent-primary`, at `heading-01` scale.
- [ ] Subtext uses `body-01` scale and `text-secondary` color, drafted from `project-overview.md` (flagged as placeholder pending your approval).
- [ ] CTA button reads "Get Started" (or your approved final copy) with no trial/day-count/credit-card language.
- [ ] No stats bar, no user counts, no testimonial content anywhere in the nav or hero.
- [ ] Right column shows the placeholder block (dashed border, `bg-surface-2`, instructional label) sized/positioned to match the reference's composition footprint, with a documented `imageSrc` prop path for swapping in the real screenshot later.
- [ ] Decorative dot-grid and floating dots are present, use only tokenized colors, `aria-hidden`, and don't introduce new/off-palette colors.
- [ ] Everything below the hero (Features, How it works, Footer, etc.) is unchanged from its current state.
- [ ] Nav + hero are responsive: mobile collapses nav into a drawer/menu, hero stacks to single column with the placeholder image below the copy.
- [ ] No raw hex values, default Tailwind colors, or arbitrary radius/shadow values introduced in the new markup — everything traces to `ui-context.md` tokens.
