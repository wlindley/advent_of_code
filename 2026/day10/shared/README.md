# 2026 Day 10 Shared Module — Icy Expanse

## Consumer Guide
Import pure-TS region parsing, BFS shortest-path assignment, collision-free scheduling, and policy-driven solving from `./index.ts`:
- `parseIceExpanse(raw)` parses blank-line-separated labyrinth regions (`#`, `.`, `@`, `S`) into immutable `IceRegion` / `IceExpanse` objects.
- `bfsDistancesFrom` and `solveMinCostAssignment` compute shortest walkable distances and optimal robot-to-shelter pairings.
- `IceExpanseSolver` + `ExpanseRoutingPolicy` (e.g., `INDIVIDUAL_ROUTING_POLICY`) compute exact `BigInt` products and sampled animation traces.

Import light-mode React visualizers from `./viz/IceExpanseVisualizer.tsx` (kept strictly outside `./index.ts`).

## Maintainer Guide
- Keep `IceRegion` and `ExpanseRoutingPolicy` decoupled from Part 1's single-robot move rule so Part 2 scheduling or broadcast variants require zero edits here.
