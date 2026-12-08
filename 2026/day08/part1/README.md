# 2026 Day 8 Part 1 — Word Pass

## Consumer Guide
- `solver` (`./domain/solver.ts`) extracts the password window via `PART1_PASSWORD_POLICY` in `O(K log log p)` time.
- `manifest` (`./index.ts`) registers Part 1 metadata, the official example (`dceacbed`), and `Part1Visualizer`.

## Maintainer Guide
- Thin wrapper binding `PART1_PASSWORD_POLICY` into `WordPassSolver` and `WordPassVisualizer` from `../shared/`.
- Exact BigInt backward-index inversion lives in `../shared/extension.ts`.
