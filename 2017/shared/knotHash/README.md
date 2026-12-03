# `2017/shared/knotHash` — Reusable Knot Hash Primitives

## Consumer Guide
Pure TypeScript implementation of the Advent of Code 2017 Knot Hash algorithm (shared by Day 10 and Day 14).

- `knotHashHex(input)`: computes the 32-char lowercase hex Knot Hash of an ASCII string.
- `knotHashBytes(input)`: computes the 16 frozen dense-hash bytes (`0..255`).
- `runKnotRounds(lengths, ringSize, rounds)`: runs 1 or more knot-tying rounds on `[0..ringSize-1]` and returns a frozen `{ ring, position, skip }`.
- `applyKnotStep` / `reverseCircularSpan` / `asciiToKnotLengths` / `computeDenseHash` / `formatDenseHashHex`: composable step and digest primitives.

## Maintainer Guide
- `knotHash.ts`: zero external dependencies, strict boundary validation (`RangeError` on invalid ring sizes, round counts, step lengths, non-byte chars, or sparse hash sizes), and frozen return structures.
- `index.ts`: pure TypeScript public barrel with zero UI/React imports.
