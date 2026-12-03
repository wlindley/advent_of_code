# AoC 2018 Day 24 — Part 2: Immune System Simulator 20XX

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Sweeps integer Immune System attack boosts upward from `1` until the first decisive Immune System win (`MINIMUM_BOOST_POLICY`) and returns the surviving unit count.

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`ImmuneSystemSolver(MINIMUM_BOOST_POLICY)` and `ImmuneSystemVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
