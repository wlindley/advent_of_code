# Advent of Code 2016 — Day 25, Part 2: Clock Signal

## Consumer Overview

Advent of Code 2016 50th-star finale: verifies all 49 prerequisite stars are earned and renders the 50-star canopy illumination.

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`createFinaleSolver(50)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx) (`FinaleCanopyVisualizer`)

## Maintainer Notes

Thin finale wrapper reusing `shared/core` `createFinaleSolver(50)` and `shared/viz` `FinaleCanopyVisualizer` with zero Part 1 imports.
