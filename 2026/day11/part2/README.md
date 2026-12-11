# 2026 Day 11 Part 2 — Sprawling Warehouse

## Consumer Guide
- `solver` (`./domain/solver.ts`) binds `PREIMAGE_COUNT_POLICY` into `WarehouseSolver` to count every initial integer location ID yielding item `2026`.
- `manifest` (`./index.ts`) registers Part 2 metadata, the 12-instruction official example (`40`), and `Part2Visualizer`.

## Maintainer Guide
- `preimage.ts` propagates sorted disjoint closed `BigInt` intervals backward in linear `O(M)` per instruction using total `INVERT_OP` / `GUARD_PREIMAGE` dispatch tables and `O(1)` seam coalescing, keeping `../shared/` and `../part1/` untouched.
