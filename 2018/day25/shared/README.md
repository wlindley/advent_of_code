# 2018 Day 25 Shared 4D Constellation Engine

## Consumer Guide
- `parsePoints(raw)` parses newline-delimited `x,y,z,t` integer tuples (trimming leading/trailing whitespace, normalizing `-0`, skipping blank lines) into frozen `Point4D` records.
- `manhattan4D(a, b)` computes 4D L1 distance across `(x, y, z, t)`.
- `clusterConstellations(points)` links all pairs with Manhattan distance `<= 3` via `DisjointSet`, returning the constellation count, sequential component IDs, spanning-forest `MergeEdge`s, and largest constellation size.
- `traceConstellations(points, maxSteps)` replays spanning-forest merges and samples up to `maxSteps` bounded `ConstellationTraceFrame` snapshots via `sampleTraceIndices`.
- `ConstellationSolver` implements `PuzzleSolver` for `parse`, `solve`, and `trace`.
- `viz/ConstellationVisualizer.tsx` and `viz/ConstellationCanvas.tsx` render a dual-plane (`XY` and `ZT`) HiDPI Canvas 2D projection with deterministic constellation coloring and merge highlights.

## Developer Architecture
- **DAG**: `shared/core` -> `types.ts` -> `parser.ts` -> `constellations.ts` -> `solver.ts` -> `index.ts` -> `viz/*`.
- **Immutability**: All exported points, edges, clustering results, and trace frames are frozen via `Object.freeze`; union-find state stays encapsulated inside `DisjointSet`.
- **Purity**: `2018/day25/shared/index.ts` has zero React or DOM imports.
