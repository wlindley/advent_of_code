# AoC 2015 — Day 24, Part 2: It Hangs in the Balance

## Consumer Overview
Partitions all package weights into four equal-weight compartments (passenger, left, right, trunk) minimizing Group 1 package count first and `BigInt` quantum entanglement second.

- **Solver entrypoint**: `solver` in `domain/solver.ts` (`SleighBalanceSolver` bound to `FOUR_GROUP_POLICY`).
- **Manifest entrypoint**: `manifest` in `index.ts` (auto-discovered by `site/registry.ts`).
- **Visualizer**: `Part2Visualizer` in `viz/Part2Visualizer.tsx` (binds `FOUR_GROUP_POLICY` into `SleighBalanceVisualizer`).

## Maintainer Notes
Thin composition wrapper over `2015/day24/shared/` with zero imports from `part1/` and zero edits to shared partitioning or branch-and-bound logic.
