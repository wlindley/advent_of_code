# `2015/day01/shared` — Not Quite Lisp Domain & Elevation Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode Canvas 2D floor-elevation visualizer for Advent of Code 2015 Day 1.

- `index.ts`: pure TypeScript barrel exporting `parseElevatorInstructions`, `FINAL_FLOOR_POLICY`, `FIRST_BASEMENT_POLICY`, `ElevatorSolver`, `DEFAULT_MAX_TRACE_STEPS`, and frozen input/frame types. Zero React/DOM imports.
- `viz/ElevatorVisualizer.tsx` & `viz/ElevatorChartCanvas.tsx`: shared interactive elevation-profile visualizer parameterized by `ElevatorSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 240` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen value types (`ElevatorInput`, `ElevatorFrame`, `ElevatorPolicy`) and `DEFAULT_MAX_TRACE_STEPS = 240`.
- `parser.ts`: `parseElevatorInstructions` trims outer whitespace, rejects empty input or any character outside `(` / `)`, and returns a frozen `ElevatorInput`.
- `elevator.ts`: strategy policies (`FINAL_FLOOR_POLICY`, `FIRST_BASEMENT_POLICY`), `ElevatorSolver` (`parse`, `solve`, bounded `trace`), `sampleTraceIndices` sampling for both frames and per-frame `recentFloors` sparkline points, and `RangeError` when basement `-1` is never reached in `'first-basement'` mode.
