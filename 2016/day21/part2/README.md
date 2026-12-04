# Advent of Code 2016 — Day 21, Part 2: Scrambled Letters and Hash

## Consumer Overview

Unscrambles the target password `"fbgdceah"` by inverting each scrambling operation in reverse order.

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new ScramblerSolver('fbgdceah', 'reverse')`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) with zero Part 1 imports and zero edits to shared domain or visualization code.
