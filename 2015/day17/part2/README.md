# AoC 2015 Day 17 — Part 2: No Such Thing as Too Much

## Consumer Guide
- `domain/solver.ts`: exports `solver = new EggnogContainerSolver(MIN_CONTAINERS_POLICY, TARGET_EGGNOG_LITERS)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `MIN_CONTAINERS_POLICY` to `EggnogVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all container parsing and 2D subset-sum DP to `2015/day17/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
