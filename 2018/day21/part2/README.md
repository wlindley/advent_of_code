# 2018 Day 21 Part 2 — Chronal Conversion

## Consumer Documentation
- **Public entrypoint**: `manifest` in `index.ts` and `solver` in `domain/index.ts`.
- **Usage**: Provide a `#ip`-bound 6-register wrist-device activation program to compute the lowest non-negative `R0` value that halts after executing the **most** instructions.

## Maintainer Documentation
- Thin wrapper over `2018/day21/shared` binding `LAST_UNIQUE_HALT_VALUE_POLICY` into `ChronalConversionSolver` and `ConversionVisualizer`.
- Zero edits to `2018/shared/wristDevice`, `2018/day21/shared/`, or `part1/`.
