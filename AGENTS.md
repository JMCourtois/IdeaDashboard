<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project Refactor Workflow

Project-local skills live in `agents/skills/`. The original hidden `.agents` folder name is blocked in this local sandbox, so use the visible `agents/` folder.

- Use `agents/skills/mattpocock/improve-codebase-architecture` before larger refactors.
- Use `agents/skills/mattpocock/tdd` for behavior-preserving logic changes.
- Use `agents/skills/mattpocock/diagnose` or `agents/skills/gstack/investigate` for bugs.
- Use `agents/skills/gstack/plan-eng-review`, `review`, and `qa-only` as review and QA checklists.
- Use `agents/skills/gstack/plan-design-review`, `design-consultation`, and `design-review` for UI/UX plans, design-system maintenance, and visual QA.
- Treat GStack skills as methodology references only; do not run GStack setup scripts from this repo.
