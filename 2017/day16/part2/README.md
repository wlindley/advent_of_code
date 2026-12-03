# 2017 Day 16 — Part 2: Permutation Promenade (One Billion Dances)

## Consumer Guide
- **Entrypoint**: `2017/day16/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day16/part2/domain/index.ts` exports `solver` (`PromenadeSolver` bound to `BILLION_DANCES_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the 16-character program order after 1,000,000,000 dance repetitions.

## Maintainer Notes
- Delegates all parsing, commuting permutation compilation, binary exponentiation, trace generation, and stage rendering to `2017/day16/shared/` with zero dependency on `part1/`.
