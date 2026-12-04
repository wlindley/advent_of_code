# AoC 2015 — Day 23, Part 2: Opening the Turing Lock

## Consumer Overview
Executes the two-register (`a`, `b`) assembly program starting from `a = 1`, `b = 0` and reports the final value of register `b` upon halting.

- **Solver entrypoint**: `solver` in `domain/solver.ts` (`TuringLockSolver` bound to `ONE_INIT_POLICY`).
- **Manifest entrypoint**: `manifest` in `index.ts` (auto-discovered by `site/registry.ts`).
- **Visualizer**: `Part2Visualizer` in `viz/Part2Visualizer.tsx` (binds `ONE_INIT_POLICY` into `TuringLockVisualizer`).

## Maintainer Notes
Thin composition wrapper over `2015/day23/shared/` with zero imports from `part1/` and zero edits to shared VM execution logic.
