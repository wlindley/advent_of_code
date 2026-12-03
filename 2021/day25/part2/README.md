# 2021 Day 25 Part 2 — Sea Cucumber (Remotely Start The Sleigh Finale)

## Consumer Documentation

Verifies that all 49 prerequisite stars across Advent of Code 2021 Days 1–25 Part 1 have been collected and returns the Advent of Code Day 25 finale trigger (`0`) while illuminating a 50-star canopy.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Example**: input `'49'` -> output `'0'`.

## Maintainer Documentation

- **Architecture**: Thin composition wrapper delegating entirely to `shared/core` (`createFinaleSolver(50)`) and `shared/viz` (`FinaleCanopyVisualizer`), maintaining a strict one-way DAG with zero imports from `part1/`.
- **Invariants**: Rejects any count `< 49` or non-integer star counts; any non-numeric raw puzzle input defaults cleanly to `49` for live CLI/runner execution.
