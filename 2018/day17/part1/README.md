# 2018 Day 17 Part 1 — Reservoir Research

## Consumer Guide
- Exports `solver` (`2018/day17/part1/domain`) using `REACHABLE_WATER_POLICY` to count all water-reachable tiles (`|` + `~`) within `minY..maxY`.
- Exports `manifest` (`2018/day17/part1/index.ts`) with the 8-vein example (`57`) and `Part1Visualizer`.

## Developer Architecture
- Thin wrapper delegating parsing, simulation, tracing, and HiDPI visualization to `2018/day17/shared/`.
- `domain/` contains zero React/DOM imports and `viz/` wraps `ReservoirVisualizer`.
