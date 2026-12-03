# `2017/day07/part1` — Recursive Circus (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive light-mode tower visualizer for Advent of Code 2017 Day 7 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2017 7 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `BOTTOM_PROGRAM_POLICY` to `RecursiveCircusSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<TowerVisualizer>` with `solver` and `<PlaybackControls>`.
