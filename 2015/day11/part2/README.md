# AoC 2015 Day 11 — Part 2: Corporate Policy

## Consumer Guide
- `domain/solver.ts`: exports `solver = new PasswordExpirationSolver(2)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `rotations={2}` to the shared `PasswordVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all base-26 odometer increments, forbidden-letter jumps, and policy audits to `2015/day11/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
