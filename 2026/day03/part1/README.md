# 2026 Day 3 Part 1 — Foggy Forest

## User / Consumer
- `index.ts` exports `manifest` registering the Part 1 solver (`FoggyForestSolver` with `AXIS_ALIGNED_SQUARE_POLICY`) and `Part1Visualizer`.
- `domain/solver.ts` parses a rectangular `#`/`.` grid and returns the number of axis-aligned four-tree squares.

## Developer / Maintainer
- Top-row tree pairs `(x1, y)` and `(x2, y)` fix side length `d = x2 - x1`; O(1) lookups verify `(x1, y + d)` and `(x2, y + d)` without allocating squares during counting.
- `Part1Visualizer` delegates to `ForestVisualizer` (`ForestCanvas` + `PlaybackControls`), bounding trace output to `DEFAULT_MAX_TRACE_STEPS = 500`.
