# AoC 2016 Day 18 Shared Trap Floor Domain

## User / Consumer Guide

`2016/day18/shared` provides the pure-TypeScript trap-floor input parser, bitset-packed Rule 90 cellular automaton engine, and `TrapFloorSolver` for AoC 2016 Day 18.

### Key Exports (`2016/day18/shared/index.ts`)

- `parseTrapFloor(raw)` — Trims outer whitespace and validates a single non-empty row containing only `.` (safe) and `^` (trap) tiles.
- `packRow(row)` / `unpackRow(words, width)` — Convert between `.`/`^` strings and little-endian `Uint32Array` bitsets (`1` = `^`).
- `advanceRow(prev, next, lastWordMask)` — Computes the next Rule 90 row (`left !== right`) in-place across word boundaries and returns its trap count via `popcount32`.
- `TrapFloorSolver(rowCount)` — Implements `PuzzleSolver<TrapFloorInput, string, TrapFloorFrame>` with zero-allocation two-buffer solving and bounded 40-row rolling-window tracing.

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `parser.ts` -> `automaton.ts` -> `index.ts`

- Each tile's next state depends on `(left, center, right)` traps: `^^.`, `.^^`, `^..`, `..^`, which simplifies algebraically to `left ^ right` (Rule 90), independent of `center`.
- Off-edge left and right neighbors are safe (`0`); unused high bits in the final `Uint32Array` word are masked with `lastWordMask` after each step so cross-word right shifts never leak traps.
- Visualization components live under `viz/` (`TrapFloorCanvas.tsx`, `TrapFloorVisualizer.tsx`) and are never imported by `shared/index.ts`.
