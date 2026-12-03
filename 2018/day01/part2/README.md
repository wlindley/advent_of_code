# 2018 Day 1 Part 2 — Chronal Calibration (First Repeated Frequency)

## Consumer Documentation

Cycles through the signed frequency drift list starting from `0` and returns the first frequency value encountered twice.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: `+1, -2, +3, +1` -> `2`.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `FIRST_REPEAT_POLICY` from `2018/day01/shared` into `ChronalCalibrationSolver` and `CalibrationVisualizer`, with zero edits to `shared/` or `part1/`.
