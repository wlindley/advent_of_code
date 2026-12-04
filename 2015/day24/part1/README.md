# 2015 Day 24 Part 1 — It Hangs in the Balance

## Consumer Documentation

Balances package weights across three equal-weight sleigh compartments (`THREE_GROUP_POLICY`), minimizing Group 1 (Passenger) package count first and Group 1 `bigint` quantum entanglement second.

### Entrypoints
- `domain/solver.ts`: exports `solver = new SleighBalanceSolver(THREE_GROUP_POLICY)`.
- `viz/Part1Visualizer.tsx`: renders `SleighBalanceVisualizer` with `THREE_GROUP_POLICY`.
- `index.ts`: exports `manifest: PuzzlePartManifest` (`year: 2015`, `day: 24`, `part: 1`).

---

## Maintainer Documentation

Thin Part 1 composition wrapper delegating parsing, cardinality-first branch-and-bound, exact 2-way witness DP, trace sampling, and Canvas 2D balance visualization to `2015/day24/shared`.
- `domain/` is pure TypeScript with zero React/DOM imports.
- `viz/Part1Visualizer.tsx` binds `THREE_GROUP_POLICY` to `SleighBalanceVisualizer`.
