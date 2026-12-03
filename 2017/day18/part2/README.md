# 2017 Day 18 — Part 2: Duet (Dual-Channel Deadlock)

## Consumer Guide
- **Entrypoint**: `2017/day18/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day18/part2/domain/index.ts` exports `solver` (`DuetSolver` bound to `DUAL_CHANNEL_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the exact `bigint` count of `snd` instructions executed by Program `1` before both programs terminate or deadlock.

## Maintainer Notes
- Delegates all parsing, BigInt register VM stepping, O(1) FIFO channel queues, deadlock detection, and dual-VM visualization to `2017/day18/shared/` with zero dependency on `part1/`.
