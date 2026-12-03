# AoC 2016 Day 13 Part 1: A Maze of Twisty Little Cubicles

## User Guide

- **Input**: A single non-negative safe integer (`favoriteNumber`).
- **Output**: Minimum number of 4-directional steps from `(1, 1)` to `(31, 39)` across open cubicles.
- **Visualizer**: Renders procedural walls, open cells, BFS distance gradient heatmap, active wave frontier highlight, start `(1, 1)` and target `(31, 39)` markers, and the reconstructed shortest path.

## Developer Guide

- `domain/solver.ts` instantiates `new CubicleMazeSolver(createShortestPathPolicy(31, 39, 50_000))` from `2016/day13/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `CubicleMazeVisualizer` in `2016/day13/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by `site/registry.ts`.
