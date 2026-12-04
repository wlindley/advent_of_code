# AoC 2015 Day 9 — Part 2: All in a Single Night

## Consumer Guide
- `domain/solver.ts`: exports `solver` configured with `LONGEST_ROUTE_OBJECTIVE`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `LONGEST_ROUTE_OBJECTIVE` to the shared `RouteVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all graph parsing and Held-Karp bitmask DP to `2015/day09/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
