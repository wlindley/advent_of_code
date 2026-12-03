# `2017/day05/shared` — Trampoline Maze Domain & HiDPI Canvas Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode Canvas 2D visualizer for Advent of Code 2017 Day 5 Parts 1 and 2.

- `index.ts`: pure TypeScript barrel exporting `parseJumpOffsets`, `captureWindowFrame`, `INCREMENT_ALWAYS_POLICY`, `STRANGER_OFFSET_POLICY`, `TrampolineMazeSolver`, and frozen trace types. Contains zero React/DOM imports.
- `viz/TrampolineVisualizer.tsx` & `viz/TrampolineCanvas.tsx`: shared interactive instruction-tape visualizer parameterized by `TrampolineMazeSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen trace frame interface (`TrampolineTraceFrame`), `TrampolineMode`, `DEFAULT_MAX_TRACE_STEPS`, and `MAX_LOCAL_WINDOW`.
- `parser.ts`: `parseJumpOffsets` normalizes CRLF/blank lines, enforces 32-bit signed integer bounds, normalizes `-0`, and freezes the output array.
- `trampoline.ts`: tight monomorphic `Int32Array` execution loops (`INCREMENT_ALWAYS_POLICY` and `STRANGER_OFFSET_POLICY`), uniform sampling via `sampleTraceIndices` / `validateMaxSteps`, and `TrampolineMazeSolver`.
