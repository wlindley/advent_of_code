# 2017 Day 23 — Part 2: Coprocessor Conflagration (Release Mode)

## Consumer Guide
- **Entrypoint**: `2017/day23/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day23/part2/domain/index.ts` exports `solver` (`CoprocessorSolver` bound to `RELEASE_H_VALUE_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the exact `bigint` value left in register `h` after halting with `a = 1`.

## Maintainer Notes
- Delegates all parsing, structural peephole composite-loop acceleration, BigInt VM stepping, factorization trace recording, and light-mode workbench rendering to `2017/day23/shared/` with zero dependency on `part1/`.
