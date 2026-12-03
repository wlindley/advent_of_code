# 2017 Day 11 Part 1 — Hex Ed

## User / Consumer Overview
- **Goal**: Compute the minimum number of hexagonal steps between the starting origin `(0, 0)` and the final tile after executing all comma-separated directional moves (`n`, `ne`, `se`, `s`, `sw`, `nw`).
- **Visualizer**: Displays the sampled walk path in flat-top axial projection with origin axes, shortest geodesic line to the current tile, and peak-distance marker.

## Developer / Maintainer Architecture
- `domain/solver.ts` instantiates `new HexEdSolver(FINAL_DISTANCE_POLICY)` from `../../shared`.
- `viz/Part1Visualizer.tsx` delegates rendering and playback directly to `HexGridVisualizer`.
- `index.ts` exports `manifest` for automatic site discovery.
