# 2026 Day 12 Shared Domain (`Unfathomable Workshop`)

## Consumer Guide
- Import domain types, parsers, and solvers from `./index` (`parseWorkshopBlueprint`, `WorkshopSolver`, `PART1_WORKSHOP_POLICY`).
- Parameterize custom start/target portals or expansion counts by passing a `WorkshopQueryPolicy` into `new WorkshopSolver(policy)`.
- Shared visualizers live under `./viz/` and must be imported directly by Part UI wrappers (never via `./index`).

## Maintainer Architecture
- `types.ts`: Immutable value types (`RoomSpec`, `WorkshopBlueprint`, `WorkshopTraceFrame`, `WorkshopQueryPolicy`) and total directional lookup tables.
- `parser.ts`: Paragraph-triplet parser enforcing square odd recursive layouts, interior aligned doorway openings, and closed room references.
- `mundane.ts`: Flat-queue BFS over each mundane room grid to precompute symmetric 4-portal shortest distances.
- `portalGraph.ts`: `DisjointSet` center-portal isolation invariant verification and `MinHeap` `BigInt` Dijkstra search over subroom portals.
- `lift.ts`: Inductive 4-portal shortest-distance lifting and subroom segment path reconstruction.
- `solver.ts`: Policy-driven solver computing `expansions + 1` hierarchical lifts in O(K * N^2 log N) time regardless of physical map expansion scale.
