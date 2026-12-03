# 2026 Day 3 Part 2 — Foggy Forest

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide a `#`/`.` forest grid to count all four-tree lattice squares at any rotation.

## Maintainer Documentation
- Thin wrapper over `2026/day03/shared` binding `ANY_ROTATION_SQUARE_POLICY` into `FoggyForestSolver` and `ForestVisualizer`.
- Zero edits to `part1/` or `shared/viz/`.
