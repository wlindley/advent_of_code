# 2018 Day 8 Part 2 — Memory Maneuver (Root Node Value)

## Consumer Documentation

Computes the root node value of the license tree (leaf nodes sum their metadata; parent nodes sum the values of 1-indexed children referenced by metadata entries, ignoring out-of-range indices).

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: `2 3 0 3 10 11 12 1 1 0 1 99 2 1 1 2` -> `66`.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `ROOT_VALUE_POLICY` from `2018/day08/shared` into `MemoryManeuverSolver` and `LicenseVisualizer`, with zero edits to `shared/` or `part1/`.
