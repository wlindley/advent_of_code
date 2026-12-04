# `2015/day07/part1` — Some Assembly Required (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive topological logic-circuit visualizer for Advent of Code 2015 Day 7 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 7 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `DirectCircuitPolicy` and target wire `'a'` to `CircuitSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to `<CircuitVisualizer>` with `DirectCircuitPolicy` and `targetWire="a"`.
