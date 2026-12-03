# `2016/day02/shared` — Bathroom Security Domain & Keypad Visualizer

## Consumer Guide
Pure TypeScript domain primitives and shared light-mode tactile keypad visualizer for Advent of Code 2016 Day 2.

- `index.ts`: pure TypeScript barrel exporting `parseKeypadLines`, `STANDARD_KEYPAD`, `DIAMOND_KEYPAD`, `decodeBathroomCode`, `BathroomSecuritySolver`, and frozen keypad/trace types. Zero React/DOM imports.
- `viz/KeypadVisualizer.tsx` & `viz/KeypadView.tsx`: shared interactive keypad visualizer parameterized by `BathroomSecuritySolver`, bounded to `DEFAULT_MAX_TRACE_STEPS = 48` frames with `<PlaybackControls>`.

## Maintainer Guide
- `types.ts`: frozen domain value types (`KeypadMode`, `MoveDir`, `KeypadPos`, `KeypadLayout`, `KeypadTraceFrame`) and `DEFAULT_MAX_TRACE_STEPS`.
- `parser.ts`: `parseKeypadLines` trims outer blank lines, rejects empty inner lines or non-`UDLR` characters, and returns frozen nested move arrays.
- `keypad.ts`: immutable `STANDARD_KEYPAD` (3x3) and `DIAMOND_KEYPAD` (5x5) layouts, `decodeBathroomCode`, bounded trace sampling via `sampleTraceIndices`/`validateMaxSteps`, and `BathroomSecuritySolver`.
