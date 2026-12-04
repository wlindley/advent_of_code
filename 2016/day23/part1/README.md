# AoC 2016 Day 23 Part 1 — Safe Cracking

## Consumer Usage

- `domain/solver.ts` exports `solver`, an instance of `SafeCrackingSolver(7)` (`{ a: 7, b: 0, c: 0, d: 0 }`).
- `index.ts` exports `manifest` for automatic registration in the site UI and test suite.
- `viz/Part1Visualizer.tsx` renders `SafeCrackingVisualizer` bound to the Part 1 solver.

## Maintainer Notes

- Pure domain logic resides in `2016/shared/assembunny/` and `2016/day23/shared/solver.ts`.
- `domain/index.ts` re-exports `solver` so CLI (`domain/solver.ts`) and UI (`domain/index.ts`) share one instance.
