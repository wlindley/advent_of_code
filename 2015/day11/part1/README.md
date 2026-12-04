# `2015/day11/part1` — Corporate Policy (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive odometer visualizer for Advent of Code 2015 Day 11 Part 1 (single password expiration rotation).

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 11 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: instantiates `new PasswordExpirationSolver(1)` from `../../shared`.
- `viz/Part1Visualizer.tsx`: thin wrapper delegating rendering to `<PasswordVisualizer>` with `rotations={1}`.
