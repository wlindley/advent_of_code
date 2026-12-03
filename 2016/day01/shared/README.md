# `2016/day01/shared` — No Time for a Taxicab Domain & Street Grid Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode Canvas 2D city grid visualizer for Advent of Code 2016 Day 1.

- `index.ts`: pure TypeScript barrel exporting `parseTaxicabInstructions`, `manhattanDistance`, `FINAL_DESTINATION_POLICY`, `FIRST_REVISIT_POLICY`, `TaxicabSolver`, and frozen trace/instruction types. Zero React/DOM imports.
- `viz/TaxicabVisualizer.tsx` & `viz/StreetGridCanvas.tsx`: shared interactive street-grid visualizer parameterized by `TaxicabSolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen value types (`TaxicabInstruction`, `GridPoint`, `TaxicabTraceFrame`) and `DEFAULT_MAX_TRACE_STEPS`.
- `parser.ts`: `parseTaxicabInstructions` trims comma-separated tokens, validates `/^([LR])(\d+)$/` with safe positive integer counts, and returns a frozen array.
- `taxicab.ts`: strategy policies (`FINAL_DESTINATION_POLICY`, `FIRST_REVISIT_POLICY`), `manhattanDistance`, bounded trace sampling via `sampleTraceIndices`/`validateMaxSteps`, and `TaxicabSolver`.
