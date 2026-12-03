# 2017 Day 16 Part 1 — Permutation Promenade

## User / Consumer Overview
- **Goal**: Apply a comma-separated sequence of spin (`sX`), exchange (`xA/B`), and partner (`pA/B`) moves to programs `a`–`p` once and output the resulting 16-character order.
- **Visualizer**: Displays the 16 dancer tiles (`a`–`p`) with distinct light-mode pastel hues, position indices (`0`–`15`), active move highlight rings, and playback controls.

## Developer / Maintainer Architecture
- `domain/solver.ts` instantiates `new PromenadeSolver(SINGLE_DANCE_POLICY)` from `../../shared`.
- `viz/Part1Visualizer.tsx` delegates rendering and playback directly to `PromenadeVisualizer`.
- `index.ts` exports `manifest` for automatic site discovery.
