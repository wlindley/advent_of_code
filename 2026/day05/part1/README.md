# 2026 Day 5 Part 1 — Rhythmic Factory

## Consumer Guide
- `solver` (`./domain/solver.ts`) computes the exact `BigInt` sum of all distinct microwave display values reachable from `0` in at most 3 presses.
- `manifest` (`./index.ts`) registers Part 1 metadata, the official 6-button example (`4268`), and `Part1Visualizer`.

## Maintainer Guide
- Thin wrapper binding `createSumReachablePolicy(3, 0n)` into `MicrowaveReachabilitySolver` and `MicrowaveVisualizer` from `../shared/`.
- Zero Part-1-specific BFS logic lives here; any change to press budget or metric is isolated to policy wiring.
