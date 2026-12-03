# AoC 2017 Day 7 — Part 2: Recursive Circus

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Finds the single program whose weight unbalances the tower (`BALANCED_WEIGHT_POLICY`) and returns its required corrected weight.

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`RecursiveCircusSolver(BALANCED_WEIGHT_POLICY)` and `TowerVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
