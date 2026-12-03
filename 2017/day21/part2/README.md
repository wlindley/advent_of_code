# 2017 Day 21 — Part 2: Fractal Art (18 Iterations)

## Consumer Guide
- **Entrypoint**: `2017/day21/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day21/part2/domain/index.ts` exports `solver` (`FractalArtSolver` bound to `ITER_18_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the exact lit pixel count after `18` iterations (`2,187 x 2,187` grid).

## Maintainer Notes
- Delegates all D4 symmetry rule parsing, 3-step super-block counting, cropped high-iteration preview tracing, and HiDPI canvas rendering to `2017/day21/shared/` with zero dependency on `part1/`.
