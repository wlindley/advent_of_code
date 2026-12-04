# AoC 2016 Day 16 Part 1: Dragon Checksum

## User Guide

- **Input**: A single non-empty binary string seed (`0` and `1` characters).
- **Output**: The 17-bit odd-length checksum produced after expanding the dragon curve to `272` bits and applying 4 rounds of pairwise XNOR reduction (`16 = 2^4` bits per block).
- **Visualizer**: Steps through all 17 checksum slots, showing each block's disk range `[blockStart..blockEnd)`, bit preview, parity (`Even 1s -> 1` / `Odd 1s -> 0`), and running checksum.

## Developer Guide

- `domain/solver.ts` exports `solver = new DragonChecksumSolver(272)` from `2016/day16/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `DragonChecksumVisualizer` in `2016/day16/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by `site/registry.ts`.
