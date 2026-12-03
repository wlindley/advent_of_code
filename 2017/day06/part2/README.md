# AoC 2017 Day 6 — Part 2: Memory Reallocation

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Returns the exact cycle length of the infinite memory reallocation loop (`LOOP_LENGTH_POLICY`).

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`MemoryReallocationSolver(LOOP_LENGTH_POLICY)` and `ReallocationVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
