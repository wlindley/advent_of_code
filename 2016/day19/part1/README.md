# AoC 2016 Day 19 Part 1: An Elephant Named Joseph

## User Guide

- **Input**: A single positive safe integer `N >= 1` representing the number of Elves in the circle.
- **Output**: The 1-indexed Elf number that ends up holding all presents when each remaining Elf steals clockwise from the next remaining Elf.
- **Visualizer**: Animates turn-by-turn circle steals with present counts for `N <= 48`, and switches to an interactive 4-step binary reduction ring for larger inputs.

## Developer Guide

- `domain/solver.ts` exports `solver = new JosephusSolver(STEAL_LEFT_POLICY)` from `2016/day19/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `JosephusVisualizer` in `2016/day19/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by the site registry.
