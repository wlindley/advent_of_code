# 2026 Day 10 Part 1 — Icy Expanse

## Consumer Guide
- `solver` (`./domain/solver.ts`) binds `INDIVIDUAL_ROUTING_POLICY` into `IceExpanseSolver` and returns the exact `BigInt` product of per-region minimum instruction counts.
- `manifest` (`./index.ts`) registers Part 1 metadata, the 3-region official example (`48384`), and `Part1Visualizer`.

## Maintainer Guide
- Thin wrapper over `../shared/`; BFS distances, Hungarian bipartite matching, and collision-free frame synthesis live in `../shared/routing.ts`.
