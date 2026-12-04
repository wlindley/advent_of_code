# AoC 2016 Day 22 Part 1: Grid Computing

## User Guide

- **Input**: `df -h` output listing `/dev/grid/node-xX-yY` storage nodes forming a dense rectangular grid.
- **Output**: Total count of ordered viable node pairs `(A, B)` with `A !== B`, `A.used > 0`, and `A.used <= B.avail`.
- **Visualizer**: Scans source nodes across the cluster grid, highlighting each active source, its viable destination nodes, unmovable wall nodes, and the cumulative pair count.

## Developer Guide

- `domain/solver.ts` exports `solver = new GridClusterSolver(VIABLE_PAIRS_POLICY)` from `2016/day22/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `GridClusterVisualizer` in `2016/day22/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by the site registry.
