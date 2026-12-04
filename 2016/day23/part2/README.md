# Advent of Code 2016 — Day 23, Part 2: Safe Cracking

## Consumer Overview

Executes the self-modifying Assembunny safe-cracking program initialized with `12` eggs in register `a`, accelerating nested multiplication loops via peephole folding.

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new SafeCrackingSolver(12)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) and [`../../../shared/assembunny`](../../shared/assembunny/README.md) with zero Part 1 imports and zero edits to shared VM or visualizer code.
