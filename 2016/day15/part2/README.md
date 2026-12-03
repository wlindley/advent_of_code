# AoC 2016 Day 15 Part 2 — Timing is Everything

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Appends an 11-position disc starting at position `0` and computes the earliest button-press time via exact CRT.

## Maintainer
Thin wrapper binding `EXTRA_11_SLOT_DISC_POLICY` into `KineticSculptureSolver` (`2016/day15/shared`, powered by `shared/core/crt.ts`). Never imports from `part1/`.
