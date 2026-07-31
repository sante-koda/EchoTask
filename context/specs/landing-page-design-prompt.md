# Landing Page Redesign Prompt (Green Theme — Site-Wide)

Implement the exact visual design and layout described below for our landing page. Do NOT change any of our existing landing page copy, headings, testimonials, logos, or content — only apply this structure, styling, and color system to it.

**IMPORTANT COLOR DIRECTION:** The reference design this is based on uses a purple → pink → orange gradient theme. We do NOT want that. Replace every instance of that purple/pink/orange gradient (background frame, gradient text, gradient buttons) with our brand green instead, using these exact values:

- Primary bright/lime green: `#8FE000`
- Dark green (for gradients/depth): from `#1F3D1A` down to `#0D1F0B`
- Any element that was a purple-to-orange gradient in the reference should become a green gradient instead, transitioning from the dark green `#1F3D1A` to the bright lime green `#8FE000` (instead of purple-to-pink-to-orange)
- Any accent text or icon that was purple/pink should become the bright lime green `#8FE000`
- Keep all neutral colors (white, black, grays) exactly as described

**IMPORTANT SCOPE:** This green color system is not just for the landing page. Apply it as the single site-wide theme — replace any purple/pink/orange colors, gradients, or accents anywhere else in the app with this same green system, including on the **Login page** and **Sign Up page**, so the whole product looks consistent. Use the same CSS variables everywhere so future color changes only need to happen in one place.

## 1. Overall Page Frame

The entire browser background is a **diagonal green gradient** (dark green `#1F3D1A` in one corner blending through to the bright lime green `#8FE000` in the opposite corner) — this gradient is only visible as a thick rounded border/frame around the edges of the page (roughly 40-60px thick on all sides).

Inside that gradient frame sits the main content area: a large white (or very pale off-white/cream) rounded rectangle (rounded corners ~32px) that contains the entire page content edge-to-edge. Think of it as a big white card floating on top of the green gradient background, with the gradient peeking out around all four edges.

## 2. Top Navigation Bar

Inside the white content area, top row:
- **Left:** logo — a black rounded-square icon button (~40x40px, rounded corners ~12px) with a small white chat/comment-bubble icon inside, no text next to it
- **Center:** horizontal nav links, evenly spaced, plain black text, no background/pills: **How it works, Use cases, Features, Pricing, FAQ**
- **Right:** two circular icon buttons side by side — a login/arrow icon in a circle outline, and a user/profile icon in a circle outline (white background, thin gray border, ~40x40px each)

## 3. Hero Section (below nav, two columns: text left, visual collage right)

### Left column (headline + CTA):
- Large bold heading, 3 lines, big font size (~48-56px), tight line-height:
  - Line 1 in a **green gradient text fill** (dark green `#1F3D1A` fading to bright lime `#8FE000`, left to right) — this replaces the purple-to-orange gradient text in the reference
  - Lines 2-3 in solid black bold text
- Below the heading, one paragraph of smaller gray subtext (2 lines), describing the product
- Below that, two buttons side by side:
  - **Primary button:** pill-shaped (fully rounded), filled with the **green gradient** (dark green to lime green, left to right), white text, with a small circular play/arrow icon on the left side of the button text
  - **Secondary button:** pill-shaped, white background, thin gray border, black text, no icon
- Below the buttons, a small row of 3 short trust bullet points in gray text, each with a tiny checkmark or bullet icon, separated by small dot separators (e.g. "31-day free trial · No credit card required · Cancel anytime")

### Right column (visual collage):
A layered collage of rounded-square image cards and one central UI mockup card, arranged in a loose grid (not a strict grid — some cards overlap/float at different heights):
- Four small rounded-square photo thumbnails of people (video call style avatars), positioned at the four corners of the collage area, each with a small circular play/video icon badge in its bottom-left corner
- In the center, a taller vertical UI mockup card (white background, rounded corners, drop shadow) representing a "meeting recording" interface:
  - Small floating badge above it showing a star rating (e.g. "★★★★★ 5.0/5.0") with small subtext underneath
  - Card header: a small title like "End-of-Sprint Meeting" with a small "..." menu icon top-right
  - Below the header, an audio waveform visualization bar
  - Below that, a timestamp on the left (e.g. "00:05:39") and a small pill badge on the right reading "Analysing..." with a sparkle icon, using the **lime green** `#8FE000` as its accent color instead of any pink/purple
  - Below that, a floating chat/transcript card overlapping the bottom of the mockup: a small circular avatar, a name and timestamp, and 1-2 lines of transcript text, styled like a message bubble
  - A small circular connector icon/dot in lime green sits between the top-left photo thumbnail and the mockup card, visually "linking" them with a thin curved line

## 4. Bottom Promo Bar (full width, white background, sits below the hero, still inside the rounded content area but visually separated by a thin top border)

- Centered row of text: bold black text with a promo message (e.g. "Enjoy 50% off premium features for first 3 months — X days remaining")
- To the right of that text, a small link with a circular lime-green icon (arrow/rotate icon) and black text (e.g. "Start 14 days trial")

## 5. Logo Strip (below the promo bar, still white background)

A horizontal row of 5 partner/client logos, evenly spaced, each shown as: a small black icon + company name in black text, all same size and weight, muted/simple styling (not colored logos — flat black icon+text lockups).

## 6. Typography

- Font family: clean modern sans-serif (e.g. Inter or system-ui stack)
- Headings: bold, large, black (except the gradient-filled first line as described)
- Body/subtext: regular weight, medium gray
- Buttons: medium-bold weight

## 7. Spacing & Sizing

- Outer gradient frame thickness: ~40-60px on all sides
- White content area corner radius: ~32px
- Section padding inside content area: ~48-64px horizontal, ~48px vertical
- Button height: ~48-52px, fully rounded (pill)
- Photo thumbnail cards: rounded corners ~16-20px
- Central mockup card: rounded corners ~20px, subtle drop shadow

## 8. Implementation Notes for the Agent

- Do NOT change any existing landing page text, testimonials, product names, or partner logo names — only restyle to match this layout and the **green** color system above.
- Replace every purple/pink/orange color, gradient, or accent anywhere in the codebase (landing page, login page, sign up page, and any shared theme/design tokens file) with the green system described here. Do a full search for old gradient/color values and swap them so the whole app is visually consistent.
- Define shared CSS variables for the green system (e.g. `--color-gradient-start: #1F3D1A`, `--color-gradient-end: #8FE000`, `--color-accent: #8FE000`) in one central theme file, and reference them everywhere instead of hardcoding colors, so the login and sign up pages pick up the same theme automatically.
- If the login/sign up pages currently have their own separate gradient background or accent buttons, update those specific elements to use the same green variables — keep their existing layout and form fields untouched, only recolor them.
- Ensure the layout is responsive (collage/columns stack on mobile) but preserve the visual style and proportions described above on desktop.
