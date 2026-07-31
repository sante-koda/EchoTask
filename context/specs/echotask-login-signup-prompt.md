# Echotask — Login / Sign Up Page Design Prompt (Green Theme)

Implement the exact visual layout and styling described below for our **Echotask** login and sign up pages. Echotask is a product that transcribes audio meetings/minutes and provides AI-generated insights: summaries, tasks, key decisions, questions, and follow-ups. Use this context for the wording changes noted below — do not invent unrelated copy.

**COLOR DIRECTION:** The reference design uses a purple/pink/teal blurred gradient with a pink glossy sphere and a solid pink "Sign In" button. Replace ALL of that with our established brand green system (the same one used across the rest of the app — dashboard, landing page, etc.):

- Bright/lime green: `#8FE000`
- Dark green: from `#1F3D1A` down to `#0D1F0B`
- Every pink/purple/teal element in the reference (background blur blobs, glossy sphere colors, primary button) becomes a shade of this green system instead. Use CSS variables shared with the rest of the app so this stays consistent site-wide.

## 1. Overall Page Structure

The whole browser background is a very light neutral gray/lavender-gray blur (keep this neutral, do not make it green — only the elements explicitly called out below should be green). Centered on the page is one large rounded card (rounded corners ~32px, subtle drop shadow), split into **two side-by-side panels** of roughly equal width:

- **Left panel:** a decorative brand/marketing visual panel
- **Right panel:** the actual login/signup form, white background

Below this two-panel card, a third small rounded pill/bar spans the width of just the right panel (aligned under it), showing a small social proof strip.

## 2. Left Panel (decorative, ~50% width)

Background: a soft, blurred, cloud-like gradient made of large soft blobs of green tones — mix dark green `#1F3D1A`, mid green, and the bright lime `#8FE000`, blurred together softly (like a frosted glass/mesh gradient), rather than the purple/pink/teal blur in the reference. Keep it soft and light, not solid/flat.

Content layered on top of that background:
- Large, bold, oversized white/light text reading **"ECHOTASK"** spanning most of the panel width (very large font, bold, all caps, similar scale to the reference's "SMART AI") — this text should visually sit BEHIND a glossy 3D sphere graphic in the middle, so the sphere partially overlaps/covers the text
- Below/behind the main word, smaller semi-transparent white text reading a supporting word like **"TRANSCRIBE"** or **"INSIGHTS"** (partially hidden behind the sphere too), echoing the "ASSISTANCE" sub-text styling in the reference
- A glossy, reflective, translucent 3D sphere/orb graphic centered below the big text, using **green glass tones** instead of pink/teal — e.g. the top of the sphere is a bright lime-green glossy highlight, fading to a deeper forest green glass tone toward the bottom, with a bright white specular highlight/reflection on the upper-left of the sphere to sell the glossy 3D look
- Near the bottom of the panel, bold black (or dark) heading text: **"Intelligent Meeting Insights"**
- Below that, 2-3 lines of smaller gray subtext: something like **"Turn every recorded conversation into clear summaries, action items, key decisions, and follow-ups — automatically."**

## 3. Right Panel (login form, white background, ~50% width)

Top to bottom, left-aligned:
- Small rounded-square logo icon (white/light background, subtle border, rounded corners ~12px) with the Echotask "E" or waveform/icon mark inside, ~48x48px
- Large bold black heading: **"Welcome Back"**
- Small gray subtext below it: **"Sign in to access your meeting insights"**
- Form field 1, labeled **"Email"** above a rounded input box (light gray background, small mail icon on the left inside the input, placeholder text "you@example.com")
- Form field 2, labeled **"Password"** above a rounded input box (small lock icon on the left inside the input, dots as placeholder, small eye/show-password icon on the right inside the input)
- A row below the password field: a checkbox with label **"Remember me"** on the left, and a text link **"Forgot Password?"** on the right
- A large, full-width, pill-shaped **primary button** filled with the **green gradient** (dark green `#1F3D1A` to bright lime `#8FE000`, left to right), white bold text reading **"Sign In"**
- Below the button, small centered gray text: **"Or Continue With"**, with a thin horizontal divider line on either side of the text
- Below that, a full-width white pill-shaped secondary button with a thin gray border, containing the Google "G" logo icon and the text **"Google"**
- At the very bottom, centered small gray text: **"Don't have an account? Sign up"** — where "Sign up" is a bold/colored link (use the lime green `#8FE000` for this link color)

## 4. Social Proof Bar (below the two-panel card, aligned to the width of the right panel only)

A short rounded white bar containing:
- A small cluster of 3 overlapping circular user avatar photos on the left
- Next to them, bold black text: **"10 Million+ Users"** with smaller gray subtext below it: **"worldwide"**

(Keep this copy/stat as shown unless the team wants to change it — flag it as a placeholder they should confirm.)

## 5. Sign Up Page Variant

Implement a second version of the right panel for the **Sign Up** page, keeping the exact same left panel, layout, spacing, and styling as above, but with:
- Heading changed to **"Create Your Account"**
- Subtext changed to **"Start turning your meetings into actionable insights"**
- Form fields: **Name**, **Email**, **Password** (same input styling as above)
- Same "Remember me" row replaced with a checkbox for agreeing to Terms of Service (small text with a linked "Terms" and "Privacy Policy")
- Primary button text: **"Sign Up"** (same green gradient pill button style)
- Same "Or Continue With" + Google button
- Bottom text changed to: **"Already have an account? Sign in"** (with "Sign in" as the lime-green link)

## 6. Typography

- Font family: clean modern sans-serif (e.g. Inter or system-ui stack), matching the rest of the app
- Large decorative word on left panel: extra bold, very large, tight letter spacing, white/near-white
- Form headings: bold, black, large (~28px)
- Labels: small, medium-gray, uppercase or sentence case (match reference: sentence case, small, gray)
- Input placeholder text: light gray
- Buttons: bold, medium size text

## 7. Spacing & Sizing

- Outer card corner radius: ~32px
- Input field corner radius: fully rounded (pill-ish, ~16-20px)
- Button corner radius: fully rounded (pill)
- Panel internal padding: ~48-64px
- Gap between form fields: ~20-24px
- Icon buttons/logo mark: rounded corners ~12px

## 8. Implementation Notes for the Agent

- This is a rebrand: use **"Echotask"** as the product name everywhere on this page (logo mark, any alt text), and use the meeting-transcription/insights framing described above for headings and subtext — do not keep any wording referencing generic "AI assistance" or "unified inbox" from the reference, since those don't match our product.
- Use the same shared green CSS variables already defined for the rest of the app (`--color-gradient-start: #1F3D1A`, `--color-gradient-end: #8FE000`, `--color-accent: #8FE000`) for the button, sphere graphic, and sign-up link color — do not introduce new one-off color values.
- Keep the neutral light gray page background outside the card as-is; only the elements explicitly called out (left panel blur, sphere, primary button, "Sign up"/"Sign in" links) should use the green palette.
- Build both the Login and Sign Up pages as described, sharing the same left panel component so any future visual change to it updates both pages at once.
- Preserve responsive behavior: on smaller screens, stack the two panels vertically (decorative panel on top, form below) rather than side by side.
