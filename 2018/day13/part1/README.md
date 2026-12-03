# AoC 2018 Day 13 Part 1 — Mine Cart Madness

## User Documentation
Locates the `X,Y` coordinates of the very first cart collision on the mine rail network.

- **Solver (`part1/domain/solver.ts`)**: `MineCartSolver` configured with `FIRST_CRASH_POLICY`.
- **Manifest (`part1/index.ts`)**: registers metadata, official 13x6 example (`7,3`), solver, and `Part1Visualizer`.
- **CLI**: `npm run aoc -- run 2018 13 1`

## Developer Documentation
- Thin wrapper over `2018/day13/shared`: `part1/domain/` contains no duplicated simulation logic and zero React imports.
- `part1/viz/Part1Visualizer.tsx` delegates directly to `MineCartVisualizer` with the Part 1 solver.
