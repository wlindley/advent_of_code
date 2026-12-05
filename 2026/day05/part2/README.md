# 2026 Day 5 Part 2 — Rhythmic Factory

## Consumer Guide
- `solver` (`./domain/solver.ts`) computes the exact `BigInt` sum of all distinct 4-digit displays (`0..9999`) reachable in any number of button presses.
- `manifest` (`./index.ts`) registers Part 2 metadata, the official example (`35332647`), and `Part2Visualizer`.

## Maintainer Guide
- Binds `PART2_MAX_DISPLAY = 9999n` into `BoundedMicrowaveSolver` from `../shared/`.
- `DisplayMatrixCanvas.tsx` plots all 10,000 display numbers as a 100×100 HiDPI Canvas 2D heatmap colored by BFS press depth using `shared/viz/canvasTokens.tsx`.
