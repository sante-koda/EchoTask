# issues

Read `context/AGENTS.md` before starting


In the EchoTask dashboard UI, make the following styling changes:

Sidebar — Change the left navigation sidebar background to green (keep it green in both light and dark mode — this is a fixed brand color, not theme-dependent).
Main page background — Remove the current green background/gradient on the main content area (the "Good morning, Asante" hero section and overall page canvas). This background should instead follow the app's theme system — dark background in dark mode, light background in light mode — using our existing theme tokens/CSS variables instead of a hardcoded color.
Stat cards — Keep the four overview cards (Total Meetings, Tasks Extracted, Hours Transcribed, Completion Rate) with their green background/accent styling — don't change these.
Recent Meetings cards/rows — Keep the green styling on the individual meeting entries (e.g. "Sprint Planning Meeting", "council meeting") as-is.

Only the outer page background and hero section should stop being hardcoded green and instead respect the current theme (dark/light). The sidebar, stat cards, and meeting list items should retain their green styling regardless of theme

use the same system rather than inventing new colors
