# `2017/day09/part1` — Stream Processing (Part 1)

## Consumer Guide
Computes the total nesting score of all `{...}` groups in an Advent of Code 2017 Day 9 character stream, ignoring `<...>` garbage blocks and `!`-canceled characters.

- `domain/solver.ts`: exports `solver` (`new StreamProcessingSolver(GROUP_SCORE_POLICY)`).
- `index.ts`: exports `manifest` (`PuzzlePartManifest`) for the site and CLI registry.
- `viz/Part1Visualizer.tsx`: wraps `StreamVisualizer` with the Part 1 group-score solver.

## Maintainer Guide
All parsing, finite-state lexing, policy dispatch, and trace sampling live in `2017/day09/shared/`. Part 1 only binds `GROUP_SCORE_POLICY` and registers puzzle metadata and the featured official example (`{{{},{},{{}}}}` -> `16`).
