# 2026 Day 10 Part 2 — Icy Expanse

## Consumer Guide
- `solver` (`./domain/solver.ts`) binds `BROADCAST_ROUTING_POLICY` into `IceExpanseSolver` to compute optimal broadcast sequences across isolated robot sub-mazes.
- `manifest` (`./index.ts`) registers Part 2 metadata, the 3-region official broadcast example (`11424`), and `Part2Visualizer`.

## Maintainer Guide
- Isolated component extraction + backward product-BFS pair PDB construction live in `./domain/subMaze.ts`; Bucket A* search lives in `./domain/broadcastSearch.ts`, keeping `../shared/` and `../part1/` untouched.
