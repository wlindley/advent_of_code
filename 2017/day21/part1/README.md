# 2017 Day 21 Part 1 — Fractal Art

## User / Consumer Guide

Solves AoC 2017 Day 21 Part 1 by iteratively enhancing the `.#./..#/###` seed pattern for 5 iterations under D4-symmetric `2x2 => 3x3` and `3x3 => 4x4` pixel rules and counting the lit (`#`) pixels.

- **Example answer**: `108` (closed 8-rule extension of the official 2-rule example)
- **Solver entrypoint**: `domain/solver.ts` (`export const solver = new FractalArtSolver(ITER_5_POLICY)`)
- **Manifest**: `index.ts` (`manifest` auto-discovered by the site and CLI)

## Developer / Maintainer Notes

- Thin wrapper over `2017/day21/shared/` (`FractalArtSolver`, `ITER_5_POLICY`, `FractalVisualizer`).
- `Part1Visualizer` delegates rendering and playback directly to `FractalVisualizer` with zero domain logic in React components.
