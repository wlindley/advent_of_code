# AoC 2016 Day 12 Part 2 — Leonardo's Monorail

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Executes the Assembunny program with register `c = 1` and returns the final value in register `a`.

## Maintainer
Thin wrapper binding `{ a: 0, b: 0, c: 1, d: 0 }` into `MonorailSolver` (backed by `2016/shared/assembunny`). Never imports from `part1/`.
