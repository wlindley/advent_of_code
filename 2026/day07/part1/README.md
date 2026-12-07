# 2026 Day 7 Part 1 — Lava Flows

## Consumer Guide
- `solver` (`./domain/solver.ts`) parses the location instructions and resolves `SHOVEL` coordinates via `SHOVEL_LOCATION_POLICY`.
- `manifest` (`./index.ts`) registers Part 1 metadata, the official example (`10185,13797`), and `Part1Visualizer`.

## Maintainer Guide
- Thin wrapper binding `SHOVEL_LOCATION_POLICY` into `LocationSolver` and `LocationVisualizer` from `../shared/`.
- Parsing and iterative DAG evaluation live in `../shared/parser.ts` and `../shared/resolve.ts`.
