# `2015/day04/part1` — The Ideal Stocking Stuffer (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive MD5 prefix-mining visualizer for Advent of Code 2015 Day 4 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 4 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `targetZeros = 5` and `maxNonce = DEFAULT_MAX_NONCE` to `AdventCoinSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<AdventCoinVisualizer>` with `solver` and `<PlaybackControls>`.
