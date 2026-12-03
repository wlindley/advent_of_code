# 2026 Day 1 Part 2 — Dusty Shed

## Consumer Guide
- **Domain entrypoint**: `domain/index.ts` exports `solver` (`createFrequencyProductSolver(compareLeastCommon)`).
- **Manifest**: `index.ts` exports `manifest` (`exampleAnswer: '193050'`).
- **CLI**: `npm run aoc -- run 2026 1 2`.

## Maintainer Guide
- Reuses `2026/day01/shared/` (`compareLeastCommon`, `createFrequencyProductSolver`, `InventoryLeaderboardVisualizer`) with zero imports from `part1/`.
