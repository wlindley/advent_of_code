# 2018 Day 20 Part 1 — A Regular Map

## Consumer Guide
- Exports `solver` (`2018/day20/part1/domain`) using `FURTHEST_ROOM_POLICY` to return the maximum shortest-path door count from `(0, 0)`.
- Exports `manifest` (`2018/day20/part1/index.ts`) with the 23-door branching example and `Part1Visualizer`.

## Developer Architecture
- Thin wrapper delegating regex parsing, set-of-positions room-graph construction, dense BFS distance computation, tracing, and HiDPI Canvas 2D visualization to `2018/day20/shared/`.
- `domain/` has zero React/DOM imports and `viz/` wraps `FacilityVisualizer`.
