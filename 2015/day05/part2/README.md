# Advent of Code 2015 — Day 5, Part 2: Doesn't He Have Intern-Elves For This?

## Consumer Overview

Counts candidate strings satisfying Santa's V2 rules: a non-overlapping repeated 2-letter pair and a letter repeating with one character in between.

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new NiceStringsSolver(V2_NICE_POLICY)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) binding `V2_NICE_POLICY` with zero Part 1 imports and zero edits to shared classification or UI code.
