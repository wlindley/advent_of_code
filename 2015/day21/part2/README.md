# AoC 2015 Day 21 — Part 2: RPG Simulator 20XX

## Consumer Guide
- `domain/solver.ts`: exports `solver = new RpgSimulatorSolver(PRICIEST_DEFEAT_POLICY, PLAYER_MAX_HP)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `PRICIEST_DEFEAT_POLICY` to `RpgShopVisualizer`.

## Maintainer Notes
- Thin wrapper delegating shop loadout enumeration and combat simulation to `2015/day21/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
