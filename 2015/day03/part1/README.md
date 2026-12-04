# `2015/day03/part1` — Perfectly Spherical Houses in a Vacuum (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive 2D Canvas delivery-grid visualizer for Advent of Code 2015 Day 3 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2015 3 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `courierCount = 1` to `DeliverySolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<DeliveryVisualizer>` with `solver` and `<PlaybackControls>`.
