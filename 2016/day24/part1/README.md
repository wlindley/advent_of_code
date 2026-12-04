# AoC 2016 Day 24 Part 1 — Air Duct Spelunking

## Consumer Usage

- `domain/solver.ts` exports `solver`, an instance of `DuctSpelunkingSolver(OPEN_TOUR_POLICY)`.
- `index.ts` exports `manifest` for automatic registration in the site UI and test suite.
- `viz/Part1Visualizer.tsx` renders `DuctSpelunkingVisualizer` bound to the Part 1 solver.

## Maintainer Notes

- Pure domain logic lives in `2016/day24/shared/` (`parser.ts`, `bfs.ts`, `tsp.ts`, `solver.ts`).
- `domain/index.ts` re-exports `solver` so the CLI (`domain/solver.ts`) and UI (`domain/index.ts`) share one instance.
