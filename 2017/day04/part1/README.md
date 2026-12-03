# `2017/day04/part1` — High-Entropy Passphrases (Part 1)

## Consumer Guide
Pure TypeScript solver and interactive passphrase audit visualizer for Advent of Code 2017 Day 4 Part 1.

- **CLI Execution**: `npx tsx tools/aoc/cli.ts run 2017 4 1` (or pass `--input <path>`).
- **Web Manifest**: `export const manifest: PuzzlePartManifest` in `index.ts`, auto-discovered by `site/registry.ts`.
- **Domain Solver**: `export const solver` in `domain/solver.ts` implements `parse`, `solve`, and bounded `trace`.

## Maintainer Guide
- `domain/solver.ts`: binds `EXACT_WORD_POLICY` to `PassphraseSolver` from `../../shared`.
- `viz/Part1Visualizer.tsx`: delegates rendering to the shared `<PassphraseVisualizer>` with `solver` and `<PlaybackControls>`.
