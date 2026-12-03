# `2017/day10/part1` — Knot Hash (Part 1)

## Consumer Guide
Runs one round of circular span reversals on a 256-mark ring `[0..255]` using comma-separated twist lengths and returns `ring[0] * ring[1]`.

- `domain/solver.ts`: exports `solver` (`new KnotHashSolver(SINGLE_ROUND_POLICY)`).
- `index.ts`: exports `manifest` (`PuzzlePartManifest`) for the site and CLI registry.
- `viz/Part1Visualizer.tsx`: wraps `KnotHashVisualizer` with the Part 1 single-round solver.

## Maintainer Guide
All knot primitives live in `2017/shared/knotHash/`, and parsing, policy dispatch, trace sampling, and shared canvas visualization live in `2017/day10/shared/`. Part 1 binds `SINGLE_ROUND_POLICY` and registers the 256-mark example (`3,4,1,5` -> `2`).
