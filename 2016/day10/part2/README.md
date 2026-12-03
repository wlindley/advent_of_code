# AoC 2016 Day 10 Part 2 — Balance Bots

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Multiplies the microchip values landing in output bins `0`, `1`, and `2`.

## Maintainer
Thin wrapper delegating factory parsing, BFS chip propagation, and flow visualization to `2016/day10/shared` with `createOutputProductPolicy([0, 1, 2])`. Never imports from `part1/`.
