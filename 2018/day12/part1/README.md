# 2018 Day 12 Part 1 — Subterranean Sustainability

## Consumer Guide

- **`solver`** (`./domain`): Pure TypeScript `PuzzleSolver<TunnelConfig, string, GardenTraceFrame>` returning the decimal string sum of plant-bearing pot indices after 20 generations.
- **`manifest`** (`./index.ts`): Registers puzzle metadata, official example (`325`), `solver`, and `Part1Visualizer`.

## Maintainer Guide

- Thin wrapper binding `TWENTY_GENERATIONS_POLICY` into `SubterraneanSolver` and delegating interactive rendering to `GardenVisualizer`.
- Keeps `domain/` pure TypeScript and delegates parsing, sliding 5-bit rule evaluation, cycle detection, and bounded space-time tracing to `../shared`.
