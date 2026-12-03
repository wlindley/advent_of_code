# 2016 Day 1 — Part 2: No Time for a Taxicab (First Revisit)

## Consumer Guide
- **Entrypoint**: `2016/day01/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2016/day01/part2/domain/index.ts` exports `solver` (`TaxicabSolver` bound to `FIRST_REVISIT_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the Manhattan distance to the first block intersection visited twice.

## Maintainer Notes
- Delegates all instruction parsing, unit-step walk tracking, trace sampling, and HiDPI street-grid canvas rendering to `2016/day01/shared/` with zero dependency on `part1/`.
