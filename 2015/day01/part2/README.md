# Advent of Code 2015 — Day 1, Part 2: Not Quite Lisp

## Consumer Overview

Finds the 1-indexed instruction position where Santa first reaches the basement (`floor === -1`).

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new ElevatorSolver(FIRST_BASEMENT_POLICY)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) binding `FIRST_BASEMENT_POLICY` with zero Part 1 imports and zero edits to shared domain or canvas code.
