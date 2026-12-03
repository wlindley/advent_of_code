# `2017/day10/shared` — Knot Hash Solver Policies & Visualizer

## Consumer Guide
Pure TypeScript Day 10 solver policies and shared HiDPI Canvas 2D circular-ring visualizer for Advent of Code 2017 Day 10 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parseCommaLengths`, `SINGLE_ROUND_POLICY`, `DENSE_HASH_POLICY`, `KnotHashSolver`, and frozen trace types. Zero React/DOM imports.
- `viz/KnotRingCanvas.tsx` & `viz/KnotHashVisualizer.tsx`: shared light-mode circular 256-mark ring visualizer bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: `DEFAULT_MAX_TRACE_STEPS`, `KnotMode`, and `KnotTraceFrame`.
- `parser.ts`: `parseCommaLengths` trims and validates comma-separated integer twist lengths in `[0, 256]`.
- `solver.ts`: delegates core ring/hash math to `2017/shared/knotHash` and sampling to `shared/core`, exposing `SINGLE_ROUND_POLICY`, `DENSE_HASH_POLICY`, and `KnotHashSolver`.
