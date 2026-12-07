# 2026 Day 7 Part 2 — Lava Flows

## Consumer Guide
- `solver` (`./domain/solver.ts`) solves the coupled linear location constraint system for `X` using exact sparse `Rational` Gauss-Jordan RREF.
- `manifest` (`./index.ts`) registers Part 2 metadata, a coupled linear example (`14,18`), and `Part2Visualizer`.

## Maintainer Guide
- Binds `X_LOCATION_POLICY` (`./domain/policy.ts`) into `LocationSolver` and `LocationVisualizer` from `../shared/` with zero modifications to `shared/` or `part1/`.
- Connected-component extraction and sparse RREF elimination live in `./domain/sparseLinear.ts`.
