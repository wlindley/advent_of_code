# 2026 Day 11 Shared Module — Sprawling Warehouse

## Consumer Guide
Import pure-TS instruction parsing, BigInt accumulator evaluation, and policy-driven solving from `./index.ts`:
- `parseWarehouseProgram(raw)` parses `acc = acc + X` and `acc = X - acc` rules (with optional `<`/`>` guards) into an immutable `WarehouseProgram`.
- `executeProgram(program, initialAcc)` evaluates instructions top-to-bottom with exact `BigInt` precision.
- `WarehouseSolver` + `WarehousePolicy` (e.g., `PART1_WAREHOUSE_POLICY`) compute answers and sampled trajectory traces.

Import light-mode React visualizers from `./viz/WarehouseVisualizer.tsx` (kept strictly outside `./index.ts`).

## Maintainer Guide
- Keep instruction parsing and total `OP_APPLY`/`GUARD_TEST` dispatch tables decoupled from Part 1's forward `initialAcc = 2026n` policy so Part 2 can invert, search, or evaluate from different assumptions with zero edits here.
