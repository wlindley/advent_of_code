# 2018 Day 9 Part 2 — Marble Mania (100× Last Marble)

## Consumer Documentation

Plays the circular Elf marble game with the last marble value multiplied by `100` and returns the highest Elf score.

- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.

## Maintainer Documentation

- **Architecture**: Zero-churn thin composition binding `HUNDRED_X_MARBLE_POLICY` from `2018/day09/shared` into `MarbleManiaSolver` and `MarbleVisualizer` (backed by flat `Int32Array` `next`/`prev` tables and `Float64Array` scores for sub-100ms 7M+ marble execution).
