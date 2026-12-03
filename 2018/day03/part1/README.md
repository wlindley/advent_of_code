# `2018/day03/part1` — No Matter How You Slice It (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive HiDPI fabric quilt visualizer for Advent of Code 2018 Day 3 Part 1.

- **CLI Execution**: `npm run aoc -- run 2018 3 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `OVERLAP_AREA_POLICY` to `FabricSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<FabricVisualizer>` with `solver` and `<PlaybackControls>`.
