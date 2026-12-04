# `2015/day06/part1` — Probably a Fire Hazard (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive 1000x1000 light-grid heatmap visualizer for Advent of Code 2015 Day 6 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 6 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `BINARY_LIGHT_POLICY` and `GRID_SIZE = 1000` to `LightGridSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to `<LightGridVisualizer>` with `solver` and `<PlaybackControls>`.
