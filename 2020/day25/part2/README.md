# 2020 Day 25 Part 2 — Combo Breaker (Pay The Deposit Finale)

## Consumer Documentation

Verifies all 49 prerequisite stars across Advent of Code 2020 Days 1–25 Part 1 and emits the Day 25 finale trigger (`0`) alongside a 50-star illumination canopy.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Example**: input `'49'` -> output `'0'`.

## Maintainer Documentation

- **Architecture**: Thin composition wrapper delegating to `shared/core` (`createFinaleSolver(50)`) and `shared/viz` (`FinaleCanopyVisualizer`), with zero imports from `part1/`.
