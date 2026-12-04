# `2015/day08/part1` — Matchsticks (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive token-ribbon visualizer for Advent of Code 2015 Day 8 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 8 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `DECODE_OVERHEAD_POLICY` (`codeLength - memoryLength`) to `MatchsticksSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to `<MatchsticksVisualizer>` with `DECODE_OVERHEAD_POLICY`.
