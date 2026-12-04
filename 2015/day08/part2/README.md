# AoC 2015 Day 8 — Part 2: Matchsticks

## Consumer Guide
- `domain/solver.ts`: exports `solver` configured with `ENCODE_OVERHEAD_POLICY`.
- `index.ts`: exports `manifest` for automatic registration in the site dashboard.
- `viz/Part2Visualizer.tsx`: binds `ENCODE_OVERHEAD_POLICY` to the shared `MatchsticksVisualizer`.

## Maintainer Notes
- Thin wrapper delegating all literal tokenization and re-encoding metrics to `2015/day08/shared/`.
- Zero imports from `part1/` to preserve the strict one-way module DAG.
