# 2018 Day 2 Part 2 — Inventory Management System (Prototype Fabric Box Pair)

## Consumer Documentation

Locates the unique pair of equal-length box IDs differing at exactly one character index and returns their shared common characters.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: `fghij` vs `fguij` -> `fgij`.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `PROTOTYPE_PAIR_POLICY` from `2018/day02/shared` into `InventorySolver` and `InventoryVisualizer`, with zero edits to `shared/` or `part1/`.
