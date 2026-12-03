# AoC 2016 Day 15 Shared Kinetic Sculpture Domain

## User / Consumer Guide

`2016/day15/shared` provides the pure-TypeScript disc parser, polymorphic sculpture policy model, generalized Chinese Remainder Theorem solver, and capsule-drop trace generator for AoC 2016 Day 15.

### Key Exports (`2016/day15/shared/index.ts`)

- `parseDiscs(rawInput)` — Parses sequential `Disc #k has P positions; at time=0, it is at position S.` lines into frozen `DiscSpec[]`, validating `k = 1..N`, `P >= 1`, and `0 <= S < P`.
- `STANDARD_SCULPTURE_POLICY` / `EXTRA_11_SLOT_DISC_POLICY` / `createAppendedDiscPolicy(positions, startPosition)` — Immutable policies controlling whether an extra bottom disc is appended.
- `KineticSculptureSolver(policy)` — Implements `PuzzleSolver<readonly DiscSpec[], bigint, SculptureTraceFrame>` using `solveCongruences` and `modPositiveBigInt` from `shared/core`, with bounded drop-simulation tracing via `validateMaxSteps` and `sampleTraceIndices`.

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `parser.ts` -> `sculpture.ts` -> `index.ts`

- Each disc imposes `t ≡ modPositiveBigInt(-(id + startPosition), positions) (mod positions)`; `solveCongruences` yields the exact smallest non-negative `bigint` press time `t` and combined CRT period `M` even when moduli are non-coprime, throwing `Error('No button-press time aligns all discs')` on incompatible congruences.
- Visualization components live under `viz/` (`DiscShaftView.tsx`, `SculptureVisualizer.tsx`) and import from `../index` and `../../../../shared/viz`; `shared/index.ts` stays 100% pure TypeScript with zero `viz/` imports.
