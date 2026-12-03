# AoC 2016 Day 6 Part 2 — Signals and Noise

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Recovers the original message by picking the least common letter in each column.

## Maintainer
Thin wrapper delegating line validation, per-column frequency ranking, and histogram visualization to `2016/day06/shared` with `LEAST_COMMON_POLICY`. Never imports from `part1/`.
