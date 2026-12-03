# 2018 Day 25 Part 1 — Four-Dimensional Adventure

## Consumer Guide
- Exports `solver` (`2018/day25/part1/domain`) to parse 4D coordinates and count constellations formed under Manhattan distance `<= 3`.
- Exports `manifest` (`2018/day25/part1/index.ts`) with the 8-point example (`2`) and `Part1Visualizer`.

## Developer Architecture
- Thin wrapper delegating 4D coordinate parsing, `DisjointSet` clustering, bounded merge tracing, and dual-plane canvas visualization to `2018/day25/shared/`.
- `domain/` contains pure TypeScript with zero React or DOM dependencies.
