# AoC 2016 Day 15 Part 1: Timing is Everything

## User Guide

- **Input**: Sequential disc specification lines (`Disc #k has P positions; at time=0, it is at position S.`).
- **Output**: The earliest non-negative integer (`bigint`) button-press time `t` when a falling capsule passes through slot `0` of every disc at `t + k`.
- **Visualizer**: Displays the vertical disc stack, each disc's CRT congruence `t ≡ r (mod P)`, current slot position per second `t .. t + N`, and the capsule dropping through slot `0`.

## Developer Guide

- `domain/solver.ts` instantiates `new KineticSculptureSolver(STANDARD_SCULPTURE_POLICY)` from `2016/day15/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `SculptureVisualizer` in `2016/day15/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by `site/registry.ts`.
