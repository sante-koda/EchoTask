# Dashboard UI Redesign Prompt
Read `context/AGENTS.md` before starting
Implement the following exact visual design system for our dashboard. Do NOT change any of the existing data, labels, or content in our app — only apply this layout, styling, colors, spacing, and component structure to it. Follow every instruction below precisely; do not substitute similar colors, fonts, or spacing values.

## 1. Overall Page Structure

The page has three horizontal zones:
1. A **left vertical icon sidebar** (fixed, full height, narrow ~72px wide)
2. A **top header bar** (full width, spans the remaining space to the right of the sidebar)
3. A **main content area** below the header, split into a **left/center column** (wider, ~65% width) and a **right column** (narrower, ~35% width), arranged in a responsive grid of cards

The whole page sits on a light gray background: `#EEF0F2` (a soft neutral gray, not white). All cards/panels are pure white `#FFFFFF` with large rounded corners (`border-radius: 20px`) and sit on top of that gray background, giving a "floating card" look. Cards have a very subtle drop shadow (e.g. `box-shadow: 0 4px 12px rgba(0,0,0,0.04)`).

Overall corner radius rule: **every** card, button, input, and image thumbnail uses large rounded corners (16px–24px). Nothing in this design has sharp corners.

## 2. Color Palette (use these exact values)

- Background (page): `#EEF0F2`
- Card/panel background: `#FFFFFF`
- Primary brand green (bright/lime): `#8FE000` (used for primary buttons, active nav pill, chart bars, progress bar, positive stat arrows)
- Dark green (gradient/dark accent): `#1F3D1A` to `#0D1F0B` — used specifically on the "Total Earnings" stat card, which has a **diagonal dark green gradient background** (dark forest green in one corner fading to black in the opposite corner), with white text on top and the bright lime green `#8FE000` used only for the small percentage-change badge on that card
- Primary text (headings): near-black `#1A1A1A`
- Secondary/muted text: gray `#8A8F98`
- Positive value / up arrow text: green `#3DBE64` (small badges showing "↑ x% this month")
- Negative value / down arrow text: red `#E5484D` (small badge showing "↓ x% this month")
- Dark near-black pill (used for the active nav tab and one dark UI element like a payment card): `#141414`
- Borders/dividers: very light gray `#EDEEF0`

## 3. Sidebar (left, ~72px wide, full page height, white background)

Top to bottom, vertically centered icons, generously spaced (~24px gap between icons):
- Sun/moon toggle icon at the very top (light/dark mode toggle) — stacked sun icon above a moon icon in a small pill
- Then a gap, then a **dark rounded-square icon button** (this one is the "active/selected" state — solid black rounded square ~40x40px with a white grid/dashboard icon inside) — this represents the current page
- Below that, a plain row of outline icons (not filled, no background), evenly spaced top to bottom: a calendar icon, a mail/envelope icon, a document/list icon, a people/users icon, a briefcase icon, a bell icon
- At the very bottom of the sidebar: a question mark/help icon in a circle outline, and below it a logout/exit icon

Sidebar icons are all simple black/dark gray line icons except the one active dark square button. No text labels in the sidebar, icons only.

## 4. Top Header Bar

Left side: 
- Company logo: a small circular green icon (rounded green circle badge) followed by the company/product name in bold black text next to it.
- To the right of the logo, a horizontal nav menu with these exact items in order: **Overview, Activity, Manage, Program, Account, Reports**. 
  - "Overview" is the active tab: it has a solid black/dark rounded pill background (`#141414`) with white text.
  - All other nav items are plain gray text on transparent background, no pill.

Right side (in this order from left to right):
- A circular search icon button (outline circle, magnifying glass icon)
- A circular notification bell icon button with a small red dot indicator badge in the corner
- A circular "info" (i) icon button
- A user profile chip: circular avatar photo, then two lines of text next to it — bold name on top, gray email address below it — with a small dropdown chevron arrow at the far right

All these header icon buttons are circular, white background, thin light gray border, roughly 40x40px.

## 5. Greeting Section (below header, left-aligned, full width)

- Large bold heading, e.g. "Good morning, [Name]" — big black bold text (~28-32px)
- Directly below it, one line of smaller gray subtext describing the page purpose

## 6. Main Grid Layout (below the greeting)

The content area below the greeting is a **3-column-equivalent grid** split like this:

