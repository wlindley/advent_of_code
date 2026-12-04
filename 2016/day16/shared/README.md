# AoC 2016 Day 16 Shared Dragon Checksum Domain

## User / Consumer Guide

`2016/day16/shared` provides the pure-TypeScript binary seed parser, streaming dragon-curve parity engine, and `DragonChecksumSolver` for AoC 2016 Day 16.

### Key Exports (`2016/day16/shared/index.ts`)

- `parseSeed(rawInput)` — Trims and validates a non-empty binary string matching `/^[01]+$/`.
- `factorDiskLength(diskLength)` — Factors `diskLength = oddLen * 2^rounds` (`blockSize = 2^rounds`), validating `1 <= diskLength <= 100_000_000`.
- `dragonSeparatorBit(chunkIndex)` — Computes the `c`-th paperfolding separator bit (`0` or `1`) in `O(1)` bitwise arithmetic.
- `computeDragonChecksum(seed, diskLength)` — Computes the full checksum in `O(diskLength / L)` time and `O(L)` memory via single-sweep chunk parity.
- `DragonChecksumSolver(diskLength)` — Implements `PuzzleSolver<string, string, DragonTraceFrame>` with bounded block-by-block tracing (`validateMaxSteps`, `sampleTraceIndices`).

## Developer / Maintainer Guide

### Module DAG

`types.ts` -> `parser.ts` -> `dragon.ts` -> `index.ts`

- The dragon curve repeats alternating `seed` (`c` even) and `reverse(invert(seed))` (`c` odd) chunks of length `L`, separated by `dragonSeparatorBit(c)` at chunk end (`L + 1` stride).
- After `k >= 1` pairwise XNOR reductions over a block of size `2^k`, the resulting checksum bit is `1` iff the block contains an even number of `1`s (`blockParity === 0`); for `k === 0`, the 1-bit block itself is returned.
- Visualization components live under `viz/` (`ChecksumBlockView.tsx`, `DragonChecksumVisualizer.tsx`) and never get imported by `shared/index.ts`.
