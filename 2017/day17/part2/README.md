# 2017 Day 17 — Part 2: Spinlock (Value After Zero)

## Consumer Guide
- **Entrypoint**: `2017/day17/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day17/part2/domain/index.ts` exports `solver` (`SpinlockSolver` bound to `AFTER_ZERO_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the value immediately after `0` after `50,000,000` insertions.

## Maintainer Notes
- Delegates all parsing, `O(stepSize * log N)` skip-ahead index-1 tracking, trace generation, and vortex ring rendering to `2017/day17/shared/` with zero dependency on `part1/`.
