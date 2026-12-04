# Advent of Code 2016 — Day 22, Part 2: Grid Computing

## Consumer Overview

Computes the minimum number of adjacent storage-node moves required to shift goal data from `(maxX, 0)` to `(0, 0)` using exact Joint A* over `(goalIdx, emptyIdx)`.

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new GridClusterSolver(GOAL_TRANSFER_STEPS_POLICY)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) binding `GOAL_TRANSFER_STEPS_POLICY` with zero Part 1 imports and zero edits to shared domain or canvas code.
