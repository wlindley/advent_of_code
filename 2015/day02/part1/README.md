# `2015/day02/part1` — I Was Told There Would Be No Math (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive isometric 3D gift-box visualizer for Advent of Code 2015 Day 2 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 2 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `WRAPPING_PAPER_POLICY` to `GiftOrderSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<GiftOrderVisualizer>` with `solver` and `<PlaybackControls>`.
