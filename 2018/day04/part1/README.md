# `2018/day04/part1` — Repose Record (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive sleep-heatmap visualizer for Advent of Code 2018 Day 4 Part 1.

- **CLI Execution**: `npm run aoc -- run 2018 4 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `STRATEGY_1_POLICY` to `ReposeRecordSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<ReposeVisualizer>` with `solver` and `<PlaybackControls>`.
