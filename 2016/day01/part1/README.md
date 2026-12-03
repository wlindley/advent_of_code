# `2016/day01/part1` — No Time for a Taxicab (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive street-grid visualizer for Advent of Code 2016 Day 1 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2016 1 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `FINAL_DESTINATION_POLICY` to `TaxicabSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<TaxicabVisualizer>` with `solver` and `<PlaybackControls>`.
