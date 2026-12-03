# 2018 Day 18 Part 2 — Settlers of The North Pole

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide a `.`/`|`/`#` lumber grid to compute the total resource value (`trees * lumberyards`) after 1,000,000,000 minutes.

## Maintainer Documentation
- Thin wrapper over `2018/day18/shared` binding `ONE_BILLION_MINUTES_POLICY` into `LumberSolver` and `LumberVisualizer`.
- Zero edits to `shared/` or `part1/`.
