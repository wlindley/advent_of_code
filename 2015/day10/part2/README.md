# AoC 2015 Day 10 — Part 2: Elves Look, Elves Say

## Consumer Guide
- `domain/solver.ts`: exports `solver = new LookAndSaySolver(50)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `rounds={50}` to the shared `LookAndSayVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all Uint8Array run-length encoding and trace generation to `2015/day10/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
