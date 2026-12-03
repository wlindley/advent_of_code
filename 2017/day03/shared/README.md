# `2017/day03/shared` — Spiral Memory Domain & HiDPI Canvas Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode Canvas 2D spiral visualizer for Advent of Code 2017 Day 3 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parseSpiralTarget`, `spiralCoords`, `spiralManhattanDistance`, `computeStressTestCells`, `MANHATTAN_DISTANCE_POLICY`, `STRESS_TEST_POLICY`, `SpiralMemorySolver`, and frozen trace/coordinate types. Contains zero React/DOM imports.
- `viz/SpiralVisualizer.tsx` & `viz/SpiralCanvas.tsx`: shared interactive spiral visualizer parameterized by `SpiralMemorySolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen value types (`SpiralPoint`, `SpiralCell`, `SpiralTraceFrame`, `SpiralMode`) and `DEFAULT_MAX_TRACE_STEPS`.
- `parser.ts`: `parseSpiralTarget` trims input, enforces digits-only positive safe integers `>= 1`.
- `spiral.ts`: `O(1)` ring/leg coordinate projection via `bigintIsqrt`, 8-neighbor stress-test generator via `DIRS_8`, strategy policies (`MANHATTAN_DISTANCE_POLICY`, `STRESS_TEST_POLICY`), bounded `trace` via `sampleTraceIndices`/`validateMaxSteps`, and `SpiralMemorySolver`.
