# 2017 Day 19 Shared Routing Engine & Visualizer

## User / Consumer Guide

`2017/day19/shared/` provides the whitespace-preserving ASCII routing diagram parser, deterministic packet-walking engine, metric policies (`LETTERS_POLICY` and `STEP_COUNT_POLICY`), and shared Canvas 2D playback visualizer for AoC 2017 Day 19 ("A Series of Tubes").

### Public API (`index.ts`)

- `parseTubeDiagram(raw)`: Splits on `\r?\n`, drops only completely blank leading/trailing lines while preserving leading indentation on every row, right-pads ragged rows to uniform width, validates characters (`[ |\-+A-Z]`), and locates the unique entry `'|'` on row `0`.
- `walkTubes(diagram)`: Walks the packet from `(0, startCol)` heading `'down'`, collecting letters, turning 90 degrees at `'+'`, crossing perpendicular `'|'`/`'-'` tracks straight, and guarding against ambiguous corners and cycles.
- `TubesSolver(policy)`: `PuzzleSolver` implementation parameterized by `TubeMetricPolicy<TAnswer>`.
  - `LETTERS_POLICY`: Evaluates Part 1 (`result.letters`).
  - `STEP_COUNT_POLICY`: Evaluates Part 2 (`result.totalSteps`).
- `DEFAULT_MAX_TRACE_STEPS`: Default trace frame cap (`48`).

### Shared Visualization (`viz/`)

- `TubeMapCanvas`: HiDPI Canvas 2D renderer displaying the full tube network, traversed packet path, collected/remaining letter waypoints, and active packet marker.
- `TubeVisualizer`: Interactive playback wrapper using `usePlayback` and `PlaybackControls`.

## Developer / Maintainer Notes

- **Indentation invariant**: Leading horizontal spaces are semantic in Day 19 diagrams. `parseTubeDiagram` never calls `.trim()` on retained lines; it only trims leading/trailing all-blank lines.
- **Strict module DAG**: `shared/index.ts` is pure TypeScript with zero `viz/` imports; `shared/viz/` imports only from `../index` and `../../../../shared/viz`.
