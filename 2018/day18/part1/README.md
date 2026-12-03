# 2018 Day 18 Part 1 — Settlers of The North Pole

## Consumer Guide
- Exports `solver` (`2018/day18/part1/domain`) using `TEN_MINUTES_POLICY` to compute `treeCount * lumberyardCount` after 10 minutes.
- Exports `manifest` (`2018/day18/part1/index.ts`) with the 10×10 example (`1147`) and `Part1Visualizer`.

## Developer Architecture
- Thin wrapper delegating parsing, padded 8-neighbor simulation, tracing, and HiDPI Canvas 2D visualization to `2018/day18/shared/`.
- `domain/` has zero React/DOM imports and `viz/` wraps `LumberVisualizer`.
