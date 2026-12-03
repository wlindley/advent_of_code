# AoC 2016 Day 3 Part 2 — Squares With Three Sides

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Counts valid non-degenerate triangles when side lengths are grouped vertically in 3-row blocks within each column.

## Maintainer
Thin wrapper delegating all parsing, column-wise grouping, inequality evaluation, and visualization to `2016/day03/shared` with `COLUMN_GROUPING_POLICY`. Never imports from `part1/`.
