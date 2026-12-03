# `2017/day06/shared` — Memory Reallocation Domain & Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode SVG visualizer for Advent of Code 2017 Day 6 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parseMemoryBanks`, `findRichestBank`, `redistributeOnce`, `detectReallocationCycle`, `traceReallocation`, `CYCLES_TO_REPEAT_POLICY`, `LOOP_LENGTH_POLICY`, `MemoryReallocationSolver`, and frozen trace types. Contains zero React/DOM imports.
- `viz/ReallocationVisualizer.tsx` & `viz/MemoryBanksView.tsx`: shared interactive memory-bank bar chart parameterized by `MemoryReallocationSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: `DEFAULT_MAX_TRACE_STEPS`, `ReallocationMode`, `CycleDetectionResult`, and `ReallocationTraceFrame`.
- `parser.ts`: `parseMemoryBanks` trims input, splits on whitespace, validates non-negative safe integers, and returns a frozen array.
- `reallocation.ts`: `O(N)` quotient+remainder `redistributeOnce`, `Map`-backed `detectReallocationCycle`, uniform trace sampling via `sampleTraceIndices` / `validateMaxSteps`, and `MemoryReallocationSolver`.
