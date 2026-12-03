# 2018 Day 5 Part 2 — Alchemical Reduction (Optimal Unit Removal)

## Consumer Documentation

Strips each of the 26 polymer unit types (`a/A`..`z/Z`), reacts the remaining polymer to quiescence, and returns the minimum achievable reacted length.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Official example**: `dabAcCaCBAcCcaDA` -> remove `c/C` -> `daDA` (length `4`).

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `OPTIMIZE_POLYMER_POLICY` from `2018/day05/shared` into `PolymerSolver` and `PolymerVisualizer`, with zero edits to `shared/` or `part1/`.
