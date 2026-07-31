# SMAT High-Impact Hero Section | Design Specification

## 1. Visual Identity & Atmosphere
The hero section is designed to project "Next-Gen Agile Intelligence" through a high-contrast, premium dark mode aesthetic. It balances disciplined enterprise structure with modern, glowing visual accents to highlight the transformative power of the AI pipeline.

## 2. Color Palette (Dark Mode Foundations)
- **Background Core:** `#0b1326` (Deep Navy Surface)
- **Primary Accent:** `#4d8eff` (Electric Blue for "Validated" highlights)
- **Secondary Accent:** `#2563eb` (Solid Indigo for CTAs)
- **Text Primary:** `#ffffff` (Pure White for maximum legibility)
- **Text Secondary:** `#c2c6d6` (Soft Slate-Grey for body copy)
- **Success Glow:** `#00f2fe` (Cyan accents for "Parsing" and "Validated" states)

## 3. Typography (Inter System)
- **Main Headline:** 
  - Size: 72px / 4.5rem
  - Weight: 800 (Extra Bold)
  - Tracking: -0.02em
  - Feature: Split-color span for keywords.
- **Sub-headline/Body:**
  - Size: 18px / 1.125rem
  - Weight: 400 (Regular)
  - Line Height: 1.6
  - Color: On-Surface-Variant
- **Badge Label:**
  - Size: 12px (Uppercase)
  - Weight: 600
  - Style: Pill-shape with 10% alpha primary background.

## 4. Geometric Tokens
- **Parent Container:** Full-width bleed with internal `px-margin-desktop`.
- **CTA Buttons:** 
  - Height: 52px
  - Radius: 8px (Round Two)
  - Padding: `px-8`
- **Feature Mockup:**
  - Radius: 16px (Rounded Large)
  - Border: 1px subtle glass effect (`rgba(255,255,255,0.1)`)
  - Elevation: Deep ambient glow (Indigo-tinted shadow).

## 5. Interaction Mechanics
- **Primary CTA:** Solid Indigo fill with white text. Scale 0.98x on click.
- **Secondary CTA:** Outlined "Ghost" style. Transparent core with 1px white border.
- **Live State Mockup:** 
  - The "Parsing..." indicator uses a rhythmic pulse animation.
  - The audio waveform visualizer features a gradient-shifted stroke to simulate active voice ingestion.

## 6. Layout Composition
A classic 50/50 split-grid on desktop:
- **Left Column:** High-density copy stack (Badge > Headline > Body > CTA Group > Social Proof).
- **Right Column:** Large-scale product visualization showing the conversion from raw waveform to a "Ticket Created" agile card.