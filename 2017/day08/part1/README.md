# `2017/day08/part1` — I Heard You Like Registers (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive light-mode register visualizer for Advent of Code 2017 Day 8 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2017 8 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `FINAL_MAX_POLICY` to `RegisterMachineSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<RegisterVisualizer>` with `solver` and `<PlaybackControls>`.
