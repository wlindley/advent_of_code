# `2015/day12/part1` — JSAbacusFramework.io (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive ledger visualizer for Advent of Code 2015 Day 12 Part 1 (summing all numeric values across a JSON document).

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 12 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: instantiates `new AccountingLedgerSolver(INCLUDE_ALL_OBJECTS_POLICY)` from `../../shared`.
- `viz/Part1Visualizer.tsx`: thin wrapper delegating rendering to `<AbacusVisualizer>` with `INCLUDE_ALL_OBJECTS_POLICY`.
