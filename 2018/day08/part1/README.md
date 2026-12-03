# 2018 Day 8 Part 1 — Memory Maneuver

## Consumer Guide

- **`solver`** (`./domain`): Pure TypeScript `PuzzleSolver<LicenseTree, number, LicenseTraceFrame>` summing all metadata entries across the parsed tree.
- **`manifest`** (`./index.ts`): Registers metadata, official example (`138`), `solver`, and `Part1Visualizer`.

## Maintainer Guide

- Thin wrapper around `../shared`'s `MemoryManeuverSolver(METADATA_SUM_POLICY)` and `LicenseVisualizer`.
- Keeps `domain/` pure TS and delegates iterative stack parsing, post-order traversal, and validation to `../shared`.
