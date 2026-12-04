# AoC 2015 Day 18 — Part 2: Like a GIF For Your Yard

## Consumer Guide
- `domain/solver.ts`: exports `solver = new YardLifeSolver(STUCK_CORNERS_POLICY, DEFAULT_STEPS)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `STUCK_CORNERS_POLICY` to `YardLifeVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all grid parsing and zero-padded Game of Life simulation to `2015/day18/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
