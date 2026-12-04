# AoC 2015 Day 14 — Part 2: Reindeer Olympics

## Consumer Guide
- `domain/solver.ts`: exports `solver = new ReindeerRaceSolver(LEAD_POINTS_SCORING_POLICY, RACE_DURATION_SECONDS)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `LEAD_POINTS_SCORING_POLICY` to `ReindeerRaceVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all reindeer kinematics, per-second lead-point simulation, and trace sampling to `2015/day14/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
