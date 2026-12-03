# `2018/day01/part1` — Chronal Calibration (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive oscilloscope visualizer for Advent of Code 2018 Day 1 Part 1.

- **CLI Execution**: `npm run aoc -- run 2018 1 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `FINAL_FREQUENCY_POLICY` to `ChronalCalibrationSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<CalibrationVisualizer>` with `solver` and `<PlaybackControls>`.
