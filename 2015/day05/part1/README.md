# `2015/day05/part1` — Doesn't He Have Intern-Elves For This? (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive rule-inspection visualizer for Advent of Code 2015 Day 5 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 5 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `V1_NICE_POLICY` to `NiceStringsSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<NiceStringsVisualizer>` with `solver` and `<PlaybackControls>`.
