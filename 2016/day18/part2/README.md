# Advent of Code 2016 — Day 18, Part 2: Like a Rogue

## Consumer Overview

Computes the total number of safe tiles (`.`) across `400,000` rows of the Rule 90 trap-floor cellular automaton.

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new TrapFloorSolver(400_000)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) with zero Part 1 imports and zero edits to shared automaton or canvas code.
