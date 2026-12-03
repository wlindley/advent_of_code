# `2018/day06/part1` — Chronal Coordinates (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive HiDPI Manhattan Voronoi visualizer for Advent of Code 2018 Day 6 Part 1.

- **CLI Execution**: `npm run aoc -- run 2018 6 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `LARGEST_FINITE_AREA_POLICY` to `ChronalCoordinatesSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<ChronalVisualizer>` with `solver` and `<PlaybackControls>`.
