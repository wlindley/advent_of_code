# AoC 2016 Day 21 Part 1: Scrambled Letters and Hash

## User Guide

- **Input**: Non-empty list of password scrambling instructions (one per non-empty line).
- **Output**: Resulting 8-character password after applying all operations in order to `'abcdefgh'`.
- **Visualizer**: Animates each operation step-by-step with before/after letter tiles, Bezier transition arrows showing character movement, and a synchronized operation log.

## Developer Guide

- `domain/solver.ts` exports `solver = new ScramblerSolver('abcdefgh', 'forward')` from `2016/day21/shared`.
- `viz/Part1Visualizer.tsx` delegates rendering to `ScramblerVisualizer` in `2016/day21/shared/viz`.
- `index.ts` exports `manifest: PuzzlePartManifest` for automatic discovery by the site registry.
