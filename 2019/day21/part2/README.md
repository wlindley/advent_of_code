# 2019 Day 21 Part 2 — Springdroid Adventure

## Consumer Guide

- **Entry point**: `manifest` in `index.ts` and `solver` in `domain/solver.ts`.
- **CLI execution**: `npm run aoc -- run 2019 21 2` (or pass `--input <path>`).
- **Behavior**: Feeds an 8-instruction `RUN` Springscript program (`J = !(A && B && C) && D && (E || H)`) into the Intcode VM and returns the reported `bigint` hull damage.
- **Visualizer**: `viz/Visualizer.tsx` renders an interactive light-mode SVG playback of sampled hull-crossing frames with `A..I` sensor pins, jump/walk arcs, live `(T, J)` register traces, and ASCII console output.

## Maintainer Guide

- `domain/solver.ts` instantiates `new SpringdroidSolver(RUN_POLICY)` from `../../shared`.
- `domain/index.ts` re-exports `solver` for manifest and CLI consumers with zero React or DOM imports.
- `viz/Visualizer.tsx` delegates rendering to `SpringdroidVisualizer` bound to Part 2's `solver`.
