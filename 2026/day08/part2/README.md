# 2026 Day 8 Part 2 — Word Pass

## Consumer Guide
- `solver` (`./domain/solver.ts`) offsets `passwordStart` by `+100_000_000_000_000n` and resolves the password window via `PART2_PASSWORD_POLICY`.
- `manifest` (`./index.ts`) registers Part 2 metadata, the official shifted example (`edebcaac`), and `Part2Visualizer`.

## Maintainer Guide
- Thin wrapper binding `PART2_PASSWORD_POLICY` into `WordPassSolver` and `WordPassVisualizer` from `../shared/` with zero modifications to `shared/` or `part1/`.
