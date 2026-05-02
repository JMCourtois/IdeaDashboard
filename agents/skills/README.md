# Project-Local Skills

This folder vendors a curated subset of external agent skills for Startup Signal Radar refactoring and QA work.

The intended workflow is:

1. Use Matt Pocock's architecture skills to map modules, name domain concepts, and find deepening opportunities.
2. Use the TDD/diagnose skills for behavior-preserving refactors and hard bugs.
3. Use the GStack review, QA, and design skills as methodology references for engineering review, browser QA, and visual polish.

The original plan asked for `.agents/skills/`, but this local sandbox blocks creating a directory literally named `.agents`. The project-local fallback is `agents/skills/`.

## Selected Skills

### `mattpocock`

- `improve-codebase-architecture`: find shallow modules, duplicated seams, and testability friction.
- `tdd`: guide behavior-first red/green/refactor work.
- `diagnose`: build a reproducible feedback loop before fixing bugs.
- `grill-with-docs`: clarify domain language and capture durable decisions.
- `zoom-out`: map unfamiliar code areas before making local changes.

### `gstack`

- `plan-eng-review`: review architecture, data flow, tests, edge cases, and performance before implementation.
- `review`: static review workflow for changed code.
- `qa-only`: report-only web QA workflow.
- `investigate`: root-cause debugging workflow.
- `careful`: destructive-command safety reference.
- `guard`: full safety workflow reference.
- `freeze`: support dependency for `guard`.
- `design-review`: optional visual QA and design polish workflow.
- `plan-design-review`: plan-stage critique for UI/UX implementation plans.
- `design-consultation`: design-system source-of-truth workflow for creating or refreshing `DESIGN.md`.
- `design-shotgun`: optional future workflow for generating and comparing multiple design directions.

## Usage Notes

- Treat the GStack skills as local methodology references, not active automation. Do not run GStack setup scripts from this repo.
- Skip GStack's `design-html` skill for this app unless the project intentionally moves through standalone HTML mockups; Startup Signal Radar is implemented directly in Next.js and Tailwind.
- Prefer behavior-preserving refactors unless the user explicitly asks for product changes.
- Keep tests focused on public helpers and route behavior, not private implementation details.
