# AoC 2016 Day 25 Part 1 — Clock Signal

## Consumer Usage

- `domain/solver.ts` exports `solver`, a `ClockSignalSolver` configured with `(10_000, 200_000, 256)`.
- `index.ts` exports `manifest` for automatic registration in the site UI and test suite.
- `viz/Part1Visualizer.tsx` renders `ClockSignalVisualizer` bound to the Part 1 solver.

## Maintainer Notes

- Pure domain logic resides in `2016/shared/assembunny/` and `2016/day25/shared/clockSignal.ts`.
- `domain/index.ts` re-exports `solver` so CLI (`domain/solver.ts`) and UI (`domain/index.ts`) share one instance.
