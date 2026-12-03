# AoC 2016 Day 14 Part 2 — One-Time Pad

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Computes the 64th valid one-time pad key index with 2016 additional MD5 key-stretching rounds.

## Maintainer
Thin wrapper binding `STRETCHED_PAD_POLICY` and `64` into `OneTimePadSolver` (`2016/day14/shared`, powered by `shared/core/md5.ts`). Never imports from `part1/`.
