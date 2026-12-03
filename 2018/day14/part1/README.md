# AoC 2018 Day 14 Part 1 — Chocolate Charts

## User Documentation
Simulates two elves generating recipe scores on a shared scoreboard starting at `[3, 7]` and returns the 10 scores produced immediately after `N` practice recipes.

- **Solver (`part1/domain/solver.ts`)**: `ChocolateChartsSolver` configured with `NEXT_TEN_POLICY`.
- **Manifest (`part1/index.ts`)**: registers metadata, official example `'9'` (`'5158916779'`), solver, and `Part1Visualizer`.
- **CLI**: `npm run aoc -- run 2018 14 1`

## Developer Documentation
- Thin wrapper over `2018/day14/shared`: `part1/domain/` contains zero duplicated simulation logic and zero React imports.
- `part1/viz/Part1Visualizer.tsx` delegates directly to `ChocolateVisualizer` with the Part 1 solver.
