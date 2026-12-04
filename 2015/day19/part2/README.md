# AoC 2015 Day 19 — Part 2: Medicine for Rudolph

## Consumer Guide
- `domain/solver.ts`: exports `solver = new MedicineSolver(SYNTHESIS_STRATEGY)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: renders the shared `SynthesisVisualizer`.

## Maintainer Notes
- Thin wrapper delegating grammar compilation, exact sparse weighted CYK DP, and forward derivation reconstruction to `2015/day19/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
