# 2017 Day 19 — Part 2: A Series of Tubes (Total Steps)

## Consumer Guide
- **Entrypoint**: `2017/day19/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day19/part2/domain/index.ts` exports `solver` (`TubesSolver` bound to `STEP_COUNT_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the total step count from the top entry pipe through the final terminal cell.

## Maintainer Notes
- Delegates all whitespace-preserving grid parsing, path following, trace sampling, and HiDPI canvas rendering to `2017/day19/shared/` with zero dependency on `part1/`.
