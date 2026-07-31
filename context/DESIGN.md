---
name: Professional Trust
colors:
  surface: '#faf8ff'
  surface-dim: '#d7d9ec'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f2ff'
  surface-container: '#ebedff'
  surface-container-high: '#e5e7fa'
  surface-container-highest: '#e0e1f4'
  on-surface: '#181b28'
  on-surface-variant: '#434654'
  inverse-surface: '#2d303e'
  inverse-on-surface: '#eff0ff'
  outline: '#737685'
  outline-variant: '#c3c6d6'
  surface-tint: '#1b55d0'
  primary: '#003594'
  on-primary: '#ffffff'
  primary-container: '#004ac6'
  on-primary-container: '#b8c8ff'
  inverse-primary: '#b4c5ff'
  secondary: '#0051d5'
  on-secondary: '#ffffff'
  secondary-container: '#316bf3'
  on-secondary-container: '#fefcff'
  tertiary: '#751f00'
  on-tertiary: '#ffffff'
  tertiary-container: '#9c2e02'
  on-tertiary-container: '#ffb9a4'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#dbe1ff'
  secondary-fixed-dim: '#b4c5ff'
  on-secondary-fixed: '#00174b'
  on-secondary-fixed-variant: '#003ea8'
  tertiary-fixed: '#ffdbd0'
  tertiary-fixed-dim: '#ffb59e'
  on-tertiary-fixed: '#3a0b00'
  on-tertiary-fixed-variant: '#842500'
  background: '#faf8ff'
  on-background: '#181b28'
  surface-variant: '#e0e1f4'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 0.25rem
  sm: 0.5rem
  md: 1rem
  lg: 1.5rem
  xl: 2rem
  gutter: 1rem
  margin-mobile: 1rem
  margin-desktop: 2.5rem
---

## Brand & Style
The design system is engineered for "Professional Trust," prioritizing clarity, reliability, and precision for enterprise-grade action tracking. The aesthetic leans into a **Corporate Modern** style with a focus on high-density information management and systematic hierarchy.

The visual language is characterized by a "Geometric Architecture," utilizing structured containers and rhythmic spacing to organize complex meeting data. The emotional response is one of calm authority—ensuring users feel in control of their commitments and deadlines. Subtle depth is achieved through a multi-tiered surface system rather than decorative effects, ensuring the interface remains performant and accessible.

## Colors
The color palette is anchored in deep sapphires and technical blues to reinforce a sense of stability. 

**Light Mode:** Employs a "cool-wash" approach where surfaces are tinted with blue to reduce ocular strain compared to pure white. It uses five distinct container levels to create visual separation without heavy borders.

**Dark Mode:** Shifts to a "Midnight" foundation. It explicitly avoids drop shadows, relying instead on 1px borders and ascending surface values (`container_lowest` to `container_highest`) to communicate elevation and focus.

## Typography
This design system utilizes **Inter** exclusively to leverage its exceptional legibility in data-heavy environments. 

- **Weight Strategy:** Use `SemiBold (600)` for interactive elements and section headers to ensure they stand out against body text.
- **Hierarchy:** Maintain a strict vertical rhythm. Headlines use slight negative letter-spacing to appear more cohesive at larger scales, while labels use positive letter-spacing to remain readable at small sizes.
- **Micro-copy:** Action items and timestamps should utilize `label-md` for secondary metadata to keep the interface clean.

## Layout & Spacing
The layout follows a **Fluid Grid** model with fixed-width sidebars for navigation. 

- **Desktop:** 12-column grid with 24px (1.5rem) gutters. Content is housed in `container_lowest` cards with `md` padding.
- **Mobile:** 4-column grid with 16px (1rem) margins. Components reflow vertically; sidebars collapse into a bottom sheet or "hamburger" drawer.
- **Spacing Rhythm:** All dimensions and offsets must be multiples of 4px to maintain the systematic "Geometric Architecture."

## Elevation & Depth
Depth is strictly semantic rather than mimetic.

- **Light Mode:** Use `surface_dim` for the background and `container_lowest` (Pure White) for the primary content cards to create "pop." Avoid shadows unless used for floating modals, which should use a soft 15% opacity blue-tinted shadow.
- **Dark Mode:** Shadows are prohibited. Separation is achieved through 1px strokes (Slate-800) and increasing the lightness of the surface color as the element "rises" toward the user. 
- **Borders:** Use 1px Slate-200 (Light) or Slate-800 (Dark) for structural division within sections.

## Shapes
The shape language transitions based on the color mode to optimize the "feel" of the interface:

- **Light Mode:** Uses `Level 2 (Rounded)`. Buttons and inputs have an 8px radius. Large cards and layout sections use 16px (rounded-lg) to soften the enterprise environment.
- **Dark Mode:** Switches to a `Level 1 (Soft)` approach. A tighter 4px radius is applied to inputs, navigation items, and table rows to provide a sharper, more technical aesthetic that feels precise in low-light conditions. Containers in dark mode remain at 8px.
- **Checkboxes:** Always use a 4px radius across both modes to maintain a crisp, functional look.

## Components
### Primary CTAs
- **Light:** 52px height, Solid Indigo (#2563EB), White text, 8px radius.
- **Dark:** 52px height, Brand Blue (#3b82f6), Deep Navy text (#002e6a), 4px radius.
- **Hover State:** Increase brightness by 5%; active state scale 0.98x.

### Input Fields
- **Light:** 1px Slate-200 border, `container_lowest` background. On focus: 2px Primary Blue (#004ac6) border.
- **Dark:** 1px Slate-700 border, `#1e293b` background. On focus: 2px Primary Tint (#adc6ff) border.
- **Typography:** Placeholder text uses `On-Surface-Variant` at 40% opacity.

### Cards & Feedback
- **Cards:** Use `rounded-lg` in Light mode and `rounded-md` in Dark mode. Padding should be consistent at `1.5rem`.
- **Status Chips:** Small, pill-shaped. Success (Emerald), Warning (Amber), Error (Rose). In Dark mode, chips use a 10% opacity background of their respective color with a high-contrast text label.
- **Action Tracker Rows:** Hovering over a list item should trigger a transition to `container_low` in Light mode and `container_high` in Dark mode.