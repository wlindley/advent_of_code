# 2017 Day 25 — Part 2: The Halting Problem (50-Star Finale)

## Consumer Guide
- **Entrypoint**: `2017/day25/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day25/part2/domain/index.ts` exports `solver` (`createFinaleSolver(50)`) and `TOTAL_2017_STARS`.
- **Usage**: Verifies 49 prerequisite stars and produces the 50-star finale canopy illumination trace.

## Maintainer Notes
- Directly reuses `shared/core` `createFinaleSolver(50)` and `shared/viz` `FinaleCanopyVisualizer` with zero custom domain logic and zero dependency on `part1/`.
