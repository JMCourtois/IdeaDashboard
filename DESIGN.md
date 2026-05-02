# Startup Signal Radar Design System

Startup Signal Radar is a decision dashboard for finding implementable business ideas from cached evidence. The interface should feel like a focused analyst workspace: calm, dense enough to scan, but never noisy.

## Product Feel

- Quiet B2B research tool, not a landing page.
- Evidence first: scores, sources, dates, and links should be easy to verify.
- Strategic thesis pages should prioritize the three current bets: BidIntel AI, AI Automation, and Menu Concierge.
- Source pages are raw inspection surfaces; dashboards are filtered decision surfaces.

## Layout

- Desktop uses a persistent left sidebar and a wide content canvas.
- Mobile must expose every route through a scrollable navigation rail.
- Use 8px-or-less radii for panels, buttons, badges, and charts.
- Prefer full-width sections and clear rows over nested cards.
- Repeated dashboard panels should use consistent title, description, content, and empty-state anatomy.

## Color And Theme

- Theme tokens live in `src/app/globals.css`.
- Light mode must keep dark text on white or near-white panels with visibly distinct borders.
- Dark mode should remain low-glare with clear muted text contrast.
- Source badges are theme-aware and should not depend on dark-only colors.
- Warning and danger states must use both color and text, never color alone.

## Typography

- Use the existing Geist font stack.
- Dashboard page titles are large enough to orient, while panel titles stay compact.
- Utility labels use uppercase, modest letter spacing, and strong contrast.
- Chart labels and table text must stay legible in both themes.
- Do not scale fonts with viewport width.

## Navigation

- Desktop navigation shows labels and icons.
- Mobile navigation shows icons plus short labels for every route in a horizontal rail.
- Active routes use accent color, not just background.
- Focus states must be visible for keyboard navigation.

## Charts

- Charts are decision aids, not decoration.
- Use only business-relevant qualified evidence on dashboards.
- Every chart panel needs a plain-language title, a short description, and a useful empty state.
- Axis labels should be short, readable, and not collide on mobile.
- Tooltips should use app tokens and avoid raw internal field names when possible.

## Interaction Rules

- External API calls happen only through explicit Run Query actions.
- Pages render from local JSON cache.
- Empty states should tell the user what action creates value next.
- Links to evidence should be visible and clearly clickable.
