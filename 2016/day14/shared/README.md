# AoC 2016 Day 14 Shared One-Time Pad Domain

## User / Consumer Guide

`2016/day14/shared` provides the pure-TypeScript salt parser, zero-allocation single-block MD5 stretching engine, sliding-window key confirmation ring buffer, and trace generator for AoC 2016 Day 14.

### Key Exports (`2016/day14/shared/index.ts`)

- `parseSalt(rawInput)` — Parses and validates a non-empty printable ASCII salt string (`1 <= length <= 40`, no internal whitespace).
- `computePadHashHex(salt, index, policy)` — Computes the 32-char lowercase MD5 hex digest (plus optional stretching rounds) for `(salt, index)`.
- `STANDARD_PAD_POLICY` / `STRETCHED_PAD_POLICY` — Immutable hash-stretching policies (`0` vs `2016` extra MD5 rounds).
- `OneTimePadSolver(policy, targetKeyCount)` — Implements `PuzzleSolver<string, number, PadTraceFrame>` with bounded trace sampling (`validateMaxSteps`, `sampleTraceIndices`).

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `parser.ts` -> `pad.ts` -> `index.ts`

- Uses a preallocated 1001-slot ring buffer (`triples: Int8Array(1001)`, `quints: Uint16Array(1001)`, `quintCounts: Int32Array(16)`) so keys are confirmed strictly in increasing index order without re-scanning the 1000-hash window.
- Visualization components live under `viz/` (`KeyStreamView.tsx`, `OneTimePadVisualizer.tsx`) and import from `../index` and `../../../../shared/viz`; `shared/index.ts` remains 100% pure TypeScript with zero `viz/` imports.
