# Upstream Skill Sources

## Matt Pocock Skills

- Repository: `https://github.com/mattpocock/skills`
- Vendored commit: `b843cb5ea74b1fe5e58a0fc23cddef9e66076fb8`
- License: see `agents/skills/mattpocock/LICENSE`
- Selected paths:
  - `skills/engineering/improve-codebase-architecture`
  - `skills/engineering/tdd`
  - `skills/engineering/diagnose`
  - `skills/engineering/grill-with-docs`
  - `skills/engineering/zoom-out`

## GStack

- Repository: `https://github.com/garrytan/gstack`
- Vendored commit: `b512be7117eda1016f3ebf1fef0687f2c6b1cc37`
- License: see `agents/skills/gstack/LICENSE`
- Selected paths:
  - `plan-eng-review`
  - `review`
  - `qa-only`
  - `investigate`
  - `careful`
  - `guard`
  - `freeze`
  - `design-review`
  - `plan-design-review`
  - `design-consultation`
  - `design-shotgun`

## Maintenance

`design-html` is intentionally not vendored because this project does not currently use standalone HTML mockups as the implementation source of truth.

When refreshing these skills, update the vendored folders and this file in the same change. Keep the selection curated; do not vendor the full upstream repositories unless the project explicitly needs their runtime tooling.
