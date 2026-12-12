# 2026 Day 12 Part 1 (`Unfathomable Workshop`)

## Consumer Guide
- Import `{ manifest }` from `./index` for host discovery and `{ solver }` from `./domain` for programmatic solving.
- Pass the workshop schematic text to `solver.parse(raw)` and call `solver.solve(bp)` to obtain the exact `bigint` minimum step count.

## Maintainer Notes
- Thin wrapper configuring `WorkshopSolver` and `WorkshopVisualizer` with `PART1_WORKSHOP_POLICY` (`rootRoom: 'T'`, `expansions: 8`, west-to-east).
- All inductive lifting logic resides in `../shared/`.
