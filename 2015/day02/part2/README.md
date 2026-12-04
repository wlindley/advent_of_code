# Advent of Code 2015 — Day 2, Part 2: I Was Told There Would Be No Math

## Consumer Overview

Computes total feet of ribbon required across all rectangular presents (smallest face perimeter plus cubic-foot bow volume).

- **Entrypoint**: `manifest` in [`index.ts`](./index.ts)
- **Solver**: `solver` in [`domain/solver.ts`](./domain/solver.ts) (`new GiftOrderSolver(RIBBON_LENGTH_POLICY)`)
- **Visualizer**: `Part2Visualizer` in [`viz/Part2Visualizer.tsx`](./viz/Part2Visualizer.tsx)

## Maintainer Notes

Thin configuration wrapper over [`../../shared`](../shared/README.md) binding `RIBBON_LENGTH_POLICY` with zero Part 1 imports and zero edits to shared domain or SVG code.
