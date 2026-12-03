# 2018 Day 23 Shared Teleportation Engine

## Consumer Guide
- `parseNanobots(raw)` validates `pos=<x,y,z>, r=<r>` lines into frozen `Nanobot` records.
- `findStrongestRange(bots)` solves Part 1 by locating the largest-radius emitter and counting bots within its L1 Manhattan radius.
- `findOptimalTeleportPoint(bots)` solves Part 2 via octree branch-and-bound (`MinHeap`) prioritizing bot count desc, origin distance asc, and cube size asc.
- `TeleportationSolver` implements `PuzzleSolver` parameterized by `STRONGEST_RANGE_POLICY` or `OPTIMAL_POINT_POLICY`.
- `viz/TeleportationVisualizer.tsx` and `viz/TeleportationCanvas.tsx` render a 3-plane orthographic (`XY`, `XZ`, `YZ`) HiDPI Canvas 2D projection with `PlaybackControls`.

## Developer Architecture
- **DAG**: `shared/core` -> `types.ts` -> `geometry.ts` -> `parser.ts` -> `octree.ts` -> `policies.ts` -> `index.ts` -> `viz/*`.
- **Precision Safety**: Power-of-two octree cube sizing uses `size *= 2` and `box.size / 2` (zero bitwise shifts) so spans exceeding `2^31` never overflow 32-bit signed integers.
- **Immutability**: All domain records, boxes, results, policies, and trace frames are frozen with `Object.freeze`.
