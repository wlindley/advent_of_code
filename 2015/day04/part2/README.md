# Advent of Code 2015 — Day 4, Part 2: The Ideal Stocking Stuffer

## Consumer Overview

Mines the lowest positive integer nonce `n >= 1` such that `MD5(secretKey + n)` starts with at least six hexadecimal zeros.

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new AdventCoinSolver(6, DEFAULT_MAX_NONCE)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) and [`../../../shared/core/md5.ts`](../../../shared/core/md5.ts) with zero Part 1 imports and zero edits to shared mining or UI code.
