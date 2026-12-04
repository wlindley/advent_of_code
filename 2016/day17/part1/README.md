# AoC 2016 Day 17 Part 1: Two Steps Forward

## User Guide

- **Input**: A single non-empty printable ASCII passcode string without internal whitespace.
- **Output**: The shortest `UDLR` path from `(0, 0)` to `(3, 3)` through MD5-gated doors (`b..f` open).
- **Visualizer**: Steps along the shortest path on the 4x4 room grid, showing the active room `(x, y)`, `[U, D, L, R]` MD5 prefix door states, path history, and BFS exploration metrics.

## Developer Guide

- `domain/solver.ts` exports `solver = new VaultNavigatorSolver(SHORTEST_PATH_POLICY)` from `2016/day17/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `VaultGridVisualizer` in `2016/day17/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by `site/registry.ts`.
