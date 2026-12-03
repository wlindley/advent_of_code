# 2016 Day 6 Shared Domain & Visualizer

Reusable domain logic and visualization components for Advent of Code 2016 Day 6 (*Signals and Noise*).

## Consumer Usage

- `parseSignalLines(rawInput)` validates non-empty, equal-width lowercase ASCII (`^[a-z]+$`) transmission lines into a frozen `readonly string[]`.
- `validateSignalLines(lines)` enforces the same non-empty, lowercase, uniform-width invariants directly on `readonly string[]` inputs.
- `RepetitionCodeSolver` implements `PuzzleSolver<readonly string[], string, SignalTraceFrame>` parameterized by a `ColumnSelectionPolicy`:
  - `MOST_COMMON_POLICY`: selects the highest-frequency character per column (ties broken `a -> z`).
  - `LEAST_COMMON_POLICY`: selects the lowest-frequency character present per column (ties broken `a -> z`).
- `SignalVisualizer` + `ColumnHistogramView` display decoded message slots, the active column's ranked frequency histogram, mode badge, and `PlaybackControls` without `.card` or `<InputRunner>` wrappers.

## Architecture & Invariants

- **Strict One-Way DAG**: `shared/index.ts` exports pure TypeScript domain symbols only and never imports `viz/`.
- **Shared Core Reuse**: Tallies column characters via `countFrequencies` and caps trace snapshots via `validateMaxSteps` + `sampleTraceIndices` from `shared/core`.
- **Immutable Snapshots**: Every parsed line array, `FrequencyEntry`, `rankedEntries` list, and `SignalTraceFrame` is frozen via `Object.freeze`.
