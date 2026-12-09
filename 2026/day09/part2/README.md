# 2026 Day 9 Part 2 — Peaceful Parlor

## Consumer Guide
- `solver` (`./domain/solver.ts`) binds `SINGLE_LOOP_POLICY` into `MainboardSolver` to repair all traces into one closed circuit and return exact `BigInt` print time.
- `manifest` (`./index.ts`) registers Part 2 metadata, the 10×10 official example (`2663193`), and `Part2Visualizer`.

## Maintainer Guide
- `SingleLoopState` maintains flat `Int8Array` edge states plus `Int32Array` chain-endpoint / chain-size tracking so premature-subloop chords are blocked in `O(1)` per merge with zero edits to `../shared/` or `../part1/`.
