# 2021 Day 24 Part 1 — Arithmetic Logic Unit

## Consumer Usage

- **Domain entrypoint**: [`domain/index.ts`](./domain/index.ts) exports `solver` configured with `MAX_MODEL_POLICY`.
- **Manifest**: [`index.ts`](./index.ts) exports `manifest` with a synthetic 14-block MONAD example (`79494999195969`), `solver`, and `Part1Visualizer`.
- **CLI execution**: `npm run aoc -- run 2021 24 1`.

## Maintainer Notes

Part 1 is a thin configuration layer delegating ALU parsing, MONAD LIFO constraint extraction, verification, trace generation, and SVG visualization to `../../shared`.
