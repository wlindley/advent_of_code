# AoC 2016 Day 17 Part 2 — Two Steps Forward

## Consumer
Exports `manifest` (`index.ts`), `solver` (`domain/solver.ts`), and `Part2Visualizer` (`viz/Part2Visualizer.tsx`). Finds the length of the longest MD5-gated path reaching the vault `(3, 3)`.

## Maintainer
Thin wrapper binding `LONGEST_PATH_LENGTH_POLICY` into `VaultNavigatorSolver` (`2016/day17/shared`, powered by `shared/core/md5.ts`). Never imports from `part1/`.
