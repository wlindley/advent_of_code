# 2019 Day 23 Part 1 — Category Six

## Consumer Guide

- **Entry point**: `manifest` in `index.ts` and `solver` in `domain/solver.ts`.
- **CLI execution**: `npm run aoc -- run 2019 23 1` (or pass `--input <path>`).
- **Behavior**: Instantiates 50 Intcode NICs (`0..49`), routes `(dest, X, Y)` packet triplets, feeds `-1` to waiting queues when idle, and returns the `bigint` `Y` value of the first packet sent to NAT address `255`.
- **Visualizer**: `viz/Part1Visualizer.tsx` renders an interactive light-mode SVG ring of all 50 NICs around the central NAT `255` hub with animated packet arcs and `PlaybackControls`.

## Maintainer Guide

- `domain/solver.ts` instantiates `new CategorySixSolver(FIRST_NAT_Y_POLICY)` from `../../shared`.
- `domain/index.ts` re-exports `solver` for manifest and CLI consumers with zero React or DOM imports.
- `viz/Part1Visualizer.tsx` delegates rendering to `NetworkVisualizer` bound to Part 1's `solver`.
