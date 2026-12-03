# 2018 Day 6 Part 2 — Chronal Coordinates (Safe Region `< 10,000`)

## Consumer Documentation

Counts all integer coordinates `(x, y)` whose summed Manhattan distance to every given coordinate is strictly less than `10,000`.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: with threshold `32`, 6 coordinates yield `16` safe locations.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `SAFE_REGION_10000_POLICY` from `2018/day06/shared` into `ChronalCoordinatesSolver` and `ChronalVisualizer`, with zero edits to `shared/` or `part1/`.
