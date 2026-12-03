# AoC 2017 Day 8 — Part 2: I Heard You Like Registers

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Executes conditional register instructions and returns the highest value ever held in any register during execution (`ALL_TIME_MAX_POLICY`).

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`RegisterMachineSolver(ALL_TIME_MAX_POLICY)` and `RegisterVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
