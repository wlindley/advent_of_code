# AoC 2015 Day 20 — Part 2: Infinite Elves and Infinite Houses

## Consumer Guide
- `domain/solver.ts`: exports `solver = new ElfDeliverySolver(LIMITED_50_DELIVERY_POLICY)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `LIMITED_50_DELIVERY_POLICY` to `HouseDeliveryVisualizer`.

## Maintainer Notes
- Thin wrapper delegating progressive-doubling divisor sieving and record-house tracing to `2015/day20/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
