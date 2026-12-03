# AoC 2017 Day 5 — Part 2: A Maze of Twisty Trampolines, All Alike

## Consumer Guide
- **Entrypoint**: [`manifest`](./index.ts) and [`solver`](./domain/solver.ts).
- **Behavior**: Counts steps until the instruction pointer leaves the jump-offset tape under the stranger rule (`STRANGER_OFFSET_POLICY`: `-1` if `offset >= 3`, else `+1`).

## Maintainer Guide
- Thin policy-bound wrapper over `../../shared` (`TrampolineMazeSolver(STRANGER_OFFSET_POLICY)` and `TrampolineVisualizer`).
- Zero imports from `../part1/` (strict one-way module DAG).
