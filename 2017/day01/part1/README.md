# `2017/day01/part1` — Inverse Captcha (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive circular ring visualizer for Advent of Code 2017 Day 1 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2017 1 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `NEXT_DIGIT_POLICY` to `InverseCaptchaSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<CaptchaVisualizer>` with `solver` and `<PlaybackControls>`.
