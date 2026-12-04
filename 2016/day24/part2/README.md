# Advent of Code 2016 — Day 24, Part 2: Air Duct Spelunking

## Consumer Overview

Finds the shortest orthogonal walk starting at digit `0` that visits every point of interest in the HVAC duct maze and returns to `0`.

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new DuctSpelunkingSolver(RETURN_TO_ORIGIN_POLICY)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) binding `RETURN_TO_ORIGIN_POLICY` with zero Part 1 imports and zero edits to shared domain or canvas code.
