# 2017 Day 24 — Part 2: Electromagnetic Moat (Longest Bridge)

## Consumer Guide
- **Entrypoint**: `2017/day24/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day24/part2/domain/index.ts` exports `solver` (`ElectromagneticMoatSolver` bound to `LONGEST_STRONGEST_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the maximum strength achieved among all longest bridges starting at port `0`.

## Maintainer Notes
- Delegates all component parsing, self-loop-dominant backtracking DFS, improvement milestone tracing, and magnetic span rendering to `2017/day24/shared/` with zero dependency on `part1/`.
