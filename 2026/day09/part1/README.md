# 2026 Day 9 Part 1 — Peaceful Parlor

## Consumer Guide
- `solver` (`./domain/solver.ts`) runs wave-based local degree-2 propagation via `LOCAL_DEGREE_POLICY` and returns exact `BigInt` print time.
- `manifest` (`./index.ts`) registers Part 1 metadata, the 10×10 official example (`1853455`), and `Part1Visualizer`.

## Maintainer Guide
- Thin wrapper binding `LOCAL_DEGREE_POLICY` into `MainboardSolver` and `MainboardVisualizer` from `../shared/`.
- Flat `Int8Array` edge modeling and wave propagation live in `../shared/constraints.ts`.
