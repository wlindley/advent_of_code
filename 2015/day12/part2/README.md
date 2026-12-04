# AoC 2015 Day 12 — Part 2: JSAbacusFramework.io

## Consumer Guide
- `domain/solver.ts`: exports `solver = new AccountingLedgerSolver(IGNORE_RED_OBJECTS_POLICY)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `IGNORE_RED_OBJECTS_POLICY` to the shared `AbacusVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all JSON parsing, iterative DFS traversal, and red-object pruning to `2015/day12/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
