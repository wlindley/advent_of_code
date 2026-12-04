# 2015 Day 18 Shared — Yard Light Automaton

## User / Consumer Documentation

Provides the pure TypeScript cellular automaton, solver wrapper, and shared interactive canvas visualizer for Advent of Code 2015 Day 18 (*Like a GIF For Your Yard*).

- `parseLightGrid(input)`: parses a rectangular `#`/`.` grid into a row-major `Uint8Array` (`LightGridSpec`).
- `STANDARD_CORNER_POLICY` / `STUCK_CORNERS_POLICY`: corner-pinning strategies for Part 1 (unmodified B3/S23) and Part 2 (four corners forced ON before generation 0 and after each step).
- `countLitAfterGenerations(spec, generations, policy)`: fast zero-snapshot ping-pong runner returning the final lit-cell count.
- `simulateYardLife(spec, generations, policy, maxSteps)`: returns uniformly sampled `YardTraceStep` snapshots (bounded by `maxSteps`, preserving generation `0` and `generations`).
- `YardLifeSolver`: `PuzzleSolver<string, string, YardTraceStep>` parameterized by `CornerPolicy` and `generations`.
- `viz/YardLifeVisualizer` & `viz/YardLifeCanvas`: HiDPI Canvas 2D grid matrix + population history sparkline + `PlaybackControls`.

## Developer / Maintainer Documentation

- **Architecture**: `types.ts` -> `automaton.ts` -> `solver.ts` -> `index.ts` (strict acyclic pure TS; zero React/DOM imports in `shared/index.ts`).
- **Invariants**:
  - Grids use 1-cell zero-padded `(width + 2) * (height + 2)` `Uint8Array` ping-pong buffers so the 8-neighbor sum is completely branch-free.
  - `Uint8Array` instances are never frozen (`Object.freeze` on typed arrays throws `TypeError` in JS/V8).
  - `policy.apply` executes before generation 0 and immediately after each step `g = 1..generations`; `births` and `deaths` are measured relative to generation `g - 1`.
