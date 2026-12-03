# AoC 2017 Day 10 — Part 2: Knot Hash

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Computes the full 64-round 128-bit Knot Hash hex digest (`DENSE_HASH_POLICY`) reusing `2017/shared/knotHash`.

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`KnotHashSolver(DENSE_HASH_POLICY)` and `KnotHashVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
