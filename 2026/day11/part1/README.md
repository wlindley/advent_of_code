# 2026 Day 11 Part 1 — Sprawling Warehouse

## Consumer Guide
- `solver` (`./domain/solver.ts`) binds `PART1_WAREHOUSE_POLICY` (`initialAcc = 2026n`) into `WarehouseSolver` to compute the destination location ID.
- `manifest` (`./index.ts`) registers Part 1 metadata, the 12-instruction official example (`3545`), and `Part1Visualizer`.

## Maintainer Guide
- Thin wrapper over `../shared/`; parsing, `BigInt` execution, and trajectory trace sampling live in `../shared/parser.ts`, `instruction.ts`, and `solver.ts`.
