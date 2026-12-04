# `2015/day10/part1` — Elves Look, Elves Say (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive Look-and-Say growth visualizer for Advent of Code 2015 Day 10 Part 1 (40 iterations).

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 10 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: instantiates `new LookAndSaySolver(40)` from `../../shared`.
- `viz/Part1Visualizer.tsx`: thin wrapper delegating rendering to `<LookAndSayVisualizer>` with `rounds={40}`.
