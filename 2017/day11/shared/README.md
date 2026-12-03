# 2017 Day 11 Shared Hex Grid Module

## User / Consumer Overview
- **Exports**:
  - `parseHexPath(raw)` parses comma-separated flat-top hex directions (`n`, `ne`, `se`, `s`, `sw`, `nw`).
  - `hexDistance(pos)` computes exact shortest-path hex steps from the origin `(0, 0)` via the cube-coordinate norm `max(|q|, |r|, |q + r|)`.
  - `walkHexPath(dirs)` evaluates final position/distance and peak furthest position/distance in a single `O(N)` pass.
  - `HexEdSolver` implements `PuzzleSolver` parameterized by `FINAL_DISTANCE_POLICY` (Part 1) or `FURTHEST_DISTANCE_POLICY` (Part 2).
- **UI**: `viz/HexGridVisualizer.tsx` and `viz/HexTrailCanvas.tsx` render a HiDPI Canvas 2D axial projection with origin axes, sampled walk polyline, geodesic shortcut, and peak-distance halo.

## Developer / Maintainer Architecture
- Strict one-way DAG: `shared/core` → `types.ts` → `parser.ts` → `hexGrid.ts` → `index.ts` → `viz/*` → `part1/*`.
- `index.ts` is pure TypeScript with zero UI/DOM imports so CLI and domain tests stay environment-independent.
- `traceHexWalk` uses `sampleTraceIndices` and `validateMaxSteps` to bound frame count and trail polyline size on large inputs.
