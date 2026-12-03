# 2017 Day 14 Part 1 — Disk Defragmentation

## User / Consumer Overview
- **Goal**: Derive a `128x128` disk occupancy grid from `128` Knot Hash rows (`<key>-0` .. `<key>-127`) and count total used (`1`) squares.
- **Visualizer**: Animates row-by-row grid revelation on a HiDPI light-mode `128x128` bitmap canvas with live used-square and region counters.

## Developer / Maintainer Architecture
- `domain/solver.ts` instantiates `new DiskDefragSolver(USED_SQUARES_POLICY)` from `../../shared`.
- `viz/Part1Visualizer.tsx` delegates rendering and playback directly to `DiskVisualizer`.
- `index.ts` exports `manifest` for automatic site discovery.