### Column A (left, widest of the three sections, roughly 30% of content width):
A single tall card containing:
- Small gray label "Total Balance" with a small flag/currency icon and dropdown chevron aligned to the top-right of this card
- Very large bold black number showing the balance (large ~32px font)
- A small green up-arrow percentage badge below it (e.g. "↑ 5% than last month") — green text, small font
- Two side-by-side pill buttons below: a **solid lime-green button** with a transfer/swap icon and label "Transfer" (this is the primary action button — bright green `#8FE000` background, black or dark text, fully rounded pill shape), and next to it a **white/outline secondary button** with a different icon and label "Request" (white background, thin gray border, black text, same pill shape)
- Below the buttons, a divider, then a "Wallets" section header with small gray text showing wallet count (e.g. "Total 6 wallets")
- Below that, a horizontally scrollable or stacked row of small wallet cards, each showing: a small circular flag icon, currency code (e.g. USD, EUR, GBP), the balance amount, a spending limit line, and a small colored status badge ("Active" in green text, or "Inactive" in gray/red text)

Directly below this card, in the same column, a second card:
- "Monthly Spending Limit" label
- A horizontal rounded progress bar (green fill `#8FE000` on light gray track) showing how much of the limit is used
- Below the bar, small gray text on the left showing amount spent, and on the right showing the total limit

Below that, a third card in the same column:
- Header row: "My Cards" label on the left, small "+ Add new" text link with a plus icon on the right
- Below, two side-by-side dark rounded card visuals (like physical credit/debit cards), each with:
  - A small "Active" pill badge in the top-left corner (white pill, black text)
  - A colored circular dot in the top-right (e.g. orange/red circle — like a card network logo placeholder)
  - Masked card number at the bottom ("Card Number", then dots and last 4 digits)
  - Expiry date and CVV or a small decorative sparkle icon depending on the card
  - These card backgrounds are dark (charcoal/black), giving contrast against the white container

### Column B (center, roughly 40% of content width):
A 2x2 grid of four small stat cards (equal size), in this exact order:
1. **Total Earnings** — this ONE card has the special dark green diagonal gradient background described in the palette section, with white text, a small white "Total Earnings" label with a small calendar/icon, a large white bold dollar number, and a lime-green pill badge showing "↑ X% This month"
2. **Total Spending** — white card, gray label "Total Spending" with small wallet icon, large black bold number, small red down-arrow badge "↓ X% This month"
3. **Total Income** — white card, gray label with small icon, large black bold number, small green up-arrow badge "↑ X% This month"
4. **Total Revenue** — white card, gray label with small icon, large black bold number, small green up-arrow badge "↑ X% This month"

Below this 2x2 grid, in the same center column, a wide card:
- "Recent Activities" header on the left, and on the right a search input box (rounded, with search icon and placeholder text "Search") plus a "Filter" button/link with a filter icon
- Below, a data table with a checkbox column on the far left, then columns: **Order ID, Activity, Price, Status, Date**, and a "..." overflow menu icon at the end of each row
  - The "Activity" column shows a small colored square icon next to each activity name (different colored icon per row)
  - The "Status" column shows a colored dot + label: green dot "Completed", yellow/orange dot "Pending", blue dot "In Progress"
  - Table rows have generous vertical padding and a light divider line between rows, no heavy borders

### Column C (right, roughly 30% of content width):
A single tall card:
- "Total Income" header (or relevant title) with small subtext description below it, and a small icon button top-right
- Small legend with two dots: green dot labeled "Profit", black dot labeled "Loss"
- A **bar chart** below: paired vertical bars for each month (Jan–Aug), where each month has two bars side by side — one bright lime green `#8FE000` bar (profit) and one black/dark bar (loss), varying heights. Y-axis has light gray gridlines with labels (10k, 20k, 30k, 40k, 50k). X-axis shows month abbreviations.

## 7. Typography

- Font family: a clean modern sans-serif (e.g. Inter, or system-ui/-apple-system sans-serif stack)
- Headings: bold, near-black
- Body/labels: regular weight, gray
- Numbers/stats: bold, larger size, black (except on the dark gradient card, where they're white)

## 8. Spacing & Sizing Rules

- Page padding: ~32px around the whole content area
- Gap between cards in the grid: ~20-24px
- Card internal padding: ~24px
- All icon buttons: circular, ~40x40px
- Border radius: 20-24px for large cards, 12-16px for small elements/buttons/badges, fully rounded (pill) for buttons and progress bars

## 9. Implementation Notes for the Agent

- Do NOT alter any existing text content, numbers, labels, or data currently in our dashboard — only restyle it to match this design system and layout structure.
- If a section described above doesn't exist in our current dashboard, either omit it or adapt the closest equivalent section we do have into that visual slot — ask before inventing new data.
- Use CSS variables for all colors listed above so they're easy to adjust later (e.g. `--color-bg`, `--color-card`, `--color-primary-green`, `--color-dark-pill`, `--color-positive`, `--color-negative`).
- Ensure the layout is a responsive grid (stacks to single column on mobile) but preserve the exact proportions and styling described above on desktop.
