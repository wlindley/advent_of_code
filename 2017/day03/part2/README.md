# AoC 2017 Day 3 — Part 2: Spiral Memory

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Populates the spiral memory grid with sums of all 8 adjacent written neighbors (`STRESS_TEST_POLICY`) and returns the first value strictly greater than the input.

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`SpiralMemorySolver(STRESS_TEST_POLICY)` and `SpiralVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
