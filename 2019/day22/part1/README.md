# 2019 Day 22 Part 1 — Slam Shuffle

## Consumer API
- `solver` (`./domain`): `ShuffleSolver` configured with `TRACK_CARD_2019_POLICY` (`deckSize = 10_007n`, `repetitions = 1n`, `target = 2019n`).
- `manifest` (`./index`): `PuzzlePartManifest` with `OFFICIAL_EXAMPLE_4` (`1219`) and `Visualizer` (`./viz/Visualizer`).

## Maintainer Notes
- Thin entrypoint wrapping `../../shared` modular-affine solver and `ShuffleVisualizer`.
- No domain rules or state are duplicated in `part1/`.
