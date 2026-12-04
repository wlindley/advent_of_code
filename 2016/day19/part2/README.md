# Advent of Code 2016 — Day 19, Part 2: An Elephant Named Joseph

## Consumer Overview

Identifies the winning Elf in the White Elephant circle when each remaining Elf steals all presents from the Elf directly across the circle (breaking ties to the left).

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new JosephusSolver(STEAL_ACROSS_POLICY)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) binding `STEAL_ACROSS_POLICY` with zero Part 1 imports and zero edits to shared domain or canvas code.
