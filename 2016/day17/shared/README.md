# AoC 2016 Day 17 Shared Vault Navigation Domain

## User / Consumer Guide

`2016/day17/shared` provides the pure-TypeScript passcode parser, MD5 dynamic-door search policies (`SHORTEST_PATH_POLICY` and `LONGEST_PATH_LENGTH_POLICY`), and `VaultNavigatorSolver` for AoC 2016 Day 17.

### Key Exports (`2016/day17/shared/index.ts`)

- `parsePasscode(rawInput)` — Trims and validates a non-empty printable ASCII passcode without internal whitespace.
- `SHORTEST_PATH_POLICY` — BFS policy returning the shortest `UDLR` path from `(0, 0)` to `(3, 3)`.
- `LONGEST_PATH_LENGTH_POLICY` — Exhaustive DFS policy returning the maximum path length reaching `(3, 3)` without stepping out of the vault.
- `VaultNavigatorSolver(policy)` — Implements `PuzzleSolver<string, TAnswer, VaultTraceFrame>` with bounded path-replay tracing (`validateMaxSteps`, `sampleTraceIndices`).

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `parser.ts` -> `vault.ts` -> `index.ts`

- Door states at `(x, y)` after taking `path` are derived from the first 4 lowercase hex characters `[h0, h1, h2, h3]` of `md5Hex(passcode + path)` (`'b'..'f'` open, bounded within `0..3 × 0..3`).
- `md5Hex` is used instead of `md5AsciiSingleBlock` because Part 2 paths can exceed 55 bytes (`500..900` characters).
- Reaching `(3, 3)` immediately terminates that branch so paths never continue out of the vault.
- Visualization components live under `viz/` (`VaultRoomView.tsx`, `VaultGridVisualizer.tsx`) and are never imported by `shared/index.ts`.
