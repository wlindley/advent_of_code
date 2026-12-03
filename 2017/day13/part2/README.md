# 2017 Day 13 — Part 2: Packet Scanners (Safe Delay)

## Consumer Guide
- **Entrypoint**: `2017/day13/part2/index.ts` exports `manifest` (`PuzzlePartManifest`).
- **Domain**: `2017/day13/part2/domain/index.ts` exports `solver` (`PacketScannersSolver` bound to `SAFE_DELAY_POLICY`).
- **Usage**: `solver.solve(solver.parse(rawInput))` returns the smallest non-negative departure delay in picoseconds that passes all layers without getting caught.

## Maintainer Notes
- Delegates all parsing, period math, safe-delay search, and canvas rendering to `2017/day13/shared/` with zero dependency on `part1/`.
- Note that being caught at depth `0` contributes `0` to Part 1 severity but still disqualifies a delay in Part 2; `SAFE_DELAY_POLICY` checks the exact zero-catch condition across all layers.
