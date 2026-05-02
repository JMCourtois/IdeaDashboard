# Startup Signal Radar Quality-Control Workflow

Use this workflow before meaningful refactors and after UI-heavy changes.

## 1. Architecture Pass

- Read `CONTEXT.md` first so source adapters, cache storage, relevance, scoring, and dashboard derivation stay separate.
- Use `agents/skills/mattpocock/improve-codebase-architecture` to look for shallow modules, duplicated derivations, and unclear names.
- Prefer deep modules with stable public helpers over broad component rewrites.

## 2. Test-First Refactor Pass

- Use `agents/skills/mattpocock/tdd` when touching pure logic such as cache writes, relevance filtering, thesis scoring, chart transforms, or dashboard data builders.
- Add behavior tests through public helpers before changing logic.
- Keep `NormalizedSignal` and cache JSON stable unless the user explicitly approves a migration.

## 3. React And Next.js Pass

- Use the Vercel React/Next checklist for Server Component boundaries, client component size, serialized props, and avoidable rerenders.
- Pages should read prepared server-side view data, not recompute full dashboard derivations.
- Client components should stay limited to interactivity, charts, forms, theme switching, and loading states.

## 4. Safety And Review Pass

- Use GStack `guard`, `careful`, and `review` as checklists for risky commands, regression review, and edge cases.
- Do not run GStack setup scripts from this repo.
- Do not make automatic API calls while reviewing or testing dashboard pages.

## 5. UX/UI Pass

- Use `design-consultation` to maintain `DESIGN.md`.
- Use `plan-design-review` before broad layout redesigns.
- Use `design-review` after visual changes to check spacing, contrast, hierarchy, mobile behavior, and chart readability.
- Keep the interface a quiet analytical tool, not a marketing landing page.

## 6. Verification

- Run `npm run lint`, `npm run test`, and `npm run build`.
- Smoke check `/dashboard`, `/opportunity-dashboard`, `/idea-ranking`, `/ideas`, `/youtube`, `/methodology`, and source pages.
- Verify light and dark mode on mobile and desktop. If browser automation is blocked, use route checks and screenshots as the fallback.
