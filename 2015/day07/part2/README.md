# AoC 2015 Day 7 — Part 2: Some Assembly Required

## Consumer Guide
- `domain/solver.ts`: exports `solver` configured with `FeedbackOverridePolicy('b')` targeting wire `a`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `FeedbackOverridePolicy('b')` and `targetWire="a"` to the shared `CircuitVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all parsing, topological evaluation, and immutable wire overrides to `2015/day07/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
