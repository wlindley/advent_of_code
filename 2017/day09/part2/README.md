# AoC 2017 Day 9 — Part 2: Stream Processing

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Counts non-canceled payload characters inside garbage blocks (`GARBAGE_CHARS_POLICY`).

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`StreamProcessingSolver(GARBAGE_CHARS_POLICY)` and `StreamVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
