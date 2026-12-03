# `2017/day02/part1` — Corruption Checksum (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive spreadsheet visualizer for Advent of Code 2017 Day 2 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2017 2 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `MIN_MAX_DIFF_POLICY` to `CorruptionChecksumSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<ChecksumVisualizer>` with `solver` and `<PlaybackControls>`.
