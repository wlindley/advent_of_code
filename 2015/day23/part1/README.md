# 2015 Day 23 Part 1 — Opening the Turing Lock

## Consumer Documentation

Executes an assembly program on two arbitrary-precision registers initialized to `a = 0, b = 0` and reports the final decimal value of register `b` upon halting.

### Entrypoints
- `domain/solver.ts`: exports `solver = new TuringLockSolver(ZERO_INIT_POLICY, DEFAULT_MAX_EXEC_STEPS)`.
- `viz/Part1Visualizer.tsx`: renders `TuringLockVisualizer` with `ZERO_INIT_POLICY`.
- `index.ts`: exports `manifest: PuzzlePartManifest` (`year: 2015`, `day: 23`, `part: 1`).

---

## Maintainer Documentation

Thin Part 1 wrapper delegating parsing, instruction dispatch, infinite-loop guarding, trace sampling, and Canvas 2D visualization to `2015/day23/shared`.
- `domain/` is pure TypeScript with zero React/DOM imports.
- `viz/Part1Visualizer.tsx` binds `ZERO_INIT_POLICY` to `TuringLockVisualizer`.
