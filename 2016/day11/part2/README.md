# AoC 2016 Day 11 Part 2 — Radioisotope Thermoelectric Generators

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Adds the elerium and dilithium pairs onto Floor 1 and finds the minimum safe elevator steps to collect all items on Floor 4.

## Maintainer
Thin wrapper delegating floor parsing, unpruned 30-bit canonical-pair BFS, bisimulation lifting, and shaft playback visualization to `2016/day11/shared` with `PART2_EXPANDED_FLOOR1_POLICY`. Never imports from `part1/`.
