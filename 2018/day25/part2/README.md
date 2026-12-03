# AoC 2018 Day 25 — Part 2: Four-Dimensional Adventure (Finale)

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Verifies all 49 prior stars via `createFinaleSolver(50)` and renders the 50-star canopy illumination via `FinaleCanopyVisualizer`.

## Maintainer Guide
- Thin finale wrapper reusing `shared/core` `createFinaleSolver` and `shared/viz` `FinaleCanopyVisualizer`.
- Zero imports from `../part1/` (strict one-way module DAG).
