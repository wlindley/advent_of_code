# AoC 2018 Day 13 — Shared Mine Cart Domain & Visualizer

## User Documentation
Provides the reusable mine track parser, tick-order cart physics, collision-policy solver, and HiDPI Canvas 2D visualizer for Advent of Code 2018 Day 13 ("Mine Cart Madness").

### Public API (`2018/day13/shared/index.ts`)
- `parseTrackMap(raw)`: parses ASCII rail maps while preserving leading indentation, padding ragged rows, extracting carts (`^`, `>`, `v`, `<`), and restoring underlying straight rails.
- `advanceCartDirection(cell, dir, nextTurn)`: computes next heading and intersection turn cycle (`Left -> Straight -> Right`).
- `simulateMineCarts(track, mode, maxTicks)` & `traceMineCarts(track, mode, maxTicks, maxSteps)`: runs `'first-crash'` or `'last-survivor'` simulations and produces uniformly sampled `CartTraceFrame` snapshots.
- `MineCartSolver`: `PuzzleSolver<TrackMap, string, CartTraceFrame>` parameterized by `CartPolicy` (`FIRST_CRASH_POLICY`, `LAST_SURVIVOR_POLICY`).
- `shared/viz/MineCartVisualizer.tsx` & `MineTrackCanvas.tsx`: interactive playback visualizer over light-mode CSS tokens.

## Developer Documentation
- **Strict DAG**: `shared/index.ts` is pure TypeScript with zero `viz/` or React imports.
- **Immutability**: `TrackMap`, `CartPolicy`, `CartSnapshot`, and trace frames are `Object.freeze`d; mutable workspace state is strictly encapsulated inside `simulation.ts`.
- **Tick & Collision Invariants**: Each tick sorts alive carts by `(y, x)` and updates an `occupancy` `Map<number, number>` (`y * width + x -> cartIndex`). Colliding carts are marked crashed immediately so later carts in the same tick skip them; survivor count is checked only after the full tick finishes.
