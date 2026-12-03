# `2018/day02/part1` — Inventory Management System (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive barcode checksum visualizer for Advent of Code 2018 Day 2 Part 1.

- **CLI Execution**: `npm run aoc -- run 2018 2 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `CHECKSUM_POLICY` to `InventorySolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<InventoryVisualizer>` with `solver` and `<PlaybackControls>`.
