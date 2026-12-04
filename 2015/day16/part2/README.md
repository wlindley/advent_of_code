# AoC 2015 Day 16 — Part 2: Aunt Sue

## Consumer Guide
- `domain/solver.ts`: exports `solver = new AuntSueSolver(RETROENCABULATOR_MFCSAM_POLICY, MFCSAM_READING)`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `RETROENCABULATOR_MFCSAM_POLICY` to `MfcsamVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all Aunt Sue parsing and MFCSAM compound evaluation to `2015/day16/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
