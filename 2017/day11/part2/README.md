# AoC 2017 Day 11 — Part 2: Hex Ed

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Tracks the furthest hexagonal step distance from `(0, 0)` reached at any point along the walk (`FURTHEST_DISTANCE_POLICY`).

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`HexEdSolver(FURTHEST_DISTANCE_POLICY)` and `HexGridVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
