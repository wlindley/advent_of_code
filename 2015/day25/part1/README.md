# 2015 Day 25 Part 1 — Let It Snow

## Consumer Documentation

Computes the weather machine copy-protection code for the target `(row, column)` coordinate specified in the manual prose.

### Entrypoints
- `domain/solver.ts`: exports `solver = new WeatherMachineSolver()`.
- `viz/Part1Visualizer.tsx`: renders `WeatherMachineVisualizer` with the shared solver.
- `index.ts`: exports `manifest: PuzzlePartManifest` (`year: 2015`, `day: 25`, `part: 1`).

---

## Maintainer Documentation

Thin Part 1 wrapper delegating coordinate parsing, Cantor diagonal indexing, `modPowBigInt` code evaluation, trace generation, and Canvas 2D visualization to `2015/day25/shared`.
- `domain/` is pure TypeScript with zero React/DOM imports.
