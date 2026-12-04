# AoC 2016 Day 18 Part 1: Like a Rogue

## User Guide

- **Input**: A single non-empty row of `.` (safe) and `^` (trap) tiles.
- **Output**: Total number of safe tiles across `40` rows (including the initial row).
- **Visualizer**: Animates the Rule 90 (`next = left !== right`) cellular automaton row by row, highlighting the active row and tracking per-row safe/trap counts, cumulative safe tiles, and overall trap ratio.

## Developer Guide

- `domain/solver.ts` exports `solver = new TrapFloorSolver(40)` from `2016/day18/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `TrapFloorVisualizer` in `2016/day18/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by `site/registry.ts`.
