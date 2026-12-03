# 2018 Day 17 Part 2 — Reservoir Research

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide clay-vein scan lines to count how many tiles of water remain trapped at rest (`~`) once the spring runs dry.

## Maintainer Documentation
- Thin wrapper over `2018/day17/shared` binding `SETTLED_WATER_POLICY` into `ReservoirSolver` and `ReservoirVisualizer`.
- Zero edits to `shared/` or `part1/`.
