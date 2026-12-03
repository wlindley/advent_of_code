# AoC 2016 Day 13 Part 2 — A Maze of Twisty Little Cubicles

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Counts all distinct open coordinates reachable from `(1, 1)` in at most `50` steps.

## Maintainer
Thin wrapper delegating `popcount32` wall evaluation, 50-step wave-by-wave BFS, and Canvas 2D heatmap visualization to `2016/day13/shared` with `createReachableWithinPolicy(50)`. Never imports from `part1/`.
