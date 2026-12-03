# 2019 Day 24 Shared Eris Automaton

## Consumer Guide

`2019/day24/shared` exports a pure-TypeScript 25-bit cellular automaton engine for AoC 2019 Day 24 ("Planet of Discord"):

- `parseErisGrid(raw)` validates a 5×5 grid of `#` and `.` tiles into an immutable `ErisGrid` whose `mask` equals its Part 1 biodiversity rating and whose `bugCount` is computed dynamically via `popcount25`.
- `FLAT_REPEAT_POLICY` and `RECURSIVE_200_POLICY` (plus `createRecursivePolicy(minutes)`) parameterize `PlanetOfDiscordSolver` for Part 1 (first repeated flat layout) and Part 2 (200-minute recursive Eris levels).
- `shared/viz/ErisVisualizer.tsx` and `shared/viz/ErisGridSvg.tsx` provide light-mode interactive playback for both flat and recursive modes.

## Maintainer Architecture

- **Strict One-Way DAG**: `types.ts` -> `parser.ts` -> `automaton.ts` -> `policy.ts` -> `solver.ts` -> `index.ts`. `shared/index.ts` has zero `viz/` imports.
- **Bitwise Neighbor Tables**: `FLAT_NEIGHBOR_MASKS` and recursive `REC_SAME_MASKS` / `REC_OUTER_MASKS` / `REC_INNER_MASKS` are precomputed once at module load, enforcing `CENTER_CELL = 12` (`?` portal) as always empty in recursive mode.
- **Double-Buffered Recursive Simulation**: `runRecursiveSimulation` steps an `Int32Array` buffer of size `2 * minutes + 5`, expanding active bounds `[lo, hi]` only when outer/inner boundary levels become non-zero and optionally recording sampled `ErisTraceFrame` snapshots in one pass.
