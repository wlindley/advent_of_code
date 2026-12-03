# AoC 2017 Day 12 — Part 2: Digital Plumber

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Counts the total number of connected program groups (`TOTAL_GROUPS_POLICY`) reusing `shared/core` `DisjointSet`.

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`DigitalPlumberSolver(TOTAL_GROUPS_POLICY)` and `PlumbingVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
