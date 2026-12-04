# Advent of Code 2015 — Day 3, Part 2: Perfectly Spherical Houses in a Vacuum

## Consumer Overview

Counts distinct houses receiving at least one present when Santa and Robo-Santa start together at `(0, 0)` and alternate executing directional moves.

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new DeliverySolver(2)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) binding `courierCount = 2` with zero Part 1 imports and zero edits to shared domain or canvas code.
