# AoC 2018 Day 5 Part 1 — Alchemical Reduction

## Consumer Usage

- Domain solver: `export const solver` in `domain/solver.ts` (backed by `PolymerSolver(REACT_POLYMER_POLICY)`).
- UI manifest: `export const manifest` in `index.ts` with `Part1Visualizer`.
- CLI execution: `npm run aoc -- run 2018 5 1`.

## Maintainer Notes

- Delegates all parsing, `O(N)` stack reduction, and bounded trace sampling (`DEFAULT_MAX_TRACE_STEPS = 80`) to `2018/day05/shared`.
- `Part1Visualizer` renders a light-mode SVG stack-length reduction curve with active tail preview and shared `PlaybackControls`.
