# AoC 2015 Day 13 — Part 2: Knights of the Dinner Table

## Consumer Guide
- `domain/solver.ts`: exports `solver = new DinnerTableSolver(INCLUDE_HOST_POLICY)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `INCLUDE_HOST_POLICY` to the shared `DinnerTableVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all graph parsing, neutral-host extension, and Held-Karp cycle solving (`shared/core/tsp`) to `2015/day13/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
