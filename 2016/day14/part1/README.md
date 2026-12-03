# AoC 2016 Day 14 Part 1: One-Time Pad

## User Guide

- **Input**: A single non-empty printable ASCII salt string (`1 <= length <= 40`).
- **Output**: The integer index producing the 64th valid one-time pad key.
- **Visualizer**: Steps through confirmed keys, highlighting the first triple in the candidate hash, the matching quintuple in the confirming hash, the `+gap <= 1000` lookahead bar, and recent confirmed keys.

## Developer Guide

- `domain/solver.ts` instantiates `new OneTimePadSolver(STANDARD_PAD_POLICY, 64)` from `2016/day14/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `OneTimePadVisualizer` in `2016/day14/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by `site/registry.ts`.
