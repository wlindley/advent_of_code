# 2018 Day 10 Part 2 — The Stars Align (Alignment Seconds)

## Consumer Documentation

Computes the exact non-negative integer timestamp `t` (in seconds) when the drifting points of light reach minimum bounding-box area and form the readable sky message.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: 31 stars -> `3` seconds (`HI`).

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `ALIGNMENT_TIME_POLICY` from `2018/day10/shared` into `StarsAlignSolver` and `StarsVisualizer`, with zero edits to `shared/` or `part1/`.
