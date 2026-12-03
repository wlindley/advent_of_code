# 2018 Day 11 Part 1 — Chronal Charge

## Consumer Guide

- **`solver`** (`./domain`): Pure TypeScript `PuzzleSolver<FuelGrid, string, ChargeTraceFrame>` returning `"x,y"` for the highest-power 3×3 square on a 300×300 fuel grid.
- **`manifest`** (`./index.ts`): Registers puzzle metadata, official example (`"18"` -> `"33,45"`), `solver`, and `Part1Visualizer`.

## Maintainer Guide

- Thin wrapper binding `FIXED_3X3_POLICY` and `DEFAULT_GRID_SIZE` (300) into `ChronalChargeSolver`, delegating visualization to `ChargeVisualizer`.
- Keeps `domain/` pure TypeScript and delegates parsing, 2D summed-area table lookups, and bounded search tracing to `../shared`.
