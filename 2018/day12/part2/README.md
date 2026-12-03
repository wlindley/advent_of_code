# 2018 Day 12 Part 2 — Subterranean Sustainability

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide the initial pot state and 5-pot spread rules to compute the exact sum of plant-bearing pot numbers after 50,000,000,000 generations.

## Maintainer Documentation
- Thin wrapper over `2018/day12/shared` binding `FIFTY_BILLION_GENERATIONS_POLICY` into `SubterraneanSolver` and `GardenVisualizer`.
- Zero edits to `shared/` or `part1/`.
