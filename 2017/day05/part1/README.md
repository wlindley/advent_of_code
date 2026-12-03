# `2017/day05/part1` — A Maze of Twisty Trampolines, All Alike (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive HiDPI Canvas 2D trampoline visualizer for Advent of Code 2017 Day 5 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2017 5 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `INCREMENT_ALWAYS_POLICY` to `TrampolineMazeSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<TrampolineVisualizer>` with `solver` and `<PlaybackControls>`.
