# 2016 Day 8 Shared Domain & Visualizer

## User Guide

Shared simulation, readout policies, and interactive LCD visualizer for **Two-Factor Authentication** (Advent of Code 2016 Day 8).

- `parseScreenInstructions(rawInput)` parses `rect AxB`, `rotate row y=A by B`, and `rotate column x=A by B` lines into frozen `ScreenInstruction` records.
- `TwoFactorDisplaySolver(policy, width, height)` implements `PuzzleSolver`:
  - `LIT_PIXEL_COUNT_POLICY` counts total lit pixels (Part 1).
  - `DECODED_CODE_POLICY` decodes 5x6 canonical glyphs via `shared/core` `bitmapFont.ts` (Part 2).
- `TinyLcdVisualizer` renders a light-mode interactive LCD matrix (`LcdScreenView`) with 5-column cell dividers, active instruction highlights, lit count, and live glyph decoding preview.

## Developer Guide

- **Module DAG**: `types.ts` <- `parser.ts` <- `screen.ts` <- `index.ts`. `index.ts` is 100% pure TypeScript with zero `viz/` imports; UI components live exclusively under `viz/*.tsx`.
- **Buffer & Snapshot Invariants**: Simulation mutates an internal `Uint8Array(width * height)` buffer and emits shallow/row-frozen `DisplayTraceFrame` snapshots (never freezing `Uint8Array` instances).
- **Trace Sampling**: `trace(instructions, options)` captures the initial blank screen (`step: 0`) plus post-instruction states (`1..N`) sampled via `sampleTraceIndices` up to `DEFAULT_MAX_TRACE_STEPS` (`500`).
