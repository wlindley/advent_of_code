# AoC 2018 Day 5 Shared Polymer Domain

## Consumer Guide

`2018/day05/shared` provides pure TypeScript parsing, stack-based alchemical reaction, single-unit removal optimization, and bounded trace generation:

- `parsePolymerChain(raw)` validates a non-empty ASCII letter sequence (`A-Z`, `a-z`) and returns an immutable `PolymerChain`.
- `reactPolymer(chain)` cancels all adjacent opposite-polarity pairs in `O(N)` time.
- `findShortestPolymerAfterRemoval(chain)` evaluates removing each unit type `a..z` and returns the shortest resulting polymer length.
- `PolymerSolver` implements `PuzzleSolver` parameterized by `REACT_POLYMER_POLICY` (Part 1) or `OPTIMIZE_POLYMER_POLICY` (Part 2).

## Maintainer Architecture

- **DAG**: `types.ts` -> `parser.ts` -> `polymer.ts` -> `policy.ts` -> `solver.ts` -> `index.ts`.
- **Polarity Invariant**: ASCII uppercase (`65..90`) and lowercase (`97..122`) letters of the same type differ solely by bit `32` (`POLARITY_XOR`), so `(a ^ b) === 32` is necessary and sufficient for reaction.
- **Confluence Optimization**: Adjacent opposite-polarity cancellations commute with stripping a single unit type, so `findShortestPolymerAfterRemoval` reduces the input once before running the 26 unit-removal trials in `O(N + 26 * M)` time.
- **UI Isolation**: `shared/index.ts` never imports from `shared/viz/`.
